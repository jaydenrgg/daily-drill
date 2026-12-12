import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { track } from '../lib/analytics';
import { buildDrill } from '../lib/drill';
import { totalScore } from '../lib/scoring';
import type { Challenge } from '../lib/share';
import { currentStreak, type DayRecord, type Saved } from '../lib/storage';
import { Results } from './Results';
import { Runner } from './Runner';

interface Props {
  dateKey: string;
  today: string;
  saved: Saved;
  update: (fn: (s: Saved) => Saved) => void;
  /** What to show before the drill starts; gets a start() callback. */
  intro: (start: () => void) => ReactNode;
  challenge?: Challenge | null;
}

/** One day's drill: the intro, then the five problems, then the result. */
export function DrillView({ dateKey, today, saved, update, intro, challenge }: Props) {
  const problems = useMemo(() => buildDrill(dateKey), [dateKey]);
  const record = saved.days[dateKey];

  const setRecord = useCallback(
    (next: DayRecord) => {
      // Finishing: work out the score once and store it.
      const done = Boolean(next.done);
      if (done && !record?.done)
        track('drill_finish', { score: totalScore(problems, next.attempts) });
      const final = done
        ? { ...next, done: true, score: totalScore(problems, next.attempts) }
        : next;
      update((s) => ({ ...s, days: { ...s.days, [dateKey]: final } }));
    },
    [dateKey, problems, record?.done, update],
  );

  const start = useCallback(() => {
    track('drill_start', { day: dateKey === today ? 'today' : 'archive' });
    update((s) => ({
      ...s,
      days: { ...s.days, [dateKey]: { attempts: [], onTime: dateKey === today } },
    }));
  }, [dateKey, today, update]);

  // True once the problems have been on screen in this visit.
  const playedHere = useRef(false);
  const allAnswered = Boolean(record && record.attempts.length >= problems.length);

  // The fifth answer is saved before its verdict is shown. If the page was
  // closed right then, finish the drill now instead of leaving it hanging.
  useEffect(() => {
    if (record && allAnswered && !record.done && !playedHere.current)
      setRecord({ ...record, done: true });
  }, [record, allAnswered, setRecord]);

  if (!record) return <>{intro(start)}</>;

  if (record.done || (allAnswered && !playedHere.current)) {
    return (
      <Results
        dateKey={dateKey}
        isToday={dateKey === today}
        problems={problems}
        record={{ ...record, score: totalScore(problems, record.attempts) }}
        streak={currentStreak(saved, today)}
        name={saved.name}
        onName={(name) => update((s) => ({ ...s, name }))}
        challenge={challenge}
      />
    );
  }

  playedHere.current = true;
  return <Runner problems={problems} record={record} onChange={setRecord} />;
}
