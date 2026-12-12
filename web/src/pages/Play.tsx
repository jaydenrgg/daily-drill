import { DrillView } from '../components/DrillView';
import { drillNumber, LAUNCH_DAY } from '../lib/drill';
import { FREE_ARCHIVE_DAYS, isPro } from '../lib/pro';
import { daysBetween } from '@shared/dates';
import type { Saved } from '../lib/storage';
import { href } from '../router';

interface Props {
  date: string;
  today: string;
  saved: Saved;
  update: (fn: (s: Saved) => Saved) => void;
}

/** Whether a past drill can be opened without Pro. */
export function isFreeDay(date: string, today: string): boolean {
  const age = daysBetween(date, today);
  return age >= 0 && age <= FREE_ARCHIVE_DAYS;
}

/** A drill from the archive. */
export function Play({ date, today, saved, update }: Props) {
  const age = daysBetween(date, today);
  if (age < 0 || date < LAUNCH_DAY) {
    return (
      <div className="wrap narrow">
        <h1 className="display">No peeking.</h1>
        <p className="lede">That drill doesn't exist yet. Come back on the day.</p>
        <a className="btn btn-primary" href={href({ page: 'home' })}>
          Today's drill
        </a>
      </div>
    );
  }
  const unlocked = isFreeDay(date, today) || isPro() || saved.days[date];
  if (!unlocked) {
    return (
      <div className="wrap narrow">
        <p className="kicker">Drill No. {drillNumber(date)} · archive</p>
        <h1 className="display">
          This one's in the <em>vault</em>.
        </h1>
        <p className="lede">
          Free players can replay the last {FREE_ARCHIVE_DAYS} days. Pro opens every drill since day
          one.
        </p>
        <div className="cta-row">
          <a className="btn btn-signal btn-lg" href={href({ page: 'pro' })}>
            Unlock with Pro <span className="arrow">→</span>
          </a>
          <a className="btn btn-ghost" href={href({ page: 'archive' })}>
            Back to archive
          </a>
        </div>
      </div>
    );
  }
  return (
    <DrillView
      dateKey={date}
      today={today}
      saved={saved}
      update={update}
      intro={(start) => (
        <div className="wrap narrow">
          <p className="kicker">
            Drill No. {drillNumber(date)} · {new Date(`${date}T12:00:00`).toDateString()}
          </p>
          <h1 className="display">
            Replay a <em>past</em> drill.
          </h1>
          <p className="lede">
            Same rules, same scoring. Archive drills don't count towards your streak, but they do
            count in your stats.
          </p>
          <button className="btn btn-primary btn-lg" onClick={start}>
            Start <span className="arrow">→</span>
          </button>
        </div>
      )}
    />
  );
}
