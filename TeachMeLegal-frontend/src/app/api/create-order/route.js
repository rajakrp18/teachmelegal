import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      amount,
      amountInPaise: explicitPaise,
      currency = 'INR',
      receipt = `rcpt_${Date.now()}`
    } = body || {};

    const amountPaise = explicitPaise !== undefined && explicitPaise !== null
      ? Math.round(Number(explicitPaise))
      : Math.round(Number(amount) * 100);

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

      return NextResponse.json({
        success: true,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        order,
        keyId: key_id,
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

    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      order,
      isSimulation: true,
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
