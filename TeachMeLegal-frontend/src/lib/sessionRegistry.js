import fs from 'fs';
import path from 'path';
import { getJsonFilePaths, saveJsonArray } from './persistentJson';
import { safeAsciiEqual } from './sessionToken';

export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const ACCESS_TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const MAX_USER_SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const MAX_ADMIN_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours

const STORE_KEY = '__tmlTrackedSessionsStore';
const FILENAME = 'sessions.json';
const RETENTION_AFTER_REVOKE_MS = 24 * 60 * 60 * 1000;

export function generateRandomHex(byteLength = 24) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value) {
  const data = new TextEncoder().encode(String(value || ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function readSessionsFromDisk() {
  const paths = getJsonFilePaths(FILENAME);
  for (const fp of paths) {
    try {
      if (fs.existsSync(fp)) {
        const raw = fs.readFileSync(fp, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          global[STORE_KEY] = parsed;
          return parsed;
        }
      }
    } catch {
      // Try next storage candidate
    }
  }
  return Array.isArray(global[STORE_KEY]) ? global[STORE_KEY] : [];
}

function writeSessionsToDisk(list) {
  saveJsonArray(STORE_KEY, FILENAME, list);
}

function isSessionExpired(session, now) {
  return (
    !session ||
    Boolean(session.revokedAt) ||
    now >= Number(session.expiresAt || 0) ||
    now >= Number(session.absoluteExpiresAt || 0)
  );
}

function pruneSessionsList(sessions, now = Date.now()) {
  let dirty = false;
  const cleaned = [];

  for (const s of sessions) {
    if (!s || !s.sid) {
      dirty = true;
      continue;
    }

    if (!s.revokedAt && (now >= Number(s.expiresAt || 0) || now >= Number(s.absoluteExpiresAt || 0))) {
      s.revokedAt = now;
      s.revokeReason = now >= Number(s.absoluteExpiresAt || 0) ? 'max_lifetime' : 'inactivity_timeout';
      dirty = true;
    }

    if (s.revokedAt && now - Number(s.revokedAt) > RETENTION_AFTER_REVOKE_MS) {
      dirty = true;
      continue;
    }

    cleaned.push(s);
  }

  return { sessions: cleaned, dirty };
}

export function sanitizeSessionSummary(session) {
  if (!session) return null;
  return {
    sid: session.sid,
    scope: session.scope,
    email: session.email,
    createdAt: session.createdAt,
    lastActivityAt: session.lastActivityAt,
    expiresAt: session.expiresAt,
    absoluteExpiresAt: session.absoluteExpiresAt,
    inactivityLimitMs: INACTIVITY_TIMEOUT_MS,
    accessTokenTtlMs: ACCESS_TOKEN_TTL_MS,
  };
}

function normalizePrincipalKey(scope, email) {
  return `${String(scope).toUpperCase()}:${String(email || '').trim().toLowerCase()}`;
}

/**
 * Issue an exclusive single-active session for a USER or ADMIN principal.
 * Enforces account segregation: rejects concurrent login from another browser/device
 * while an active session exists inside the 30-minute inactivity window.
 */
export async function issueTrackedSession({
  scope,
  email,
  name = '',
  credVersion,
  userAgent = '',
  ip = '',
  existingSid = '',
}) {
  const now = Date.now();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const principalKey = normalizePrincipalKey(scope, normalizedEmail);

  const rawList = readSessionsFromDisk();
  const { sessions, dirty } = pruneSessionsList(rawList, now);

  const active = sessions.find(
    (s) => s.principalKey === principalKey && !isSessionExpired(s, now)
  );

  if (active) {
    // Allow same browser session (holding matching active sid) to re-authenticate cleanly
    if (existingSid && safeAsciiEqual(active.sid, existingSid)) {
      const rawRefreshSecret = generateRandomHex(32);
      active.refreshTokenHash = await sha256Hex(rawRefreshSecret);
      active.credVersion = credVersion;
      active.name = name || active.name;
      active.lastActivityAt = now;
      active.expiresAt = Math.min(active.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS);
      writeSessionsToDisk(sessions);
      return { blocked: false, session: active, rawRefreshSecret };
    }

    if (dirty) writeSessionsToDisk(sessions);
    return {
      blocked: true,
      activeSession: sanitizeSessionSummary(active),
    };
  }

  const maxLifetime = scope === 'ADMIN' ? MAX_ADMIN_SESSION_MS : MAX_USER_SESSION_MS;
  const rawRefreshSecret = generateRandomHex(32);
  const newSession = {
    sid: `sess_${generateRandomHex(16)}`,
    scope,
    principalKey,
    email: normalizedEmail,
    name: name || '',
    credVersion: String(credVersion || ''),
    refreshTokenHash: await sha256Hex(rawRefreshSecret),
    createdAt: now,
    lastActivityAt: now,
    expiresAt: now + INACTIVITY_TIMEOUT_MS,
    absoluteExpiresAt: now + maxLifetime,
    revokedAt: null,
    revokeReason: null,
    userAgent: String(userAgent || '').slice(0, 180),
    ip: String(ip || '').slice(0, 64),
  };

  sessions.unshift(newSession);
  writeSessionsToDisk(sessions);
  return { blocked: false, session: newSession, rawRefreshSecret };
}

/**
 * Validate tracked session from disk without artificially extending idle timeout
 * unless `touch === true` (used only on real interactive requests, never passive checks).
 */
export function validateTrackedSession({ scope, sid, credVersion, touch = false }) {
  if (!sid || !scope) return null;
  const now = Date.now();
  const rawList = readSessionsFromDisk();
  const { sessions, dirty } = pruneSessionsList(rawList, now);

  const session = sessions.find((s) => s.sid === sid && s.scope === scope);
  if (!session || isSessionExpired(session, now)) {
    if (dirty) writeSessionsToDisk(sessions);
    return null;
  }

  if (credVersion !== undefined && !safeAsciiEqual(String(session.credVersion || ''), String(credVersion || ''))) {
    session.revokedAt = now;
    session.revokeReason = 'credential_mismatch';
    writeSessionsToDisk(sessions);
    return null;
  }

  if (touch) {
    session.lastActivityAt = now;
    session.expiresAt = Math.min(session.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS);
    writeSessionsToDisk(sessions);
  } else if (dirty) {
    writeSessionsToDisk(sessions);
  }

  return session;
}

/**
 * Validate and rotate refresh token on active usage (or check without rotating if `rotate === false`).
 */
export async function verifyAndRotateRefreshSession({
  scope,
  sid,
  rawRefreshSecret,
  credVersion,
  rotate = true,
  touch = true,
}) {
  if (!sid || !rawRefreshSecret || !scope) return { valid: false, reason: 'missing_refresh' };
  const now = Date.now();
  const rawList = readSessionsFromDisk();
  const { sessions, dirty } = pruneSessionsList(rawList, now);

  const session = sessions.find((s) => s.sid === sid && s.scope === scope);
  if (!session) {
    if (dirty) writeSessionsToDisk(sessions);
    return { valid: false, reason: 'not_found' };
  }

  if (isSessionExpired(session, now)) {
    if (dirty) writeSessionsToDisk(sessions);
    return { valid: false, reason: session.revokeReason || 'inactivity_timeout' };
  }

  if (credVersion !== undefined && !safeAsciiEqual(String(session.credVersion || ''), String(credVersion || ''))) {
    session.revokedAt = now;
    session.revokeReason = 'credential_mismatch';
    writeSessionsToDisk(sessions);
    return { valid: false, reason: 'credential_mismatch' };
  }

  const incomingHash = await sha256Hex(rawRefreshSecret);
  if (!safeAsciiEqual(incomingHash, session.refreshTokenHash)) {
    session.revokedAt = now;
    session.revokeReason = 'refresh_reuse_detected';
    writeSessionsToDisk(sessions);
    return { valid: false, reason: 'refresh_reuse_detected' };
  }

  let nextRawRefreshSecret = rawRefreshSecret;
  if (rotate) {
    nextRawRefreshSecret = generateRandomHex(32);
    session.refreshTokenHash = await sha256Hex(nextRawRefreshSecret);
  }
  if (touch) {
    session.lastActivityAt = now;
    session.expiresAt = Math.min(session.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS);
  }

  if (rotate || touch || dirty) {
    writeSessionsToDisk(sessions);
  }

  return { valid: true, session, rawRefreshSecret: nextRawRefreshSecret };
}

export function revokeTrackedSession(sid, reason = 'logout') {
  if (!sid) return false;
  const now = Date.now();
  const rawList = readSessionsFromDisk();
  const { sessions, dirty } = pruneSessionsList(rawList, now);
  const target = sessions.find((s) => s.sid === sid);

  if (target && !target.revokedAt) {
    target.revokedAt = now;
    target.revokeReason = reason;
    writeSessionsToDisk(sessions);
    return true;
  }

  if (dirty) writeSessionsToDisk(sessions);
  return false;
}

export function revokeAllSessionsForPrincipal(scope, email, reason = 'password_reset') {
  if (!scope || !email) return 0;
  const targetKey = normalizePrincipalKey(scope, email);
  const now = Date.now();
  const rawList = readSessionsFromDisk();
  const { sessions, dirty } = pruneSessionsList(rawList, now);

  let revokedCount = 0;
  for (const s of sessions) {
    if (s.principalKey === targetKey && !s.revokedAt) {
      s.revokedAt = now;
      s.revokeReason = reason;
      revokedCount += 1;
    }
  }

  if (revokedCount > 0 || dirty) {
    writeSessionsToDisk(sessions);
  }
  return revokedCount;
}
