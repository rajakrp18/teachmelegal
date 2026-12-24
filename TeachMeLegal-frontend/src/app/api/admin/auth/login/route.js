import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  getAdminCredentials,
  getAdminCookieOptions,
  signAdminSession
} from '../../../../../lib/adminAuth';
import { findUserByEmail, verifyPassword } from '../../../../../lib/usersStore';
import { checkRateLimit, clearRateLimit, getClientIp, recordRateLimitHit } from '../../../../../lib/rateLimit';

function safeStringEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const rateKey = `admin-login:${getClientIp(request)}`;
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
      const userRecord = findUserByEmail(email);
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
    const token = await signAdminSession(authenticatedAdmin);
    const response = NextResponse.json({
      success: true,
      admin: { email: authenticatedAdmin.email, name: authenticatedAdmin.name, role: 'ADMIN' }
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions(request));
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed.' },
      { status: 500 }
    );
  }
}
