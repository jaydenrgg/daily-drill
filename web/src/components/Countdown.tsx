import { useNow } from './useNow';

/** Time until local midnight, when the next drill unlocks. */
export function Countdown() {
  const now = useNow(1000);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = Math.max(0, midnight.getTime() - now);
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <span className="mono" aria-label="Time until the next drill">
      {pad(h)}:{pad(m)}:{pad(s)}
    </span>
  );
}
