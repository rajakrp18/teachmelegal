import {
  signHmacPayload,
  verifyHmacPayload,
  shouldUseSecureCookie,
  buildSessionCookieOptions,
  sha256ShortFingerprint,
  safeAsciiEqual,
} from './sessionToken';
import {
  ACCESS_TOKEN_TTL_MS,
  INACTIVITY_TIMEOUT_MS,
  validateTrackedSession,
  verifyAndRotateRefreshSession,
} from './sessionRegistry';

export const ADMIN_COOKIE_NAME = 'tml_admin_session';
export const ADMIN_REFRESH_COOKIE_NAME = 'tml_admin_refresh';

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@teachmelegal.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
    name: process.env.ADMIN_NAME || 'Adv. Prashant Jha',
  };
}

export async function getAdminCredFingerprint(email, secretMaterial) {
  return sha256ShortFingerprint(`admin:${String(email || '').trim().toLowerCase()}:${secretMaterial || ''}`);
}

/**
 * Create a short-lived Admin Access Token tied to tracked session `sid` & credential fingerprint.
 */
export async function signAdminSession({
  sid,
  email,
  name,
  role = 'ADMIN',
  authType = 'env',
  passwordMaterial,
}) {
  const material = passwordMaterial !== undefined ? passwordMaterial : getAdminCredentials().password;
  const fp = await getAdminCredFingerprint(email, material);

  return signHmacPayload(
    {
      sid,
      email,
      name: name || 'Adv. Prashant Jha',
      role,
      authType,
      fp,
      typ: 'access',
    },
    ACCESS_TOKEN_TTL_MS
  );
}

export async function signAdminRefreshToken({
  sid,
  email,
  name,
  authType = 'env',
  passwordMaterial,
  rawRefreshSecret,
}) {
  const material = passwordMaterial !== undefined ? passwordMaterial : getAdminCredentials().password;
  const fp = await getAdminCredFingerprint(email, material);

  return signHmacPayload(
    {
      sid,
      email,
      name: name || 'Adv. Prashant Jha',
      authType,
      fp,
      rtok: rawRefreshSecret,
      role: 'ADMIN_REFRESH',
      typ: 'refresh',
    },
    INACTIVITY_TIMEOUT_MS
  );
}

async function resolveExpectedAdminFingerprint(payload) {
  if (!payload || !payload.fp) return null;
  if (payload.authType === 'user') return payload.fp; // Verified against usersStore inside Node route guard

  const envAdmin = getAdminCredentials();
  if (!envAdmin.password || payload.email !== envAdmin.email) return null;
  const currentFp = await getAdminCredFingerprint(envAdmin.email, envAdmin.password);
  return safeAsciiEqual(payload.fp, currentFp) ? currentFp : null;
}

/**
 * Verify Admin Access Token against signature, expiry, credential fingerprint, AND tracked session registry.
 */
export async function verifyAdminSession(token, { touch = false } = {}) {
  const payload = await verifyHmacPayload(token);
  if (!payload || payload.role !== 'ADMIN' || !payload.sid || !payload.fp) {
    return null;
  }

  const validFp = await resolveExpectedAdminFingerprint(payload);
  if (!validFp) return null;

  const tracked = await validateTrackedSession({
    scope: 'ADMIN',
    sid: payload.sid,
    credVersion: payload.fp,
    touch,
  });
  if (!tracked) return null;

  return { ...payload, sessionRecord: tracked };
}

/**
 * Verify Admin Refresh Token, validate against tracked registry, and optionally rotate tokens.
 */
export async function verifyAndRefreshAdminSession(refreshToken, { rotate = true, touch = true } = {}) {
  const payload = await verifyHmacPayload(refreshToken);
  if (!payload || payload.role !== 'ADMIN_REFRESH' || !payload.sid || !payload.rtok || !payload.fp) {
    return null;
  }

  const validFp = await resolveExpectedAdminFingerprint(payload);
  if (!validFp) return null;

  const result = await verifyAndRotateRefreshSession({
    scope: 'ADMIN',
    sid: payload.sid,
    rawRefreshSecret: payload.rtok,
    credVersion: payload.fp,
    rotate,
    touch,
  });
  if (!result.valid) return null;

  const authType = payload.authType || 'env';
  const email = payload.email;
  const name = payload.name || 'Adv. Prashant Jha';

  let accessToken = null;
  let newRefreshToken = null;
  if (rotate) {
    accessToken = await signHmacPayload(
      {
        sid: payload.sid,
        email,
        name,
        role: 'ADMIN',
        authType,
        fp: payload.fp,
        typ: 'access',
      },
      ACCESS_TOKEN_TTL_MS
    );
    newRefreshToken = await signHmacPayload(
      {
        sid: payload.sid,
        email,
        name,
        authType,
        fp: payload.fp,
        rtok: result.rawRefreshSecret,
        role: 'ADMIN_REFRESH',
        typ: 'refresh',
      },
      INACTIVITY_TIMEOUT_MS
    );
  }

  return {
    sid: payload.sid,
    email,
    name,
    role: 'ADMIN',
    authType,
    fp: payload.fp,
    sessionRecord: result.session,
    accessToken,
    refreshToken: newRefreshToken,
  };
}

export function getAdminCookieOptions(request) {
  return buildSessionCookieOptions(request, Math.floor(ACCESS_TOKEN_TTL_MS / 1000));
}

export function getAdminRefreshCookieOptions(request) {
  return buildSessionCookieOptions(request, Math.floor(INACTIVITY_TIMEOUT_MS / 1000));
}

export async function attachAdminAuthCookies(response, request, { accessToken, refreshToken }) {
  response.cookies.set(ADMIN_COOKIE_NAME, accessToken, getAdminCookieOptions(request));
  response.cookies.set(ADMIN_REFRESH_COOKIE_NAME, refreshToken, getAdminRefreshCookieOptions(request));
  return response;
}

export function clearAdminAuthCookies(response, request) {
  response.cookies.set(ADMIN_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
  response.cookies.set(ADMIN_REFRESH_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
  return response;
}

export async function extractAdminSidFromCookies(accessCookie, refreshCookie) {
  const accessPayload = await verifyHmacPayload(accessCookie);
  if (accessPayload?.sid && accessPayload.role === 'ADMIN') return accessPayload.sid;
  const refreshPayload = await verifyHmacPayload(refreshCookie);
  if (refreshPayload?.sid && refreshPayload.role === 'ADMIN_REFRESH') return refreshPayload.sid;
  return '';
}

export { shouldUseSecureCookie };
