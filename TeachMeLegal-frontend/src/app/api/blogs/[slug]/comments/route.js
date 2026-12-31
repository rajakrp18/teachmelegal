import { NextResponse } from 'next/server';
import { createBlogComment, getPublicCommentsBySlug } from '../../../../../lib/commentsStore';
import { getPostBySlug } from '../../../../../lib/blogsStore';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../../../lib/rateLimit';
import { verifyAuthenticatedStudentRequest } from '../../../../../lib/userAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const comments = await getPublicCommentsBySlug(slug);
    return NextResponse.json({ success: true, comments });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const ip = getClientIp(request);
    const rateKey = `comment:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many comments posted recently. Please wait ${rateStatus.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const { slug } = await params;
    const body = await request.json().catch(() => null);
    const studentAuth = await verifyAuthenticatedStudentRequest(request, { touch: true });
    const name = String(studentAuth?.user?.name || body?.name || '').trim();
    const email = String(studentAuth?.user?.email || body?.email || '').trim().toLowerCase();
    const website = '';
    const comment = String(body?.comment || '').trim();

    if (!name || !email || !comment) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and comment are required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const post = await getPostBySlug(slug);
    recordRateLimitHit(rateKey);
    const created = await createBlogComment({
      slug,
      postTitle: post?.title || body?.postTitle || slug,
      name,
      email,
      website,
      comment,
    });

    return NextResponse.json({ success: true, comment: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Unable to post comment.' }, { status: 500 });
  }
}
