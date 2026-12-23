import { loadJsonArray, saveJsonArray } from './persistentJson';

const STORE_KEY = '__analyticsEventsStore';
const FILENAME = 'analytics.json';

const INITIAL_EVENTS = [
  { id: 'evt-1', path: '/', referrer: 'https://www.google.com', createdAt: '2026-11-18T09:00:00.000Z' },
  { id: 'evt-2', path: '/blog', referrer: 'https://www.google.com', createdAt: '2026-11-18T09:15:00.000Z' },
  { id: 'evt-3', path: '/blog/state-bank-of-india-act-1955', referrer: 'https://law.du.ac.in', createdAt: '2026-11-19T11:30:00.000Z' },
  { id: 'evt-4', path: '/courses', referrer: 'https://youtube.com', createdAt: '2026-11-20T14:20:00.000Z' },
  { id: 'evt-5', path: '/books', referrer: 'https://www.google.com', createdAt: '2026-11-20T16:10:00.000Z' }
];

function initEventsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, INITIAL_EVENTS);
}

export function trackPageVisit({ path = '/', referrer = null, userAgent = null }) {
  const events = initEventsStore();
  const evt = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    path,
    referrer,
    userAgent,
    createdAt: new Date().toISOString()
  };
  events.unshift(evt);
  // Cap retained raw events to keep JSON lean
  if (events.length > 2000) {
    events.length = 2000;
  }
  saveJsonArray(STORE_KEY, FILENAME, events);
  return evt;
}

export function getRecordedEvents() {
  return initEventsStore();
}
