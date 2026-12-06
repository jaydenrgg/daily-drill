/** Date helpers that work on local calendar days ("YYYY-MM-DD" keys). */

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function keyToUtcMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Invalid date key: ${key}`);
  return Date.UTC(y, m - 1, d);
}

/** Whole calendar days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: string, to: string): number {
  return Math.round((keyToUtcMs(to) - keyToUtcMs(from)) / 86_400_000);
}

/** Days since 1970-01-01 for a key; handy for rotating content by day. */
export function dayIndex(key: string): number {
  return Math.round(keyToUtcMs(key) / 86_400_000);
}
