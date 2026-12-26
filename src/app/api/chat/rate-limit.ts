// Best-effort limit kept in memory, so it needs no paid storage. Each server instance
// counts separately, which is enough to stop one visitor from draining the daily quota.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 8;
const DAY_MS = 86_400_000;
const MAX_PER_DAY = 60;
const MAX_TRACKED = 5_000;

const hits = new Map<string, number[]>();

export function isRateLimited(key: string, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < DAY_MS);
  if (recent.length >= MAX_PER_DAY || recent.filter((time) => now - time < WINDOW_MS).length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }

  recent.push(now);
  // Re-insert so the oldest visitors stay first and are dropped first
  hits.delete(key);
  hits.set(key, recent);
  if (hits.size > MAX_TRACKED) {
    hits.delete(hits.keys().next().value!);
  }
  return false;
}
