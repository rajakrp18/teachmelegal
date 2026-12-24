import { NextResponse } from 'next/server';
import {
  USER_COOKIE_NAME,
  clearUserSessionCookie,
  verifyAuthenticatedStudentRequest,
} from '../../../../lib/userAuth';
import { sanitizeUser } from '../../../../lib/usersStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const auth = await verifyAuthenticatedStudentRequest(request);
    if (!auth) {
      const res = NextResponse.json({ success: true, authenticated: false, user: null });
      if (request.cookies.get(USER_COOKIE_NAME)?.value) {
        clearUserSessionCookie(res, request);
      }
      return res;
    }

    const { user } = auth;
    return NextResponse.json({
      success: true,
      authenticated: true,
      user: sanitizeUser(user),
      enrolledCourses: user.enrolledCourses || [],
      orderHistory: user.orderHistory || [],
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ success: false, authenticated: false, user: null }, { status: 500 });
  }
}
