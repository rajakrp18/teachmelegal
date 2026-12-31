import fs from 'fs';
import { getJsonFilePaths, saveJsonArray } from './persistentJson';
import { safeAsciiEqual } from './sessionToken';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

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

function toMs(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return val;
  const parsed = new Date(val).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}

function mapSessionRow(row) {
  if (!row) return null;
  return {
    sid: row.sid,
    scope: row.scope,
    principalKey: row.principal_key,
    email: row.email || '',
    name: row.name || '',
    credVersion: row.cred_version || '',
    refreshTokenHash: row.refresh_token_hash,
    createdAt: toMs(row.created_at),
    lastActivityAt: toMs(row.last_activity_at),
    expiresAt: toMs(row.expires_at),
    absoluteExpiresAt: toMs(row.absolute_expires_at),
    revokedAt: toMs(row.revoked_at),
    revokeReason: row.revoke_reason || null,
    userAgent: row.user_agent || '',
    ip: row.ip || '',
  };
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

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    // Auto-revoke any expired active sessions for this principal first
    await supabase
      .from('sessions')
      .update({ revoked_at: new Date(now).toISOString(), revoke_reason: 'inactivity_timeout' })
      .eq('scope', scope)
      .eq('principal_key', principalKey)
      .is('revoked_at', null)
      .lte('expires_at', new Date(now).toISOString());

    await supabase
      .from('sessions')
      .update({ revoked_at: new Date(now).toISOString(), revoke_reason: 'max_lifetime' })
      .eq('scope', scope)
      .eq('principal_key', principalKey)
      .is('revoked_at', null)
      .lte('absolute_expires_at', new Date(now).toISOString());

    const activeRes = await supabase
      .from('sessions')
      .select('*')
      .eq('scope', scope)
      .eq('principal_key', principalKey)
      .is('revoked_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const active = mapSessionRow(unwrapSupabaseResult(activeRes, 'issueTrackedSessionActive'));

    if (active && !isSessionExpired(active, now)) {
      if (existingSid && safeAsciiEqual(active.sid, existingSid)) {
        const rawRefreshSecret = generateRandomHex(32);
        const nextExpires = Math.min(active.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS);
        const updRes = await supabase
          .from('sessions')
          .update({
            refresh_token_hash: await sha256Hex(rawRefreshSecret),
            cred_version: String(credVersion || ''),
            name: name || active.name,
            last_activity_at: new Date(now).toISOString(),
            expires_at: new Date(nextExpires).toISOString(),
          })
          .eq('sid', active.sid)
          .select()
          .single();
        return {
          blocked: false,
          session: mapSessionRow(unwrapSupabaseResult(updRes, 'issueTrackedSessionRenew')),
          rawRefreshSecret,
        };
      }

      return {
        blocked: true,
        activeSession: sanitizeSessionSummary(active),
      };
    }

    const maxLifetime = scope === 'ADMIN' ? MAX_ADMIN_SESSION_MS : MAX_USER_SESSION_MS;
    const rawRefreshSecret = generateRandomHex(32);
    const sid = `sess_${generateRandomHex(16)}`;
    const insRes = await supabase
      .from('sessions')
      .insert({
        sid,
        scope,
        principal_key: principalKey,
        email: normalizedEmail,
        name: name || '',
        cred_version: String(credVersion || ''),
        refresh_token_hash: await sha256Hex(rawRefreshSecret),
        created_at: new Date(now).toISOString(),
        last_activity_at: new Date(now).toISOString(),
        expires_at: new Date(now + INACTIVITY_TIMEOUT_MS).toISOString(),
        absolute_expires_at: new Date(now + maxLifetime).toISOString(),
        revoked_at: null,
        revoke_reason: null,
        user_agent: String(userAgent || '').slice(0, 180),
        ip: String(ip || '').slice(0, 64),
      })
      .select()
      .single();
    return {
      blocked: false,
      session: mapSessionRow(unwrapSupabaseResult(insRes, 'issueTrackedSessionInsert')),
      rawRefreshSecret,
    };
  }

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
 * Validate tracked session from persistent store without artificially extending idle timeout
 * unless `touch === true` (used only on real interactive requests, never passive checks).
 */
export async function validateTrackedSession({ scope, sid, credVersion, touch = false }) {
  if (!sid || !scope) return null;
  const now = Date.now();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('sessions')
      .select('*')
      .eq('sid', sid)
      .eq('scope', scope)
      .maybeSingle();
    const session = mapSessionRow(unwrapSupabaseResult(res, 'validateTrackedSession'));
    if (!session || session.revokedAt) return null;

    if (isSessionExpired(session, now)) {
      const reason = now >= Number(session.absoluteExpiresAt || 0) ? 'max_lifetime' : 'inactivity_timeout';
      await supabase
        .from('sessions')
        .update({ revoked_at: new Date(now).toISOString(), revoke_reason: reason })
        .eq('sid', sid);
      return null;
    }

    if (credVersion !== undefined && !safeAsciiEqual(String(session.credVersion || ''), String(credVersion || ''))) {
      await supabase
        .from('sessions')
        .update({ revoked_at: new Date(now).toISOString(), revoke_reason: 'credential_mismatch' })
        .eq('sid', sid);
      return null;
    }

    if (touch) {
      const nextExpires = Math.min(session.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS);
      const updRes = await supabase
        .from('sessions')
        .update({
          last_activity_at: new Date(now).toISOString(),
          expires_at: new Date(nextExpires).toISOString(),
        })
        .eq('sid', sid)
        .select()
        .single();
      return mapSessionRow(unwrapSupabaseResult(updRes, 'validateTrackedSessionTouch'));
    }

    return session;
  }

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

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('sessions')
      .select('*')
      .eq('sid', sid)
      .eq('scope', scope)
      .maybeSingle();
    let session = mapSessionRow(unwrapSupabaseResult(res, 'verifyRefreshFind'));
    if (!session) return { valid: false, reason: 'not_found' };

    if (isSessionExpired(session, now)) {
      if (!session.revokedAt) {
        const reason = now >= Number(session.absoluteExpiresAt || 0) ? 'max_lifetime' : 'inactivity_timeout';
        await supabase
          .from('sessions')
          .update({ revoked_at: new Date(now).toISOString(), revoke_reason: reason })
          .eq('sid', sid);
        return { valid: false, reason };
      }
      return { valid: false, reason: session.revokeReason || 'inactivity_timeout' };
    }

    if (credVersion !== undefined && !safeAsciiEqual(String(session.credVersion || ''), String(credVersion || ''))) {
      await supabase
        .from('sessions')
        .update({ revoked_at: new Date(now).toISOString(), revoke_reason: 'credential_mismatch' })
        .eq('sid', sid);
      return { valid: false, reason: 'credential_mismatch' };
    }

    const incomingHash = await sha256Hex(rawRefreshSecret);
    if (!safeAsciiEqual(incomingHash, session.refreshTokenHash)) {
      await supabase
        .from('sessions')
        .update({ revoked_at: new Date(now).toISOString(), revoke_reason: 'refresh_reuse_detected' })
        .eq('sid', sid);
      return { valid: false, reason: 'refresh_reuse_detected' };
    }

    let nextRawRefreshSecret = rawRefreshSecret;
    const updates = {};
    if (rotate) {
      nextRawRefreshSecret = generateRandomHex(32);
      updates.refresh_token_hash = await sha256Hex(nextRawRefreshSecret);
    }
    if (touch) {
      updates.last_activity_at = new Date(now).toISOString();
      updates.expires_at = new Date(Math.min(session.absoluteExpiresAt, now + INACTIVITY_TIMEOUT_MS)).toISOString();
    }

    if (Object.keys(updates).length > 0) {
      const updRes = await supabase
        .from('sessions')
        .update(updates)
        .eq('sid', sid)
        .select()
        .single();
      session = mapSessionRow(unwrapSupabaseResult(updRes, 'verifyRefreshRotate'));
    }

    return { valid: true, session, rawRefreshSecret: nextRawRefreshSecret };
  }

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

export async function revokeTrackedSession(sid, reason = 'logout') {
  if (!sid) return false;
  const now = Date.now();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('sessions')
      .update({ revoked_at: new Date(now).toISOString(), revoke_reason: reason })
      .eq('sid', sid)
      .is('revoked_at', null)
      .select('sid');
    const rows = unwrapSupabaseResult(res, 'revokeTrackedSession');
    return Array.isArray(rows) && rows.length > 0;
  }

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

export async function revokeAllSessionsForPrincipal(scope, email, reason = 'password_reset') {
  if (!scope || !email) return 0;
  const targetKey = normalizePrincipalKey(scope, email);
  const now = Date.now();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('sessions')
      .update({ revoked_at: new Date(now).toISOString(), revoke_reason: reason })
      .eq('scope', scope)
      .eq('principal_key', targetKey)
      .is('revoked_at', null)
      .select('sid');
    const rows = unwrapSupabaseResult(res, 'revokeAllSessionsForPrincipal');
    return Array.isArray(rows) ? rows.length : 0;
  }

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
