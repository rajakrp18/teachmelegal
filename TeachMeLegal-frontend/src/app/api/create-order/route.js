import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { calculateServerOrderQuote } from '../../../lib/catalogPricing';
import { signHmacPayload } from '../../../lib/sessionToken';
import { verifyAuthenticatedStudentRequest } from '../../../lib/userAuth';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `create-order:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 15, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many order attempts. Please wait ${rateStatus.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    const studentAuth = await verifyAuthenticatedStudentRequest(request, { touch: true });
    if (!studentAuth?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please sign in or create a free scholar account before placing an order.',
        },
        { status: 401 }
      );
    }

    recordRateLimitHit(rateKey);

    const body = await request.json();
    const {
      amount,
      amountInPaise: explicitPaise,
      items,
      currency = 'INR',
      receipt = `rcpt_${Date.now()}`
    } = body || {};

    let clientPaise = explicitPaise !== undefined && explicitPaise !== null
      ? Math.round(Number(explicitPaise))
      : Math.round(Number(amount || 0) * 100);

    let amountPaise = 0;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart items are required to create a verified order.' },
        { status: 400 }
      );
    }

    const quote = await calculateServerOrderQuote(items);
    if (!quote.valid) {
      return NextResponse.json(
        { success: false, error: quote.error || 'Invalid cart items.' },
        { status: 400 }
      );
    }

    if (Number.isFinite(clientPaise) && clientPaise > 0 && clientPaise < quote.amountPaise - 100) {
      return NextResponse.json(
        { success: false, error: 'Order amount mismatch with catalog pricing.' },
        { status: 400 }
      );
    }

    amountPaise = quote.amountPaise;

    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json(
        { success: false, error: 'Minimum order amount is ₹1 (100 paise).' },
        { status: 400 }
      );
    }

    const key_id = (process.env.RAZORPAY_KEY_ID || '').trim();
    const key_secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const safeReceipt = String(receipt || `rcpt_${Date.now()}`).slice(0, 40);

    // If real/test Razorpay keys are configured, create order via Razorpay API
    if (key_id && key_secret && key_id !== 'dummy_key_id' && key_id.startsWith('rzp_')) {
      const razorpay = new Razorpay({ key_id, key_secret });
      const order = await razorpay.orders.create({
        amount: amountPaise,
        currency: String(currency || 'INR').toUpperCase(),
        receipt: safeReceipt,
      });

      const orderQuoteToken = await signHmacPayload({
        role: 'ORDER_QUOTE',
        orderId: order.id,
        userEmail: studentAuth.user.email,
        amountPaise,
        items: quote.enrichedItems.map(({ id, quantity }) => ({ id, quantity })),
      }, 30 * 60 * 1000);

      return NextResponse.json({
        success: true,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        order,
        keyId: key_id,
        orderQuoteToken,
      });
    }

    // Fallback simulation when Razorpay credentials are absent in env
    const simulatedOrderId = `order_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const order = {
      id: simulatedOrderId,
      entity: 'order',
      amount: amountPaise,
      amount_paid: 0,
      amount_due: amountPaise,
      currency: String(currency || 'INR').toUpperCase(),
      receipt: safeReceipt,
      status: 'created',
      attempts: 0,
      created_at: Math.floor(Date.now() / 1000)
    };

    const orderQuoteToken = await signHmacPayload({
      role: 'ORDER_QUOTE',
      orderId: order.id,
      userEmail: studentAuth.user.email,
      amountPaise,
      items: quote.enrichedItems.map(({ id, quantity }) => ({ id, quantity })),
    }, 30 * 60 * 1000);

    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      order,
      isSimulation: true,
      orderQuoteToken,
    });
  } catch (error) {
    console.error('Error creating razorpay order:', error);
    const statusCode = Number(error?.statusCode);
    const message = error?.error?.description || error?.message || 'Failed to create order';

    if (statusCode === 401 || message.toLowerCase().includes('authentication')) {
      return NextResponse.json(
        { success: false, error: 'Razorpay authentication failed. Check API credentials.' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { success: false, error: message },
      { status: statusCode === 400 ? 400 : 500 }
    );
  }
}
