import { NextResponse } from 'next/server';
import { createUser, findUserByEmail } from '../../../../lib/usersStore';
import { attachUserAuthCookies, getUserCredVersion } from '../../../../lib/userAuth';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../../lib/rateLimit';
import { issueTrackedSession, sanitizeSessionSummary } from '../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `student-signup:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many sign-up attempts. Please wait ${rateStatus.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, password, phone, profession, targetExam, university, state, bio } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Full name is required.' }, { status: 400 });
    }
    if (!email || !email.includes('@')) {
      return NextResponse.json({ success: false, error: 'A valid email address is required.' }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }

    recordRateLimitHit(rateKey);
    const user = await createUser({
      name,
      email,
      password,
      phone,
      profession,
      targetExam,
      university,
      state,
      bio
    });

    const liveUser = (await findUserByEmail(user.email)) || user;
    const credVersion = await getUserCredVersion(liveUser);
    const trackedResult = await issueTrackedSession({
      scope: 'USER',
      email: liveUser.email,
      name: liveUser.name,
      credVersion,
      userAgent: request.headers.get('user-agent') || '',
      ip,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user,
      enrolledCourses: [],
      orderHistory: [],
      session: sanitizeSessionSummary(trackedResult.session),
    }, { status: 201 });

    if (!trackedResult.blocked && trackedResult.session) {
      await attachUserAuthCookies(
        response,
        request,
        liveUser,
        trackedResult.session.sid,
        trackedResult.rawRefreshSecret
      );
    }
    return response;

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create account.' },
      { status: error.statusCode || 400 }
    );
  }
}
