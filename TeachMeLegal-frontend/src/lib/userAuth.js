import crypto from 'crypto';
import {
  signHmacPayload,
  verifyHmacPayload,
  buildSessionCookieOptions,
  getRequestOrigin,
  sha256ShortFingerprint,
  safeAsciiEqual,
} from './sessionToken';
import {
  ACCESS_TOKEN_TTL_MS,
  INACTIVITY_TIMEOUT_MS,
  validateTrackedSession,
  verifyAndRotateRefreshSession,
} from './sessionRegistry';
import { findUserByEmail } from './usersStore';

export const USER_COOKIE_NAME = 'tml_user_session';
export const USER_REFRESH_COOKIE_NAME = 'tml_user_refresh';
export const GOOGLE_OAUTH_STATE_COOKIE = 'tml_google_oauth_state';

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

export async function signUserAccessToken(user, sid) {
  const credVer = await getUserCredVersion(user);
  return signHmacPayload(
    {
      sid,
      id: user.id,
      email: String(user.email || '').trim().toLowerCase(),
      role: 'USER_SESSION',
      credVer,
      typ: 'access',
    },
    ACCESS_TOKEN_TTL_MS
  );
}

export async function signUserRefreshToken(user, sid, rawRefreshSecret) {
  const credVer = await getUserCredVersion(user);
  return signHmacPayload(
    {
      sid,
      id: user.id,
      email: String(user.email || '').trim().toLowerCase(),
      role: 'USER_REFRESH',
      credVer,
      rtok: rawRefreshSecret,
      typ: 'refresh',
    },
    INACTIVITY_TIMEOUT_MS
  );
}

export async function verifyUserSession(token) {
  const payload = await verifyHmacPayload(token);
  if (!payload || payload.role !== 'USER_SESSION' || !payload.email || !payload.credVer || !payload.sid) {
    return null;
  }
  return payload;
}

/**
 * Verify student request cookie(s) against live user store and tracked session registry.
 * Supports seamless validation via Refresh Token when Access Token expired within 30m idle window.
 */
export async function verifyAuthenticatedStudentRequest(request, { touch = false } = {}) {
  const accessToken = request?.cookies?.get(USER_COOKIE_NAME)?.value;
  const refreshToken = request?.cookies?.get(USER_REFRESH_COOKIE_NAME)?.value;

  const accessPayload = await verifyUserSession(accessToken);
  if (accessPayload) {
    const user = await findUserByEmail(accessPayload.email);
    if (user) {
      const expectedVer = await getUserCredVersion(user);
      if (safeAsciiEqual(accessPayload.credVer, expectedVer)) {
        const tracked = await validateTrackedSession({
          scope: 'USER',
          sid: accessPayload.sid,
          credVersion: expectedVer,
          touch,
        });
        if (tracked) {
          return { session: accessPayload, user, tracked, viaRefresh: false };
        }
      }
    }
  }

  if (refreshToken) {
    const refreshPayload = await verifyHmacPayload(refreshToken);
    if (
      refreshPayload &&
      refreshPayload.role === 'USER_REFRESH' &&
      refreshPayload.sid &&
      refreshPayload.email &&
      refreshPayload.rtok
    ) {
      const user = await findUserByEmail(refreshPayload.email);
      if (user) {
        const expectedVer = await getUserCredVersion(user);
        if (safeAsciiEqual(refreshPayload.credVer, expectedVer)) {
          const rotated = await verifyAndRotateRefreshSession({
            scope: 'USER',
            sid: refreshPayload.sid,
            rawRefreshSecret: refreshPayload.rtok,
            credVersion: expectedVer,
            rotate: touch,
            touch,
          });
          if (rotated.valid) {
            return {
              session: {
                sid: refreshPayload.sid,
                id: user.id,
                email: user.email,
                role: 'USER_SESSION',
                credVer: expectedVer,
              },
              user,
              tracked: rotated.session,
              viaRefresh: true,
              nextRawRefreshSecret: rotated.rawRefreshSecret,
            };
          }
        }
      }
    }
  }

  return null;
}

export async function attachUserAuthCookies(response, request, user, sid, rawRefreshSecret) {
  if (!user || !user.email || !sid || !rawRefreshSecret) return response;
  const liveUser = (await findUserByEmail(user.email)) || user;
  const [accessToken, refreshToken] = await Promise.all([
    signUserAccessToken(liveUser, sid),
    signUserRefreshToken(liveUser, sid, rawRefreshSecret),
  ]);

  response.cookies.set(
    USER_COOKIE_NAME,
    accessToken,
    buildSessionCookieOptions(request, Math.floor(ACCESS_TOKEN_TTL_MS / 1000))
  );
  response.cookies.set(
    USER_REFRESH_COOKIE_NAME,
    refreshToken,
    buildSessionCookieOptions(request, Math.floor(INACTIVITY_TIMEOUT_MS / 1000))
  );
  return response;
}

export function clearUserSessionCookie(response, request) {
  response.cookies.set(USER_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
  response.cookies.set(USER_REFRESH_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
  return response;
}

export async function extractUserSidFromRequest(request) {
  const accessPayload = await verifyHmacPayload(request?.cookies?.get(USER_COOKIE_NAME)?.value);
  if (accessPayload?.sid && accessPayload.role === 'USER_SESSION') return accessPayload.sid;
  const refreshPayload = await verifyHmacPayload(request?.cookies?.get(USER_REFRESH_COOKIE_NAME)?.value);
  if (refreshPayload?.sid && refreshPayload.role === 'USER_REFRESH') return refreshPayload.sid;
  return '';
}

export function constantTimeEqualStrings(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
