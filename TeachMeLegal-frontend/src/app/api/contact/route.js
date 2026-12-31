import { NextResponse } from 'next/server';
import { createEnquiry } from '../../../lib/enquiriesStore';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `contact:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 8, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many messages submitted recently. Please wait ${rateStatus.retryAfterSeconds}s before trying again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid request payload.' }, { status: 400 });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, error: 'Name, email, subject, and message are all required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    recordRateLimitHit(rateKey);
    const enquiry = await createEnquiry({ name, email, phone, subject, message });

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your enquiry has been received by TeachMeLegal Chambers.',
        enquiry: { id: enquiry.id, createdAt: enquiry.createdAt },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Contact enquiry error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to submit enquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
