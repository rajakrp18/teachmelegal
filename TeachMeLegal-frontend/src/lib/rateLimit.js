const STORE_KEY = '__tmlRateLimitBuckets';

function getBuckets() {
  if (!globalThis[STORE_KEY]) {
    globalThis[STORE_KEY] = new Map();
  }
  return globalThis[STORE_KEY];
}

export function getClientIp(request) {
  const xff = request?.headers?.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const realIp = request?.headers?.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

function pruneBucket(bucket, now, windowMs) {
  const cutoff = now - windowMs;
  while (bucket.length > 0 && bucket[0] <= cutoff) {
    bucket.shift();
  }
}

/**
 * Sliding-window limiter: returns `{ allowed, retryAfterSeconds }`.
 */
export function checkRateLimit(key, maxAttempts = 10, windowMs = 15 * 60 * 1000) {
  const buckets = getBuckets();
  const now = Date.now();
  const bucket = buckets.get(key) || [];
  pruneBucket(bucket, now, windowMs);

  if (bucket.length >= maxAttempts) {
    const oldest = bucket[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordRateLimitHit(key, windowMs = 15 * 60 * 1000) {
  const buckets = getBuckets();
  const now = Date.now();

  // Keep map bounded on long-lived containers
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      pruneBucket(list, now, windowMs);
      if (list.length === 0) buckets.delete(k);
    }
  }

  const bucket = buckets.get(key) || [];
  pruneBucket(bucket, now, windowMs);
  bucket.push(now);
  buckets.set(key, bucket);
}

export function clearRateLimit(key) {
  getBuckets().delete(key);
}
