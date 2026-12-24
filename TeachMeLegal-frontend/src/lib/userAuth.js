import crypto from 'crypto';
import {
  signHmacPayload,
  verifyHmacPayload,
  buildSessionCookieOptions,
  getRequestOrigin,
  sha256ShortFingerprint,
  safeAsciiEqual,
} from './sessionToken';
import { findUserByEmail } from './usersStore';

export const USER_COOKIE_NAME = 'tml_user_session';
export const GOOGLE_OAUTH_STATE_COOKIE = 'tml_google_oauth_state';

const USER_SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
export const OAUTH_STATE_DURATION_SEC = 600; // 10 minutes

export function getGoogleOAuthConfig(request) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  const origin = getRequestOrigin(request);

  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    origin,
    redirectUri: `${origin}/api/auth/google/callback`,
  };
}

export async function getUserCredVersion(user) {
  const material = user?.passwordHash || user?.googleId || 'no-cred';
  return sha256ShortFingerprint(`user:${String(user?.email || '').trim().toLowerCase()}:${material}`);
}

export async function signUserSession(user) {
  const credVer = await getUserCredVersion(user);
  return signHmacPayload(
    {
      id: user.id,
      email: String(user.email || '').trim().toLowerCase(),
      role: 'USER_SESSION',
      credVer,
    },
    USER_SESSION_DURATION_MS
  );
}

export async function verifyUserSession(token) {
  const payload = await verifyHmacPayload(token);
  if (!payload || payload.role !== 'USER_SESSION' || !payload.email || !payload.credVer) {
    return null;
  }
  return payload;
}

/**
 * Verify request cookie against live user store and credential version.
 */
export async function verifyAuthenticatedStudentRequest(request) {
  const token = request?.cookies?.get(USER_COOKIE_NAME)?.value;
  const session = await verifyUserSession(token);
  if (!session) return null;

  const user = findUserByEmail(session.email);
  if (!user) return null;

  const expectedVer = await getUserCredVersion(user);
  if (!safeAsciiEqual(session.credVer, expectedVer)) {
    return null;
  }

  return { session, user };
}

export async function attachUserSessionCookie(response, request, user) {
  if (!user || !user.email) return response;
  const liveUser = findUserByEmail(user.email) || user;
  const token = await signUserSession(liveUser);
  response.cookies.set(
    USER_COOKIE_NAME,
    token,
    buildSessionCookieOptions(request, Math.floor(USER_SESSION_DURATION_MS / 1000))
  );
  return response;
}

export function clearUserSessionCookie(response, request) {
  response.cookies.set(USER_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
  return response;
}

export function constantTimeEqualStrings(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
