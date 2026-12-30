import { NextResponse } from 'next/server';
import {
  USER_COOKIE_NAME,
  USER_REFRESH_COOKIE_NAME,
  clearUserSessionCookie,
  verifyAuthenticatedStudentRequest,
} from '../../../../lib/userAuth';
import { sanitizeUser } from '../../../../lib/usersStore';
import { sanitizeSessionSummary } from '../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    // Passive check: never artificially resets 30-min idle timer
    const auth = await verifyAuthenticatedStudentRequest(request, { touch: false });
    if (!auth) {
      const res = NextResponse.json({
        success: true,
        authenticated: false,
        user: null,
        session: null,
        reason: 'inactivity_or_unauthenticated',
      });
      if (
        request.cookies.get(USER_COOKIE_NAME)?.value ||
        request.cookies.get(USER_REFRESH_COOKIE_NAME)?.value
      ) {
        clearUserSessionCookie(res, request);
      }
      return res;
    }

    const { user, tracked } = auth;
    return NextResponse.json({
      success: true,
      authenticated: true,
      user: sanitizeUser(user),
      enrolledCourses: user.enrolledCourses || [],
      orderHistory: user.orderHistory || [],
      session: sanitizeSessionSummary(tracked),
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ success: false, authenticated: false, user: null }, { status: 500 });
  }
}
