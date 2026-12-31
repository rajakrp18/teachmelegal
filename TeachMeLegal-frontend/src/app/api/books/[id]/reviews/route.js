import { NextResponse } from 'next/server';
import { getReviewsByBookId, addBookReview } from '../../../../../lib/reviewsStore';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const reviews = await getReviewsByBookId(id);
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const ip = getClientIp(request);
    const rateKey = `review:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many reviews submitted recently. Please wait ${rateStatus.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const comment = String(body.comment || '').trim().slice(0, 1500);
    if (!comment) {
      return NextResponse.json({ success: false, error: 'Review comment is required.' }, { status: 400 });
    }

    const ratingNum = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const userName = String(body.userName || '').trim().slice(0, 80);

    recordRateLimitHit(rateKey);
    const review = await addBookReview(id, { userName, rating: ratingNum, comment });
    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
