import { useCallback, useEffect, useState } from 'react';
import { drillNumber, todayKey } from './lib/drill';
import { load, save, type Saved } from './lib/storage';
import { About } from './pages/About';
import { Archive } from './pages/Archive';
import { Home } from './pages/Home';
import { Play } from './pages/Play';
import { Pro } from './pages/Pro';
import { Stats } from './pages/Stats';
import { href, useRoute, type Route } from './router';

/** Today's date key, refreshed when the tab comes back after midnight. */
function useToday(): string {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const check = () => setToday(todayKey());
    document.addEventListener('visibilitychange', check);
    const id = window.setInterval(check, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(id);
    };
  }, []);
  return today;
}

const NAV: { route: Route; label: string; more?: string; className?: string }[] = [
  { route: { page: 'archive' }, label: 'Archive' },
  { route: { page: 'stats' }, label: 'Stats' },
  { route: { page: 'about' }, label: 'How', more: ' it works' },
  { route: { page: 'pro' }, label: 'Pro', className: 'pro' },
];

export function App() {
  const route = useRoute();
  const today = useToday();
  const [saved, setSaved] = useState<Saved>(load);

  // Every change goes through here, so it's saved to the browser straight away.
  const update = useCallback((fn: (s: Saved) => Saved) => {
    setSaved((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });
  }, []);

  let page;
  switch (route.page) {
    case 'play':
      page = (
        <Play key={route.date} date={route.date} today={today} saved={saved} update={update} />
      );
      break;
    case 'archive':
      page = <Archive today={today} saved={saved} />;
      break;
    case 'stats':
      page = <Stats today={today} saved={saved} />;
      break;
    case 'pro':
      page = <Pro />;
      break;
    case 'about':
      page = <About />;
      break;
    default:
      page = <Home key={today} today={today} saved={saved} update={update} />;
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="wrap">
          <a
            className="wordmark"
            href={href({ page: 'home' })}
            aria-label="Daily Drill, today's drill"
          >
            <i aria-hidden="true" />
            <b>DAILY DRILL</b>
            <span className="issue">No. {String(drillNumber(today)).padStart(3, '0')}</span>
          </a>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <a
                key={n.label}
                href={href(n.route)}
                className={n.className}
                aria-current={route.page === n.route.page ? 'page' : undefined}
              >
                {n.label}
                {n.more && <span className="nav-more">{n.more}</span>}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>{page}</main>
      <footer>
        <div className="wrap">
          <span>
            Daily Drill · built by Jayden with AI assistance ·{' '}
            <a href="https://github.com/jaydenrgg/daily-drill" target="_blank" rel="noreferrer">
              open source
            </a>
          </span>
          <span className="mono">New drill every midnight</span>
        </div>
      </footer>
    </div>
  );
}
