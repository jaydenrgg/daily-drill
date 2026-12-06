import { useEffect, useState } from 'react';

/** Milliseconds since `startedAt`, re-rendering every `tickMs` while `running`. */
export function useElapsed(startedAt: number, running: boolean, tickMs = 100): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [running, tickMs]);

  return Math.max(0, now - startedAt);
}
