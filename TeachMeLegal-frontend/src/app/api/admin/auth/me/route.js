import { NextResponse } from 'next/server';
import { getAdminSession } from '../../../../../lib/adminRouteGuard';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
  clearAdminAuthCookies,
} from '../../../../../lib/adminAuth';
import { sanitizeSessionSummary } from '../../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  // Passive check: reads & validates without artificially extending 30-min idle timer
  const session = await getAdminSession({ touch: false });
  if (!session) {
    const res = NextResponse.json({
      authenticated: false,
      admin: null,
      session: null,
      reason: 'inactivity_or_unauthenticated',
    });
    if (
      request.cookies.get(ADMIN_COOKIE_NAME)?.value ||
      request.cookies.get(ADMIN_REFRESH_COOKIE_NAME)?.value
    ) {
      clearAdminAuthCookies(res, request);
    }
    return res;
  }

  return NextResponse.json({
    authenticated: true,
    admin: { email: session.email, name: session.name, role: session.role },
    session: sanitizeSessionSummary(session.sessionRecord),
  });
}
