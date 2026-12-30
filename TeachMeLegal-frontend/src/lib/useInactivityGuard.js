"use client";
import { useEffect, useRef } from 'react';

export const DEFAULT_INACTIVITY_LIMIT_MS = 30 * 60 * 1000; // 30 minutes
export const DEFAULT_REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const CHECK_INTERVAL_MS = 15 * 1000;
const ACTIVITY_THROTTLE_MS = 2000;
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click', 'mousemove'];

function readStoredActivity(storageKey, sessionKey) {
  if (typeof window === 'undefined' || !storageKey) return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number') return null;
    if (sessionKey && parsed.sid && parsed.sid !== String(sessionKey)) {
      return null;
    }
    return parsed.ts;
  } catch {
    return null;
  }
}

function writeStoredActivity(storageKey, sessionKey, ts) {
  if (typeof window === 'undefined' || !storageKey) return;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ sid: String(sessionKey || ''), ts })
    );
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

/**
 * Tracks real user interaction across tabs, rotates short-lived access tokens while active,
 * and invokes `onTimeout` after `inactivityLimitMs` of inactivity (default: 30 minutes).
 */
export function useInactivityGuard({
  enabled = false,
  storageKey = 'tml_last_activity',
  sessionKey = '',
  serverLastActivityAt = null,
  inactivityLimitMs = DEFAULT_INACTIVITY_LIMIT_MS,
  refreshIntervalMs = DEFAULT_REFRESH_INTERVAL_MS,
  onRefresh,
  onTimeout,
}) {
  const onRefreshRef = useRef(onRefresh);
  const onTimeoutRef = useRef(onTimeout);
  onRefreshRef.current = onRefresh;
  onTimeoutRef.current = onTimeout;

  const lastActivityRef = useRef(Date.now());
  const lastRefreshRef = useRef(Date.now());
  const lastWriteRef = useRef(0);
  const refreshingRef = useRef(false);
  const timedOutRef = useRef(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return undefined;
    }

    const now = Date.now();
    const serverTs = Number(serverLastActivityAt || 0);
    const storedTs = readStoredActivity(storageKey, sessionKey);
    const initialTs = Math.max(serverTs || 0, storedTs || 0) || now;

    lastActivityRef.current = initialTs;
    lastRefreshRef.current = now;
    lastWriteRef.current = 0;
    refreshingRef.current = false;
    timedOutRef.current = false;

    if (!storedTs || initialTs > storedTs) {
      writeStoredActivity(storageKey, sessionKey, initialTs);
    }

    const triggerTimeout = () => {
      if (timedOutRef.current) return;
      timedOutRef.current = true;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      onTimeoutRef.current?.();
    };

    const runRefreshIfNeeded = async (currentTs) => {
      if (timedOutRef.current || refreshingRef.current || !onRefreshRef.current) return;
      const hadActivitySinceRefresh = lastActivityRef.current > lastRefreshRef.current;
      const refreshElapsed = currentTs - lastRefreshRef.current >= refreshIntervalMs;
      if (!hadActivitySinceRefresh || !refreshElapsed) return;

      refreshingRef.current = true;
      try {
        const result = await onRefreshRef.current();
        if (result === false) {
          triggerTimeout();
          return;
        }
        lastRefreshRef.current = Date.now();
      } catch {
        // Transient network issue; next tick retries unless idle expires
      } finally {
        refreshingRef.current = false;
      }
    };

    const checkIdleAndRefresh = () => {
      if (timedOutRef.current) return;
      const currentTs = Date.now();
      const syncedTs = readStoredActivity(storageKey, sessionKey);
      if (syncedTs && syncedTs > lastActivityRef.current) {
        lastActivityRef.current = syncedTs;
      }

      if (currentTs - lastActivityRef.current >= inactivityLimitMs) {
        triggerTimeout();
        return;
      }

      runRefreshIfNeeded(currentTs);
    };

    const recordActivity = () => {
      if (timedOutRef.current) return;
      const currentTs = Date.now();
      if (currentTs - lastActivityRef.current >= inactivityLimitMs) {
        triggerTimeout();
        return;
      }
      if (currentTs - lastWriteRef.current < ACTIVITY_THROTTLE_MS) {
        return;
      }
      lastActivityRef.current = currentTs;
      lastWriteRef.current = currentTs;
      writeStoredActivity(storageKey, sessionKey, currentTs);
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      checkIdleAndRefresh();
    };

    const handleStorageSync = (event) => {
      if (event.key !== storageKey || !event.newValue) return;
      const syncedTs = readStoredActivity(storageKey, sessionKey);
      if (syncedTs && syncedTs > lastActivityRef.current) {
        lastActivityRef.current = syncedTs;
      }
    };

    ACTIVITY_EVENTS.forEach((evt) => {
      window.addEventListener(evt, recordActivity, { passive: true });
    });
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('storage', handleStorageSync);

    const intervalId = window.setInterval(checkIdleAndRefresh, CHECK_INTERVAL_MS);

    // Check immediately in case reopened after 30+ minutes of inactivity
    if (now - initialTs >= inactivityLimitMs) {
      triggerTimeout();
    }

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => {
        window.removeEventListener(evt, recordActivity);
      });
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorageSync);
      window.clearInterval(intervalId);
    };
  }, [enabled, storageKey, sessionKey, serverLastActivityAt, inactivityLimitMs, refreshIntervalMs]);
}
