import { useEffect, useState } from 'react';

/** The current time, refreshed every `ms` milliseconds (for clocks and countdowns). */
export function useNow(ms = 100): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}
