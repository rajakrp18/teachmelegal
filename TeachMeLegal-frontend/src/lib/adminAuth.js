export const ADMIN_COOKIE_NAME = 'tml_admin_session';

const DEFAULT_DEV_SECRET = 'teachmelegal-dev-chambers-secret-change-in-prod-2026';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSigningSecret() {
  return process.env.ADMIN_AUTH_SECRET || process.env.SESSION_SECRET || DEFAULT_DEV_SECRET;
}

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@teachmelegal.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'TeachMeLegal@2026',
    name: process.env.ADMIN_NAME || 'Adv. Prashant Jha',
  };
}

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey() {
  const secretBytes = new TextEncoder().encode(getSigningSecret());
  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Create an HMAC-SHA256 signed session token containing minimal admin claims.
 */
export async function signAdminSession({ email, name, role = 'ADMIN' }) {
  const payload = {
    email,
    name: name || 'Adv. Prashant Jha',
    role,
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadB64 = toBase64Url(payloadBytes);

  const key = await importHmacKey();
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));

  return `${payloadB64}.${sigB64}`;
}

/**
 * Verify signature & expiration of an admin session token. Works in both
 * Next.js 16 Proxy and server Route Handlers.
 */
export async function verifyAdminSession(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;

    const key = await importHmacKey();
    const sigBytes = fromBase64Url(sigB64);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(payloadB64)
    );

    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(fromBase64Url(payloadB64));
    const payload = JSON.parse(payloadJson);

    if (!payload || payload.role !== 'ADMIN' || !payload.exp || payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch (err) {
    return null;
  }
}

export function shouldUseSecureCookie(request) {
  if (!request) return process.env.NODE_ENV === 'production';
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  try {
    return new URL(request.url).protocol === 'https:';
  } catch (e) {
    return false;
  }
}

export function getAdminCookieOptions(request) {
  return {
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  };
}
