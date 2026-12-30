"use client";

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

function getOrCreateVisitorId() {
  if (typeof window === 'undefined') return null;
  try {
    let vid = window.localStorage.getItem('tml_visitor_id');
    if (!vid) {
      vid = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem('tml_visitor_id', vid);
    }
    return vid;
  } catch {
    return null;
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const currentEventRef = useRef({ id: null, startedAt: 0 });

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return undefined;
    let active = true;

    const sendDwellUpdate = () => {
      const { id, startedAt } = currentEventRef.current;
      if (!id || !startedAt) return;
      const durationSec = Math.max(1, Math.min(1800, Math.round((Date.now() - startedAt) / 1000)));
      const payload = JSON.stringify({ eventType: 'dwell', eventId: id, durationSec });
      currentEventRef.current = { id: null, startedAt: 0 };

      try {
        if (navigator.sendBeacon) {
          const blob = new Blob([payload], { type: 'application/json' });
          navigator.sendBeacon('/api/track', blob);
          return;
        }
      } catch {
        // Fallback to keepalive fetch
      }

      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    };

    async function trackVisit() {
      try {
        const res = await fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: pathname,
            referrer: document.referrer || null,
            visitorId: getOrCreateVisitorId(),
          }),
        });
        const data = await res.json().catch(() => null);
        if (active && data?.eventId) {
          currentEventRef.current = { id: data.eventId, startedAt: Date.now() };
        }
      } catch {
        // Ignore silent tracking errors
      }
    }

    trackVisit();

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        sendDwellUpdate();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      sendDwellUpdate();
    };
  }, [pathname]);

  return null;
}
