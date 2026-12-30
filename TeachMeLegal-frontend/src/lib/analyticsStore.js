import { loadJsonArray, saveJsonArray } from './persistentJson';

const STORE_KEY = '__analyticsEventsStore';
const FILENAME = 'analytics.json';

function initEventsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

export function trackPageVisit({ path = '/', referrer = null, visitorId = null, userAgent = null }) {
  const events = initEventsStore();
  const evt = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    path: String(path || '/').slice(0, 200),
    referrer: referrer ? String(referrer).slice(0, 300) : null,
    visitorId: visitorId ? String(visitorId).slice(0, 64) : null,
    durationSec: 0,
    userAgent: userAgent ? String(userAgent).slice(0, 180) : null,
    createdAt: new Date().toISOString()
  };
  events.unshift(evt);
  if (events.length > 5000) {
    events.length = 5000;
  }
  saveJsonArray(STORE_KEY, FILENAME, events);
  return evt;
}

export function recordVisitDwell({ eventId, durationSec }) {
  if (!eventId) return false;
  const events = initEventsStore();
  const target = events.find((e) => e.id === eventId);
  if (!target) return false;

  const clampedSec = Math.max(0, Math.min(1800, Math.round(Number(durationSec) || 0)));
  if (clampedSec > (Number(target.durationSec) || 0)) {
    target.durationSec = clampedSec;
    saveJsonArray(STORE_KEY, FILENAME, events);
  }
  return true;
}

export function getRecordedEvents() {
  return initEventsStore();
}
