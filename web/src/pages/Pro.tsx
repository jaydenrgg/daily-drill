import { useEffect, useState } from 'react';
import { track } from '../lib/analytics';
import { CHECKOUT_URL, FREE_ARCHIVE_DAYS, PRICES, WAITLIST_URL } from '../lib/pro';

const FREE = [
  "Today's drill, every day",
  'Share grid, result image and challenge links',
  'Streaks and basic stats',
  `Replay the last ${FREE_ARCHIVE_DAYS} days`,
];

const PRO = [
  'Every past drill, back to day one',
  'Practice packs by category (soon)',
  'Score history and per-category charts (soon)',
  'Streak freeze for busy days (soon)',
  'Supporter badge on your shared card (soon)',
];

const FAQ = [
  {
    q: 'Will the daily drill stay free?',
    a: 'Yes, forever. The daily drill, sharing and streaks are the heart of the game. Pro is for people who want more practice.',
  },
  {
    q: 'Are there ads?',
    a: 'No. Ads would make the site slower and uglier, and they pay very little. Pro and partnerships keep it running.',
  },
  {
    q: 'Who writes the problems?',
    a: 'Each problem comes from a template written and tested by hand, with fresh numbers every day, so every answer is computed, not guessed.',
  },
  {
    q: 'Can my university club or firm use it?',
    a: 'Yes. Team leaderboards and custom drills for clubs and recruiting events are planned. Get in touch through GitHub.',
  },
];

export function Pro() {
  const [yearly, setYearly] = useState(true);
  useEffect(() => track('pro_view'), []);
  const link = CHECKOUT_URL ?? WAITLIST_URL;
  const perMonth = yearly ? (PRICES.yearly / 12).toFixed(2) : PRICES.monthly.toFixed(2);
  const saving = Math.round((1 - PRICES.yearly / (PRICES.monthly * 12)) * 100);

  return (
    <div className="wrap">
      <p className="kicker">Daily Drill Pro</p>
      <h1 className="display">
        Train like it's <em>the interview</em>.
      </h1>
      <p className="lede">
        The daily drill is free and always will be. Pro is for people preparing for real: the full
        archive now, with practice packs and deeper stats rolling out next.
      </p>

      <div className="toggle" role="group" aria-label="Billing period">
        <button aria-pressed={!yearly} onClick={() => setYearly(false)}>
          Monthly
        </button>
        <button aria-pressed={yearly} onClick={() => setYearly(true)}>
          Yearly · save {saving}%
        </button>
      </div>

      <div className="plans">
        <div className="card plan">
          <h3>Free</h3>
          <div className="price">
            $0 <small>forever</small>
          </div>
          <ul>
            {FREE.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <a className="btn" href="#/">
            Play today's drill
          </a>
        </div>
        <div className="card plan featured">
          <span className="ribbon">Founding price</span>
          <h3>Pro</h3>
          <div className="price">
            ${perMonth} <small>/ month{yearly ? `, billed $${PRICES.yearly} yearly` : ''}</small>
          </div>
          <ul>
            <li>Everything in Free</li>
            {PRO.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {link ? (
            <a
              className="btn btn-signal btn-lg"
              href={link}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('pro_click', { plan: yearly ? 'yearly' : 'monthly' })}
            >
              {CHECKOUT_URL ? 'Go Pro' : 'Join the waitlist'} <span className="arrow">→</span>
            </a>
          ) : (
            <button className="btn btn-signal btn-lg" disabled>
              Launching soon
            </button>
          )}
        </div>
      </div>

      <section className="faq" style={{ maxWidth: 720 }}>
        <h2>Questions</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
