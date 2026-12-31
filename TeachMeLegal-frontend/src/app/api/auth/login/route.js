import { NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword, sanitizeUser } from '../../../../lib/usersStore';
import {
  attachUserAuthCookies,
  extractUserSidFromRequest,
  getUserCredVersion,
} from '../../../../lib/userAuth';
import { checkRateLimit, clearRateLimit, getClientIp, recordRateLimitHit } from '../../../../lib/rateLimit';
import { issueTrackedSession, sanitizeSessionSummary } from '../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `student-login:${ip}`;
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

    const user = await findUserByEmail(email);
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

    const credVersion = await getUserCredVersion(user);
    const existingSid = await extractUserSidFromRequest(request);
    const trackedResult = await issueTrackedSession({
      scope: 'USER',
      email: user.email,
      name: user.name,
      credVersion,
      userAgent: request.headers.get('user-agent') || '',
      ip,
      existingSid,
    });

    if (trackedResult.blocked) {
      return NextResponse.json(
        {
          success: false,
          code: 'SESSION_ACTIVE_ELSEWHERE',
          error:
            'This account is already signed in on another browser or device. Please sign out there first, or try again after 30 minutes of inactivity.',
        },
        { status: 409 }
      );
    }

    const safeUser = sanitizeUser(user);
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: safeUser,
      enrolledCourses: user.enrolledCourses || [],
      orderHistory: user.orderHistory || [],
      session: sanitizeSessionSummary(trackedResult.session),
    });

    await attachUserAuthCookies(
      response,
      request,
      user,
      trackedResult.session.sid,
      trackedResult.rawRefreshSecret
    );
    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Authentication failed.' }, { status: 500 });
  }
}
