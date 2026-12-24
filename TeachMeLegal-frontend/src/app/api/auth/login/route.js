import { NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword, sanitizeUser } from '../../../../lib/usersStore';
import { attachUserSessionCookie } from '../../../../lib/userAuth';
import { checkRateLimit, clearRateLimit, getClientIp, recordRateLimitHit } from '../../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const rateKey = `student-login:${getClientIp(request)}`;
    const rateStatus = checkRateLimit(rateKey, 12, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many failed sign-in attempts. Please wait ${rateStatus.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const user = findUserByEmail(email);
    if (!user) {
      recordRateLimitHit(rateKey);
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
      recordRateLimitHit(rateKey);
      return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    clearRateLimit(rateKey);
    const safeUser = sanitizeUser(user);
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: safeUser,
      enrolledCourses: user.enrolledCourses || [],
      orderHistory: user.orderHistory || []
    });
    await attachUserSessionCookie(response, request, user);
    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Authentication failed.' }, { status: 500 });
  }
}
