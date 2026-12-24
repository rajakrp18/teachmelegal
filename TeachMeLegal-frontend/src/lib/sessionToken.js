function getSigningSecret() {
  const configured = (process.env.ADMIN_AUTH_SECRET || process.env.SESSION_SECRET || '').trim();
  if (configured) return configured;

  if (!process.env.__TML_RUNTIME_SECRET) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    process.env.__TML_RUNTIME_SECRET = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  return process.env.__TML_RUNTIME_SECRET;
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

export async function sha256ShortFingerprint(input) {
  const bytes = new TextEncoder().encode(String(input || ''));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return toBase64Url(new Uint8Array(digest)).slice(0, 24);
}

export function safeAsciiEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Create an HMAC-SHA256 signed session token valid for `durationMs`.
 */
export async function signHmacPayload(claims, durationMs) {
  const payload = {
    ...claims,
    exp: Date.now() + durationMs,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadB64 = toBase64Url(payloadBytes);

  const key = await importHmacKey();
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));

  return `${payloadB64}.${sigB64}`;
}

/**
 * Verify HMAC-SHA256 signature and expiration. Works in both Edge/Proxy and Node runtime.
 */
export async function verifyHmacPayload(token) {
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

    if (!payload || !payload.exp || payload.exp < Date.now()) {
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

export function buildSessionCookieOptions(request, maxAgeSeconds) {
  return {
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

/**
 * Resolve public origin cleanly behind Render / Docker reverse proxies.
 */
export function getRequestOrigin(request) {
  const configuredUrl = (process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || '').trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  if (request) {
    const forwardedHost = request.headers.get('x-forwarded-host');
    const host = (forwardedHost ? forwardedHost.split(',')[0] : request.headers.get('host'))?.trim();
    if (host) {
      const forwardedProto = request.headers.get('x-forwarded-proto');
      let proto = forwardedProto ? forwardedProto.split(',')[0].trim() : '';
      if (!proto) {
        try {
          proto = new URL(request.url).protocol.replace(':', '');
        } catch {
          proto = process.env.NODE_ENV === 'production' ? 'https' : 'http';
        }
      }
      return `${proto}://${host}`;
    }

    try {
      return new URL(request.url).origin;
    } catch {
      // fall through
    }
  }

  return 'http://localhost:3000';
}

export function sanitizeRedirectPath(rawPath, fallback = '/account') {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  return trimmed;
}
