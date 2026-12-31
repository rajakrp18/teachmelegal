import { NextResponse } from 'next/server';
import { incrementPostViews } from '@/lib/blogsStore';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const slug = String(body.slug || body.id || '').trim();
    if (!slug) {
      return NextResponse.json({ success: false, error: 'Slug or ID is required' }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rateKey = `blog-view:${ip}:${slug.toLowerCase()}`;
    const cooldown = checkRateLimit(rateKey, 1, 5 * 60 * 1000);
    if (!cooldown.allowed) {
      return NextResponse.json({ success: true, throttled: true, slug });
    }

    const updated = await incrementPostViews(slug);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
    }

    recordRateLimitHit(rateKey);
    return NextResponse.json({ success: true, views: updated.views, slug: updated.slug });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
