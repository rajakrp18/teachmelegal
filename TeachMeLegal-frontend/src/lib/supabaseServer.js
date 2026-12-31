import { createClient } from '@supabase/supabase-js';

export const PUBLIC_MEDIA_BUCKET =
  (process.env.SUPABASE_MEDIA_BUCKET || 'teachmelegal-media').trim();
export const PRIVATE_DOCUMENTS_BUCKET =
  (process.env.SUPABASE_DOCUMENTS_BUCKET || 'teachmelegal-documents').trim();

/**
 * Resolve server-side Supabase URL and secret service_role key.
 * Note: SUPABASE_SERVICE_ROLE_KEY is NEVER prefixed with NEXT_PUBLIC_ and stays strictly server-only.
 */
export function getSupabaseServerConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  return {
    url,
    serviceRoleKey,
    configured: Boolean(url && serviceRoleKey),
  };
}

/**
 * Check whether full server-side Supabase Postgres & Storage access is configured.
 * When false (e.g., local offline build/test), store modules fall back transparently to persistentJson.
 */
export function hasSupabaseServerConfig() {
  return getSupabaseServerConfig().configured;
}

/**
 * Return a cached Supabase Admin client for server-side Route Handlers and Server Components.
 * Uses persistSession: false since Next.js route handlers manage custom signed sessions.
 */
export function getSupabaseAdmin() {
  const { url, serviceRoleKey, configured } = getSupabaseServerConfig();
  if (!configured) {
    throw new Error('Supabase server credentials are not configured (missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).');
  }

  const cacheKey = `${url}|${serviceRoleKey.slice(0, 12)}`;
  if (
    globalThis.__tmlSupabaseAdmin &&
    globalThis.__tmlSupabaseAdminKey === cacheKey
  ) {
    return globalThis.__tmlSupabaseAdmin;
  }

  const client = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  globalThis.__tmlSupabaseAdmin = client;
  globalThis.__tmlSupabaseAdminKey = cacheKey;
  return client;
}

/**
 * Unwrap a Supabase PostgREST response and throw a clean Error on failure.
 */
export function unwrapSupabaseResult(result, context = 'Supabase query') {
  if (result?.error) {
    const err = new Error(`${context}: ${result.error.message || 'Database error'}`);
    err.code = result.error.code;
    err.details = result.error.details;
    throw err;
  }
  return result?.data;
}
