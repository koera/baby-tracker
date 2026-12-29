const MIN = 60_000;

/** 35m, 1h 20m, 2h, 1d 3h. Anything under a minute is "<1m". */
export function formatDuration(ms: number): string {
  const m = Math.floor(Math.max(0, ms) / MIN);
  if (m < 1) return '<1m';
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  if (d >= 1) return h ? `${d}d ${h}h` : `${d}d`;
  if (h >= 1) return mm ? `${h}h ${mm}m` : `${h}h`;
  return `${mm}m`;
}

/** 24-hour clock time in the device's time zone, e.g. 07:05. */
export function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
