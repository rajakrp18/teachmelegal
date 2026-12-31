import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
  attachAdminAuthCookies,
  extractAdminSidFromCookies,
  getAdminCredFingerprint,
  getAdminCredentials,
  signAdminRefreshToken,
  signAdminSession,
} from '../../../../../lib/adminAuth';
import { findUserByEmail, verifyPassword } from '../../../../../lib/usersStore';
import { checkRateLimit, clearRateLimit, getClientIp, recordRateLimitHit } from '../../../../../lib/rateLimit';
import { issueTrackedSession, sanitizeSessionSummary } from '../../../../../lib/sessionRegistry';

function safeStringEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `admin-login:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many failed sign-in attempts. Please wait ${rateStatus.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const envAdmin = getAdminCredentials();
    let authenticatedAdmin = null;

    if (!envAdmin.password) {
      console.warn('ADMIN_PASSWORD environment variable is not set; env admin login is disabled.');
    }

    if (envAdmin.password && email === envAdmin.email && safeStringEqual(password, envAdmin.password)) {
      authenticatedAdmin = {
        email: envAdmin.email,
        name: envAdmin.name,
        role: 'ADMIN',
        authType: 'env',
        passwordMaterial: envAdmin.password,
      };
    } else {
      const userRecord = await findUserByEmail(email);
      if (
        userRecord &&
        userRecord.role === 'ADMIN' &&
        verifyPassword(password, userRecord.passwordHash)
      ) {
        authenticatedAdmin = {
          email: userRecord.email,
          name: userRecord.name || envAdmin.name,
          role: 'ADMIN',
          authType: 'user',
          passwordMaterial: userRecord.passwordHash,
        };
      }
    }

    if (!authenticatedAdmin) {
      recordRateLimitHit(rateKey);
      return NextResponse.json(
        { success: false, error: 'Invalid administrator email or password.' },
        { status: 401 }
      );
    }

    clearRateLimit(rateKey);

    const credVersion = await getAdminCredFingerprint(
      authenticatedAdmin.email,
      authenticatedAdmin.passwordMaterial
    );
    const existingSid = await extractAdminSidFromCookies(
      request.cookies.get(ADMIN_COOKIE_NAME)?.value,
      request.cookies.get(ADMIN_REFRESH_COOKIE_NAME)?.value
    );

    const trackedResult = await issueTrackedSession({
      scope: 'ADMIN',
      email: authenticatedAdmin.email,
      name: authenticatedAdmin.name,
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
            'This administrator account is currently signed in on another browser or device. Sign out from that active session first, or try again after 30 minutes of inactivity.',
        },
        { status: 409 }
      );
    }

    const [accessToken, refreshToken] = await Promise.all([
      signAdminSession({
        ...authenticatedAdmin,
        sid: trackedResult.session.sid,
      }),
      signAdminRefreshToken({
        ...authenticatedAdmin,
        sid: trackedResult.session.sid,
        rawRefreshSecret: trackedResult.rawRefreshSecret,
      }),
    ]);

    const response = NextResponse.json({
      success: true,
      admin: { email: authenticatedAdmin.email, name: authenticatedAdmin.name, role: 'ADMIN' },
      session: sanitizeSessionSummary(trackedResult.session),
    });

    await attachAdminAuthCookies(response, request, { accessToken, refreshToken });
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication service error.' },
      { status: 500 }
    );
  }
}
