import { NextResponse } from 'next/server';
import { getSupabaseAdmin, hasSupabaseServerConfig } from '../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  let database = 'local-json-fallback';

  if (hasSupabaseServerConfig()) {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('books').select('id').limit(1);
      database = error ? 'degraded' : 'supabase-connected';
    } catch {
      database = 'degraded';
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'TeachMeLegal Unified Web & Admin Platform',
    database,
    timestamp: new Date().toISOString(),
  });
}
