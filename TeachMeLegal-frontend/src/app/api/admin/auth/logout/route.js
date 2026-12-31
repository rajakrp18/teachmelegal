import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
  clearAdminAuthCookies,
  extractAdminSidFromCookies,
} from '../../../../../lib/adminAuth';
import { revokeTrackedSession } from '../../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const sid = await extractAdminSidFromCookies(
      request.cookies.get(ADMIN_COOKIE_NAME)?.value,
      request.cookies.get(ADMIN_REFRESH_COOKIE_NAME)?.value
    );
    if (sid) {
      await revokeTrackedSession(sid, 'admin_logout');
    }
  } catch {
    // Still clear cookies even if cookie parsing fails
  }

  const response = NextResponse.json({ success: true });
  clearAdminAuthCookies(response, request);
  return response;
}
