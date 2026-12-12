import { daysBetween } from '@shared/dates';
import { drillNumber, LAUNCH_DAY } from '../lib/drill';
import { isPro } from '../lib/pro';
import { shiftKey, type Saved } from '../lib/storage';
import { href } from '../router';
import { isFreeDay } from './Play';

export function Archive({ today, saved }: { today: string; saved: Saved }) {
  const count = daysBetween(LAUNCH_DAY, today) + 1;
  const days = Array.from({ length: count }, (_, i) => shiftKey(today, -i));
  const pro = isPro();
  return (
    <div className="wrap">
      <p className="kicker">Archive</p>
      <h1 className="display">
        Every drill, <em>ever</em>.
      </h1>
      <p className="lede">
        Missed a day? The last few are free to replay.{' '}
        {pro ? 'You have Pro, so everything is open.' : 'Pro opens the whole vault.'}
      </p>
      <div className="calendar">
        {days.map((d) => {
          const rec = saved.days[d];
          const open = pro || isFreeDay(d, today) || Boolean(rec);
          const cls = ['day', d === today ? 'today' : '', open ? '' : 'locked'].join(' ');
          return (
            <a
              key={d}
              className={cls}
              href={d === today ? href({ page: 'home' }) : href({ page: 'play', date: d })}
            >
              <small>
                {new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })}
              </small>
              <span className="n">No. {drillNumber(d)}</span>
              <span className="s">
                {rec?.done
                  ? `${rec.score} pts`
                  : d === today
                    ? 'Today'
                    : open
                      ? 'Play →'
                      : '🔒 Pro'}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
