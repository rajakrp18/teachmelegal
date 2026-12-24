import {
  signHmacPayload,
  verifyHmacPayload,
  shouldUseSecureCookie,
  buildSessionCookieOptions,
} from './sessionToken';

export const ADMIN_COOKIE_NAME = 'tml_admin_session';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@teachmelegal.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'TeachMeLegal@2026',
    name: process.env.ADMIN_NAME || 'Adv. Prashant Jha',
  };
}

/**
 * Create an HMAC-SHA256 signed session token containing minimal admin claims.
 */
export async function signAdminSession({ email, name, role = 'ADMIN' }) {
  return signHmacPayload(
    {
      email,
      name: name || 'Adv. Prashant Jha',
      role,
    },
    SESSION_DURATION_MS
  );
}

/**
 * Verify signature & expiration of an admin session token. Works in both
 * Next.js 16 Proxy and server Route Handlers.
 */
export async function verifyAdminSession(token) {
  const payload = await verifyHmacPayload(token);
  if (!payload || payload.role !== 'ADMIN') {
    return null;
  }
  return payload;
}

export { shouldUseSecureCookie };

export function getAdminCookieOptions(request) {
  return buildSessionCookieOptions(request, Math.floor(SESSION_DURATION_MS / 1000));
}
