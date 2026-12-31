import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
  getAdminCredFingerprint,
  verifyAdminSession,
  verifyAndRefreshAdminSession,
} from './adminAuth';
import { safeAsciiEqual } from './sessionToken';
import { findUserByEmail } from './usersStore';

async function verifyUserBackedAdmin(session) {
  if (session.authType !== 'user') return true;
  const userRecord = await findUserByEmail(session.email);
  if (!userRecord || userRecord.role !== 'ADMIN' || !userRecord.passwordHash) {
    return false;
  }
  const currentFp = await getAdminCredFingerprint(userRecord.email, userRecord.passwordHash);
  return safeAsciiEqual(session.fp, currentFp);
}

/**
 * Retrieve active Admin session from Access Token (or fallback to valid Refresh Token
 * within 30-min inactivity window). Passive calls keep idle timer untouched.
 */
export async function getAdminSession({ touch = true } = {}) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const refreshToken = cookieStore.get(ADMIN_REFRESH_COOKIE_NAME)?.value;

    const accessSession = await verifyAdminSession(accessToken, { touch });
    if (accessSession && (await verifyUserBackedAdmin(accessSession))) {
      return accessSession;
    }

    // Access token expired (< 30m idle) — verify tracked refresh token without rotating inside read-only server checks
    if (refreshToken) {
      const refreshSession = await verifyAndRefreshAdminSession(refreshToken, {
        rotate: false,
        touch,
      });
      if (refreshSession && (await verifyUserBackedAdmin(refreshSession))) {
        return refreshSession;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function requireAdminSession() {
  return await getAdminSession({ touch: true });
}

export function unauthorizedAdminResponse() {
  return NextResponse.json(
    { success: false, error: 'Unauthorized. Please sign in to the Chambers Admin Portal.' },
    { status: 401 }
  );
}
