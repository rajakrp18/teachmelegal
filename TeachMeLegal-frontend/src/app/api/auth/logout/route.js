import { NextResponse } from 'next/server';
import { clearUserSessionCookie, extractUserSidFromRequest } from '../../../../lib/userAuth';
import { revokeTrackedSession } from '../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const sid = await extractUserSidFromRequest(request);
    if (sid) {
      await revokeTrackedSession(sid, 'user_logout');
    }
  } catch {
    // Still clear cookies even if request cookies are malformed
  }

  const response = NextResponse.json({ success: true, message: 'Signed out' });
  clearUserSessionCookie(response, request);
  return response;
}
