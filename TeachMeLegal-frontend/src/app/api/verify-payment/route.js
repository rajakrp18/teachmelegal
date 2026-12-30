import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { addOrderAndEnrollUser, findUserByEmail } from '../../../lib/usersStore';
import { constantTimeEqualStrings, verifyAuthenticatedStudentRequest } from '../../../lib/userAuth';
import { calculateServerOrderQuote } from '../../../lib/catalogPricing';
import { verifyHmacPayload } from '../../../lib/sessionToken';

export async function POST(request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      email,
      items,
      amount,
      orderQuoteToken,
    } = await request.json();

    const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const hasProductionSecret = Boolean(secret && secret !== 'dummy_key_secret');

    let isVerified = false;

    if (hasProductionSecret) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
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

    // Prefer signed server quote items, otherwise resolve from catalog stores by item id
    let itemsToPrice = Array.isArray(items) ? items : [];
    if (orderQuoteToken) {
      const parsedQuote = await verifyHmacPayload(orderQuoteToken);
      if (parsedQuote?.role === 'ORDER_QUOTE' && Array.isArray(parsedQuote.items)) {
        itemsToPrice = parsedQuote.items;
      }
    }

    let authoritativeItems = [];
    let authoritativeAmount = parseFloat(amount || 0);

    if (itemsToPrice.length > 0) {
      const quote = calculateServerOrderQuote(itemsToPrice);
      if (!quote.valid) {
        return NextResponse.json(
          { success: false, error: quote.error || 'Unable to verify catalog items for enrollment.' },
          { status: 400 }
        );
      }
      authoritativeItems = quote.enrichedItems;
      authoritativeAmount = quote.finalTotal;
    }

    const studentAuth = await verifyAuthenticatedStudentRequest(request, { touch: true });
    const targetEmail = (studentAuth?.user?.email || email || '').trim().toLowerCase();

    // Prevent unauthenticated simulation requests from modifying registered student accounts
    if (!hasProductionSecret && targetEmail) {
      const existingUser = findUserByEmail(targetEmail);
      if (existingUser?.passwordHash && (!studentAuth || studentAuth.user.email !== targetEmail)) {
        return NextResponse.json(
          { success: false, error: 'Please sign in to your account to complete checkout.' },
          { status: 401 }
        );
      }
    }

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
      userResult = addOrderAndEnrollUser(targetEmail, orderRecord, authoritativeItems);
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
