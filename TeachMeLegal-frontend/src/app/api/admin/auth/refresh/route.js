import { NextResponse } from 'next/server';
import {
  ADMIN_REFRESH_COOKIE_NAME,
  attachAdminAuthCookies,
  clearAdminAuthCookies,
  getAdminCredFingerprint,
  verifyAndRefreshAdminSession,
} from '../../../../../lib/adminAuth';
import { sanitizeSessionSummary } from '../../../../../lib/sessionRegistry';
import { safeAsciiEqual } from '../../../../../lib/sessionToken';
import { findUserByEmail } from '../../../../../lib/usersStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const refreshToken = request.cookies.get(ADMIN_REFRESH_COOKIE_NAME)?.value;
    if (!refreshToken) {
      const res = NextResponse.json(
        { success: false, error: 'Session expired. Please sign in again.' },
        { status: 401 }
      );
      clearAdminAuthCookies(res, request);
      return res;
    }

    const refreshed = await verifyAndRefreshAdminSession(refreshToken, {
      rotate: true,
      touch: true,
    });

    if (!refreshed) {
      const res = NextResponse.json(
        { success: false, error: 'Admin session expired due to inactivity or logout.' },
        { status: 401 }
      );
      clearAdminAuthCookies(res, request);
      return res;
    }

    if (refreshed.authType === 'user') {
      const userRecord = await findUserByEmail(refreshed.email);
      const valid =
        userRecord &&
        userRecord.role === 'ADMIN' &&
        userRecord.passwordHash &&
        safeAsciiEqual(
          refreshed.fp,
          await getAdminCredFingerprint(userRecord.email, userRecord.passwordHash)
        );
      if (!valid) {
        const res = NextResponse.json(
          { success: false, error: 'Administrator credentials are no longer valid.' },
          { status: 401 }
        );
        clearAdminAuthCookies(res, request);
        return res;
      }
    }

    const response = NextResponse.json({
      success: true,
      admin: { email: refreshed.email, name: refreshed.name, role: 'ADMIN' },
      session: sanitizeSessionSummary(refreshed.sessionRecord),
    });

    await attachAdminAuthCookies(response, request, {
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
    });
    return response;
  } catch (error) {
    console.error('Admin refresh error:', error);
    return NextResponse.json({ success: false, error: 'Failed to refresh session.' }, { status: 500 });
  }
}
