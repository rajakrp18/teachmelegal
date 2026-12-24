import {
  signHmacPayload,
  verifyHmacPayload,
  shouldUseSecureCookie,
  buildSessionCookieOptions,
  sha256ShortFingerprint,
  safeAsciiEqual,
} from './sessionToken';

export const ADMIN_COOKIE_NAME = 'tml_admin_session';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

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
 * Create an HMAC-SHA256 signed session token bound to the credential fingerprint
 * so changing ADMIN_PASSWORD immediately invalidates all prior sessions.
 */
export async function signAdminSession({ email, name, role = 'ADMIN', authType = 'env', passwordMaterial }) {
  const material = passwordMaterial !== undefined ? passwordMaterial : getAdminCredentials().password;
  const fp = await getAdminCredFingerprint(email, material);

  return signHmacPayload(
    {
      email,
      name: name || 'Adv. Prashant Jha',
      role,
      authType,
      fp,
    },
    SESSION_DURATION_MS
  );
}

/**
 * Verify signature, expiration, and active credential binding of an admin session token.
 * Works in both Next.js 16 Proxy and server Route Handlers.
 */
export async function verifyAdminSession(token) {
  const payload = await verifyHmacPayload(token);
  if (!payload || payload.role !== 'ADMIN' || !payload.fp) {
    return null;
  }

  if (payload.authType === 'user') {
    return payload;
  }

  // Env-backed admin sessions (default 'env' or unspecified) must match current env credentials
  const envAdmin = getAdminCredentials();
  if (!envAdmin.password || payload.email !== envAdmin.email) {
    return null;
  }

  const currentFp = await getAdminCredFingerprint(envAdmin.email, envAdmin.password);
  if (!safeAsciiEqual(payload.fp, currentFp)) {
    return null;
  }

  return payload;
}

export { shouldUseSecureCookie };

export function getAdminCookieOptions(request) {
  return buildSessionCookieOptions(request, Math.floor(SESSION_DURATION_MS / 1000));
}
