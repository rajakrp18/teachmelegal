import { NextResponse } from 'next/server';
import { recordVisitDwell, trackPageVisit } from '../../../lib/analyticsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));

    if (body?.eventType === 'dwell' && body?.eventId) {
      const updated = await recordVisitDwell({
        eventId: body.eventId,
        durationSec: body.durationSec,
      });
      return NextResponse.json({ success: true, updated });
    }

    const path = body.path || '/';
    if (String(path).startsWith('/admin') || String(path).startsWith('/api')) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const userAgent = request.headers.get('user-agent');
    const evt = await trackPageVisit({
      path,
      referrer: body.referrer || null,
      visitorId: body.visitorId || null,
      userAgent
    });

    return NextResponse.json({ success: true, eventId: evt.id });
  } catch {
    return NextResponse.json({ success: false });
  }
}
