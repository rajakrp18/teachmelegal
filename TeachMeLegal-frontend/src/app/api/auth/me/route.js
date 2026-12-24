import { NextResponse } from 'next/server';
import { USER_COOKIE_NAME, verifyUserSession } from '../../../../lib/userAuth';
import { findUserByEmail, sanitizeUser } from '../../../../lib/usersStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const token = request.cookies.get(USER_COOKIE_NAME)?.value;
    const session = await verifyUserSession(token);
    if (!session) {
      return NextResponse.json({ success: true, authenticated: false, user: null });
    }

    const user = findUserByEmail(session.email);
    if (!user) {
      return NextResponse.json({ success: true, authenticated: false, user: null });
    }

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
