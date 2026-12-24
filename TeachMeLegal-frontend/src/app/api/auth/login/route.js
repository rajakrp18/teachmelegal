import { NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword, sanitizeUser } from '../../../../lib/usersStore';
import { attachUserSessionCookie } from '../../../../lib/userAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.passwordHash && user.googleId) {
      return NextResponse.json(
        { success: false, error: 'This account uses Google Sign-In. Please click "Continue with Google".' },
        { status: 401 }
      );
    }

    const isValid = verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    const safeUser = sanitizeUser(user);
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: safeUser,
      enrolledCourses: user.enrolledCourses || [],
      orderHistory: user.orderHistory || []
    });
    await attachUserSessionCookie(response, request, safeUser);
    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Authentication failed.' }, { status: 500 });
  }
}
