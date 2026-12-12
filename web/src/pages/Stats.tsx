import { stats, type Saved } from '../lib/storage';
import { href } from '../router';

export function Stats({ today, saved }: { today: string; saved: Saved }) {
  const s = stats(saved, today);
  const most = Math.max(1, ...s.distribution.map((d) => d.count));
  return (
    <div className="wrap narrow">
      <p className="kicker">Your stats</p>
      <h1 className="display">
        The <em>long</em> game.
      </h1>
      <p className="lede">
        Saved in this browser only. Accounts that sync across devices are on the way.
      </p>
      <div className="meta-row">
        <div>
          <b>{s.played}</b>
          <span>Played</span>
        </div>
        <div>
          <b>{s.average}</b>
          <span>Average</span>
        </div>
        <div>
          <b>{s.streak}</b>
          <span>Streak</span>
        </div>
        <div>
          <b>{s.maxStreak}</b>
          <span>Best streak</span>
        </div>
      </div>
      <div className="card">
        <h3>Rank distribution</h3>
        <p className="muted" style={{ margin: 0 }}>
          Best score: <b className="mono">{s.best}</b>
        </p>
        <div className="bars">
          {s.distribution.map((d, i) => (
            <div className="bar" key={d.title}>
              <span>{d.title}</span>
              <div
                className={i === 0 ? 'top' : ''}
                style={{ width: `${Math.max(6, (d.count / most) * 100)}%` }}
              >
                {d.count}
              </div>
            </div>
          ))}
        </div>
      </div>
      {s.played === 0 && (
        <p style={{ marginTop: 24 }}>
          <a className="btn btn-primary" href={href({ page: 'home' })}>
            Play your first drill <span className="arrow">→</span>
          </a>
        </p>
      )}
    </div>
  );
}
