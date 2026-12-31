import { loadJsonArray, saveJsonArray } from './persistentJson';
import { generateRandomHex } from './sessionRegistry';
import { safeAsciiEqual } from './sessionToken';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const STORE_KEY = '__tmlPasswordResetsStore';
const FILENAME = 'password-resets.json';
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes

async function sha256Hex(value) {
  const data = new TextEncoder().encode(String(value || ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function initStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveStore(list) {
  saveJsonArray(STORE_KEY, FILENAME, list);
}

export async function createPasswordResetToken(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const now = Date.now();
  const rawToken = generateRandomHex(24);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = now + RESET_TTL_MS;
  const id = `rst_${generateRandomHex(8)}`;

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    // Mark any prior unused tokens for this email as used/expired or remove stale rows
    await supabase
      .from('password_resets')
      .delete()
      .eq('email', normalizedEmail)
      .is('used_at', null);

    const insRes = await supabase.from('password_resets').insert({
      id,
      email: normalizedEmail,
      token_hash: tokenHash,
      created_at: new Date(now).toISOString(),
      expires_at: new Date(expiresAt).toISOString(),
      used_at: null,
    });
    unwrapSupabaseResult(insRes, 'createPasswordResetToken');
    return { token: rawToken, expiresAt };
  }

  const list = initStore().filter(
    (entry) => entry && !entry.usedAt && Number(entry.expiresAt || 0) > now && entry.email !== normalizedEmail
  );

  list.unshift({
    id,
    email: normalizedEmail,
    tokenHash,
    createdAt: now,
    expiresAt,
    usedAt: null,
  });

  saveStore(list);
  return { token: rawToken, expiresAt };
}

export async function consumePasswordResetToken(rawToken) {
  const cleanToken = String(rawToken || '').trim();
  if (!cleanToken) {
    return { valid: false, reason: 'missing_token' };
  }

  const now = Date.now();
  const incomingHash = await sha256Hex(cleanToken);

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('password_resets')
      .select('*')
      .eq('token_hash', incomingHash)
      .maybeSingle();
    const record = unwrapSupabaseResult(res, 'consumePasswordResetTokenFind');

    if (!record) {
      return { valid: false, reason: 'invalid_token' };
    }
    if (record.used_at) {
      return { valid: false, reason: 'already_used' };
    }
    const expMs = new Date(record.expires_at).getTime();
    if (now >= expMs) {
      return { valid: false, reason: 'expired' };
    }

    const updRes = await supabase
      .from('password_resets')
      .update({ used_at: new Date(now).toISOString() })
      .eq('id', record.id)
      .is('used_at', null);
    unwrapSupabaseResult(updRes, 'consumePasswordResetTokenUse');
    return { valid: true, email: record.email };
  }

  const list = initStore();
  const record = list.find((entry) => entry && safeAsciiEqual(entry.tokenHash, incomingHash));

  if (!record) {
    return { valid: false, reason: 'invalid_token' };
  }
  if (record.usedAt) {
    return { valid: false, reason: 'already_used' };
  }
  if (now >= Number(record.expiresAt || 0)) {
    return { valid: false, reason: 'expired' };
  }

  record.usedAt = now;
  saveStore(list);
  return { valid: true, email: record.email };
}
