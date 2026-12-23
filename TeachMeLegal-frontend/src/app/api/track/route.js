import { NextResponse } from 'next/server';
import { trackPageVisit } from '../../../lib/analyticsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const path = body.path || '/';
    // Skip logging internal admin hits
    if (String(path).startsWith('/admin') || String(path).startsWith('/api')) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const userAgent = request.headers.get('user-agent');
    trackPageVisit({
      path,
      referrer: body.referrer || null,
      userAgent
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false });
  }
}
