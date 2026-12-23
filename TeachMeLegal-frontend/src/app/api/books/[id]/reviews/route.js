import { NextResponse } from 'next/server';
import { getReviewsByBookId, addBookReview } from '../../../../../lib/reviewsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const reviews = getReviewsByBookId(id);
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.comment || !String(body.comment).trim()) {
      return NextResponse.json({ success: false, error: 'Review comment is required.' }, { status: 400 });
    }
    const review = addBookReview(id, body);
    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
