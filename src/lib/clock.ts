let cachedClockOffsetMs = 0;
let isTimeVerified = false;

/**
 * Verifies local device clock against HTTP server Date header when online.
 * Falls back cleanly to local device clock if offline or header unavailable.
 */
export async function syncClockOffset(): Promise<{ verified: boolean; offsetMs: number }> {
  // The packaged iOS app uses a local scheme, not a remote server clock.
  if (!navigator.onLine || !/^https?:$/.test(window.location.protocol)) {
    return { verified: false, offsetMs: 0 };
  }
  try {
    const t0 = Date.now();
    const res = await fetch(window.location.origin + '/?t=' + t0, {
      method: 'HEAD',
      cache: 'no-store',
    });
    const t1 = Date.now();
    const dateHeader = res.headers.get('Date');
    if (dateHeader) {
      const serverTime = Date.parse(dateHeader);
      if (!Number.isNaN(serverTime)) {
        const midpoint = (t0 + t1) / 2;
        const delta = serverTime - midpoint;
        // Only apply meaningful offsets; HTTP Date has 1-second resolution
        cachedClockOffsetMs = Math.abs(delta) > 1500 ? delta : 0;
        isTimeVerified = true;
        return { verified: true, offsetMs: cachedClockOffsetMs };
      }
    }
  } catch {
    // Offline or blocked; silently fall back to device clock
  }
  return { verified: isTimeVerified, offsetMs: cachedClockOffsetMs };
}

export function getVerifiedNow(): number {
  return Date.now() + cachedClockOffsetMs;
}

export function getClockVerifiedState(): boolean {
  return isTimeVerified;
}

/**
 * Dynamically determines the upcoming New Year target (Jan 1, 00:00:00 local time).
 * On Dec 7, 2026 -> returns Jan 1, 2027 00:00:00.
 * Automatically scales to 2028, 2029, etc. in future years.
 */
export function getNextNewYearTarget(nowMs: number = getVerifiedNow()): {
  targetYear: number;
  targetTimestamp: number;
} {
  const now = new Date(nowMs);
  const targetYear = now.getFullYear() + 1;
  const targetDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
  return {
    targetYear,
    targetTimestamp: targetDate.getTime(),
  };
}

export interface CountdownBreakdown {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isMidnightReached: boolean;
}

export function computeCountdown(targetTimestamp: number, nowMs: number = getVerifiedNow()): CountdownBreakdown {
  const diff = targetTimestamp - nowMs;
  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isMidnightReached: true,
    };
  }

  const totalSeconds = Math.ceil(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isMidnightReached: false,
  };
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
