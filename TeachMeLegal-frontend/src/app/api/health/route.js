import { NextResponse } from 'next/server';
import { getSupabaseAdmin, getSupabaseServerConfig } from '../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const config = getSupabaseServerConfig();
  let database = 'local-json-fallback';
  let detail = null;

  if (config.configured) {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('books').select('id').limit(1);
      if (error) {
        database = 'degraded';
        detail = error.message;
      } else {
        database = 'supabase-connected';
      }
    } catch (err) {
      database = 'degraded';
      detail = err?.message || 'Database connection failed';
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'TeachMeLegal Unified Web & Admin Platform',
    database,
    supabaseEnv: {
      urlConfigured: Boolean(config.url),
      serviceKeyConfigured: Boolean(config.serviceRoleKey),
    },
    ...(detail ? { detail } : {}),
    timestamp: new Date().toISOString(),
  });
}
