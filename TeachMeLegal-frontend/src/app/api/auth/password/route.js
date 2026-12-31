import { NextResponse } from 'next/server';
import {
  attachUserAuthCookies,
  clearUserSessionCookie,
  getUserCredVersion,
  verifyAuthenticatedStudentRequest,
} from '../../../../lib/userAuth';
import { changeUserPassword, findUserByEmail } from '../../../../lib/usersStore';
import { issueTrackedSession, sanitizeSessionSummary } from '../../../../lib/sessionRegistry';
import { getClientIp } from '../../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const auth = await verifyAuthenticatedStudentRequest(request, { touch: true });
    if (!auth) {
      const res = NextResponse.json(
        { success: false, error: 'Session expired or unauthorized. Please sign in again.' },
        { status: 401 }
      );
      clearUserSessionCookie(res, request);
      return res;
    }

    const body = await request.json();
    const { currentPassword = '', newPassword = '' } = body || {};

    const updatedUser = await changeUserPassword(auth.user.email, currentPassword, newPassword);
    const refreshedRecord = await findUserByEmail(auth.user.email);

    let sessionSummary = null;
    let rotated = null;

    if (refreshedRecord && auth.tracked?.sid) {
      const nextCredVer = await getUserCredVersion(refreshedRecord);
      rotated = await issueTrackedSession({
        scope: 'USER',
        email: refreshedRecord.email,
        name: refreshedRecord.name,
        credVersion: nextCredVer,
        userAgent: request.headers.get('user-agent') || '',
        ip: getClientIp(request),
        existingSid: auth.tracked.sid,
      });
      if (!rotated.blocked && rotated.session) {
        sessionSummary = sanitizeSessionSummary(rotated.session);
      }
    }

    const res = NextResponse.json({
      success: true,
      message: 'Account password updated successfully.',
      user: updatedUser,
      ...(sessionSummary ? { session: sessionSummary } : {}),
    });

    if (refreshedRecord && rotated && !rotated.blocked && rotated.session) {
      await attachUserAuthCookies(
        res,
        request,
        refreshedRecord,
        rotated.session.sid,
        rotated.rawRefreshSecret
      );
    }

    return res;
  } catch (error) {
    const status = Number(error?.statusCode) || 400;
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to update password.' },
      { status }
    );
  }
}
