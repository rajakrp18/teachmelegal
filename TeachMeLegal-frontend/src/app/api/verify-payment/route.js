import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { addOrderAndEnrollUser, hasProcessedGatewayPayment } from '../../../lib/usersStore';
import { constantTimeEqualStrings, verifyAuthenticatedStudentRequest } from '../../../lib/userAuth';
import { calculateServerOrderQuote } from '../../../lib/catalogPricing';
import { verifyHmacPayload } from '../../../lib/sessionToken';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `verify-payment:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 20, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many verification attempts. Please wait ${rateStatus.retryAfterSeconds}s and retry.`,
        },
        { status: 429 }
      );
    }

    const studentAuth = await verifyAuthenticatedStudentRequest(request, { touch: true });
    if (!studentAuth?.user?.email) {
      return NextResponse.json(
        { success: false, error: 'Please sign in to your scholar account before completing checkout.' },
        { status: 401 }
      );
    }

    recordRateLimitHit(rateKey);

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderQuoteToken,
    } = await request.json();

    if (!razorpay_order_id || !razorpay_payment_id) {
      return NextResponse.json(
        { success: false, error: 'Missing required payment order or payment ID.' },
        { status: 400 }
      );
    }

    const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const hasProductionSecret = Boolean(secret && secret !== 'dummy_key_secret');

    let isVerified = false;

    if (hasProductionSecret) {
      if (!razorpay_signature) {
        return NextResponse.json(
          { success: false, error: 'Missing required Razorpay verification fields.' },
          { status: 400 }
        );
      }

      const generated_signature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      isVerified = constantTimeEqualStrings(generated_signature, String(razorpay_signature));
    } else {
      // Sandbox simulation allowed only when no live/test Razorpay secret is configured
      isVerified = Boolean(razorpay_order_id && razorpay_payment_id);
    }

    if (!isVerified) {
      return NextResponse.json({ success: false, error: 'Invalid payment signature' }, { status: 400 });
    }

    if (!orderQuoteToken) {
      return NextResponse.json(
        { success: false, error: 'Missing or expired checkout quote token. Please initiate checkout again.' },
        { status: 400 }
      );
    }

    const parsedQuote = await verifyHmacPayload(orderQuoteToken);
    if (!parsedQuote || parsedQuote.role !== 'ORDER_QUOTE' || !Array.isArray(parsedQuote.items)) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired checkout quote token.' },
        { status: 400 }
      );
    }

    if (parsedQuote.userEmail && parsedQuote.userEmail !== studentAuth.user.email) {
      return NextResponse.json(
        { success: false, error: 'Order quote belongs to a different scholar account.' },
        { status: 403 }
      );
    }

    if (parsedQuote.orderId && parsedQuote.orderId !== String(razorpay_order_id)) {
      return NextResponse.json(
        { success: false, error: 'Payment order ID does not match the signed checkout quote.' },
        { status: 403 }
      );
    }

    const alreadyProcessed = await hasProcessedGatewayPayment(
      String(razorpay_order_id),
      String(razorpay_payment_id)
    );
    if (alreadyProcessed) {
      return NextResponse.json(
        { success: false, error: 'This payment has already been verified and enrolled.' },
        { status: 409 }
      );
    }

    const quote = await calculateServerOrderQuote(parsedQuote.items);
    if (!quote.valid) {
      return NextResponse.json(
        { success: false, error: quote.error || 'Unable to verify catalog items for enrollment.' },
        { status: 400 }
      );
    }

    if (Number(parsedQuote.amountPaise) !== quote.amountPaise) {
      return NextResponse.json(
        { success: false, error: 'Catalog pricing changed before verification. Please contact support.' },
        { status: 409 }
      );
    }

    const authoritativeItems = quote.enrichedItems;
    const authoritativeAmount = quote.finalTotal;

    const targetEmail = studentAuth.user.email;

    const orderRecord = {
      id: `TML-ORD-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
      items: authoritativeItems.length > 0
        ? authoritativeItems.map(i => i.title).join(' + ')
        : 'Legal Course / Material',
      amount: `₹${Number(authoritativeAmount || 0).toFixed(2)}`,
      status: 'COMPLETED',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id
    };

    let userResult = null;
    if (targetEmail) {
      userResult = await addOrderAndEnrollUser(targetEmail, orderRecord, authoritativeItems);
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified and access granted successfully',
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
      order: orderRecord,
      enrolledItems: authoritativeItems,
      enrolledCourses: userResult ? userResult.enrolledCourses : [],
      orderHistory: userResult ? userResult.orderHistory : []
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
