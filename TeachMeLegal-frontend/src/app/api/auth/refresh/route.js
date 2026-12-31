import { NextResponse } from 'next/server';
import {
  USER_REFRESH_COOKIE_NAME,
  attachUserAuthCookies,
  clearUserSessionCookie,
  getUserCredVersion,
} from '../../../../lib/userAuth';
import { verifyHmacPayload, safeAsciiEqual } from '../../../../lib/sessionToken';
import { findUserByEmail, sanitizeUser } from '../../../../lib/usersStore';
import { sanitizeSessionSummary, verifyAndRotateRefreshSession } from '../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const refreshToken = request.cookies.get(USER_REFRESH_COOKIE_NAME)?.value;
    if (!refreshToken) {
      const res = NextResponse.json(
        { success: false, error: 'Refresh token missing or session expired.' },
        { status: 401 }
      );
      clearUserSessionCookie(res, request);
      return res;
    }

    const payload = await verifyHmacPayload(refreshToken);
    if (!payload || payload.role !== 'USER_REFRESH' || !payload.sid || !payload.email || !payload.rtok) {
      const res = NextResponse.json(
        { success: false, error: 'Invalid refresh token.' },
        { status: 401 }
      );
      clearUserSessionCookie(res, request);
      return res;
    }

    const user = await findUserByEmail(payload.email);
    if (!user) {
      const res = NextResponse.json({ success: false, error: 'User no longer exists.' }, { status: 401 });
      clearUserSessionCookie(res, request);
      return res;
    }

    const expectedVer = await getUserCredVersion(user);
    if (!safeAsciiEqual(payload.credVer, expectedVer)) {
      const res = NextResponse.json({ success: false, error: 'Credentials changed.' }, { status: 401 });
      clearUserSessionCookie(res, request);
      return res;
    }

    const rotated = await verifyAndRotateRefreshSession({
      scope: 'USER',
      sid: payload.sid,
      rawRefreshSecret: payload.rtok,
      credVersion: expectedVer,
      rotate: true,
      touch: true,
    });

    if (!rotated.valid) {
      const res = NextResponse.json(
        { success: false, error: 'Session expired due to inactivity or logout.' },
        { status: 401 }
      );
      clearUserSessionCookie(res, request);
      return res;
    }

    const response = NextResponse.json({
      success: true,
      user: sanitizeUser(user),
      session: sanitizeSessionSummary(rotated.session),
    });

    await attachUserAuthCookies(
      response,
      request,
      user,
      rotated.session.sid,
      rotated.rawRefreshSecret
    );
    return response;
  } catch (error) {
    console.error('Student refresh error:', error);
    return NextResponse.json({ success: false, error: 'Failed to refresh session.' }, { status: 500 });
  }
}
