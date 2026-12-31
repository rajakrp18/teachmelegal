import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const STORE_KEY = '__analyticsEventsStore';
const FILENAME = 'analytics.json';

function initEventsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function mapEventRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    path: row.path || '/',
    referrer: row.referrer || null,
    visitorId: row.visitor_id || null,
    durationSec: Number(row.duration_sec ?? 0),
    userAgent: row.user_agent || null,
    createdAt: row.created_at,
  };
}

export async function trackPageVisit({ path = '/', referrer = null, visitorId = null, userAgent = null }) {
  const evt = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    path: String(path || '/').slice(0, 200),
    referrer: referrer ? String(referrer).slice(0, 300) : null,
    visitorId: visitorId ? String(visitorId).slice(0, 64) : null,
    durationSec: 0,
    userAgent: userAgent ? String(userAgent).slice(0, 180) : null,
    createdAt: new Date().toISOString()
  };

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('analytics_events')
      .insert({
        id: evt.id,
        path: evt.path,
        referrer: evt.referrer || 'direct',
        visitor_id: evt.visitorId || 'anon',
        duration_sec: 0,
        user_agent: evt.userAgent || 'unknown',
        created_at: evt.createdAt,
      })
      .select()
      .single();
    return mapEventRow(unwrapSupabaseResult(res, 'trackPageVisit'));
  }

  const events = initEventsStore();
  events.unshift(evt);
  if (events.length > 5000) {
    events.length = 5000;
  }
  saveJsonArray(STORE_KEY, FILENAME, events);
  return evt;
}

export async function recordVisitDwell({ eventId, durationSec }) {
  if (!eventId) return false;
  const clampedSec = Math.max(0, Math.min(1800, Math.round(Number(durationSec) || 0)));

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const findRes = await supabase
      .from('analytics_events')
      .select('id, duration_sec')
      .eq('id', eventId)
      .maybeSingle();
    const target = unwrapSupabaseResult(findRes, 'recordVisitDwellFind');
    if (!target) return false;
    if (clampedSec > (Number(target.duration_sec) || 0)) {
      const updRes = await supabase
        .from('analytics_events')
        .update({ duration_sec: clampedSec })
        .eq('id', eventId);
      unwrapSupabaseResult(updRes, 'recordVisitDwellUpdate');
    }
    return true;
  }

  const events = initEventsStore();
  const target = events.find((e) => e.id === eventId);
  if (!target) return false;

  if (clampedSec > (Number(target.durationSec) || 0)) {
    target.durationSec = clampedSec;
    saveJsonArray(STORE_KEY, FILENAME, events);
  }
  return true;
}

export async function getRecordedEvents() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('analytics_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5000);
    return (unwrapSupabaseResult(res, 'getRecordedEvents') || []).map(mapEventRow);
  }
  return initEventsStore();
}
