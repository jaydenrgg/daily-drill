import { useEffect, useMemo } from 'react';
import { Countdown } from '../components/Countdown';
import { DrillView } from '../components/DrillView';
import { track } from '../lib/analytics';
import { buildDrill, CATEGORY_LABEL, drillNumber } from '../lib/drill';
import { MAX_PER_PROBLEM } from '../lib/scoring';
import { decodeChallenge } from '../lib/share';
import { currentStreak, type Saved } from '../lib/storage';
import { href } from '../router';

interface Props {
  today: string;
  saved: Saved;
  update: (fn: (s: Saved) => Saved) => void;
}

const SLOT_NOTES: Record<string, string> = {
  arithmetic: 'Pure speed, no calculator',
  teaser: 'There is a trap. Find it.',
  solving: 'Rates, odds and counting',
  word: 'The kind they ask in interviews',
};

/** Read a friend's challenge from the address bar (?c=...), if there is one. */
function useChallenge() {
  const challenge = useMemo(() => {
    const code = new URLSearchParams(window.location.search).get('c');
    return code ? decodeChallenge(code) : null;
  }, []);
  useEffect(() => {
    if (challenge) track('challenge_open');
  }, [challenge]);
  return challenge;
}

export function Home({ today, saved, update }: Props) {
  const problems = useMemo(() => buildDrill(today), [today]);
  const challenge = useChallenge();
  const streak = currentStreak(saved, today);
  const n = drillNumber(today);

  const intro = (start: () => void) => (
    <div className="wrap">
      {challenge && (
        <div className="challenge">
          <div className="big">{challenge.s}</div>
          <p>
            <b>{challenge.n ?? 'A friend'}</b> scored {challenge.s}/1000 on Drill №
            {drillNumber(challenge.d)}.{' '}
            {challenge.d === today ? (
              'Same five problems. Can you beat it?'
            ) : (
              <>
                That was an older drill.{' '}
                <a href={href({ page: 'play', date: challenge.d })}>Play that one</a>, or take on
                today's.
              </>
            )}
          </p>
        </div>
      )}
      <section className="hero">
        <div>
          <p className="kicker">
            Drill №{n} ·{' '}
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="display">
            Five problems.
            <br />
            <em>One shot</em> each.
            <br />
            Every day.
          </h1>
          <p className="lede">
            A daily workout for the maths that trading desks, banks and tech interviews test: quick
            arithmetic, a brain teaser, a logic problem and a real interview question. Score points
            for being right, and more for being fast.
          </p>
          <div className="cta-row">
            <button className="btn btn-primary btn-lg" onClick={start}>
              Start today's drill <span className="arrow">→</span>
            </button>
            <span className="fine">
              ~4 minutes · no sign-up
              {streak > 0 && ` · 🔥 ${streak}-day streak, keep it alive`}
            </span>
          </div>
        </div>

        <div className="card ticket" aria-label="Today's drill">
          <div className="ticket-head">
            <b>Today's sheet</b>
            <span className="fine">№ {String(n).padStart(3, '0')}</span>
          </div>
          <ol>
            {problems.map((p, i) => (
              <li key={p.id}>
                <span className="slot-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="slot-name">
                  {CATEGORY_LABEL[p.category]}
                  {p.category === 'arithmetic' ? (i === 0 ? ' · warm-up' : ' · harder') : ''}
                  <small>{SLOT_NOTES[p.category]}</small>
                </span>
                <span className="par">par {p.par}s</span>
              </li>
            ))}
          </ol>
          <div className="ticket-foot">
            <span>
              Max <b>{problems.length * MAX_PER_PROBLEM}</b> pts
            </span>
            <span>
              New sheet in <Countdown />
            </span>
          </div>
        </div>
      </section>

      <section className="how" aria-label="How it works">
        <div>
          <div className="num">i.</div>
          <h3>One attempt per problem</h3>
          <p>
            No retries, no calculator. Type your answer and commit. Skip if you're stuck: it scores
            zero, same as wrong.
          </p>
        </div>
        <div>
          <div className="num">ii.</div>
          <h3>Right first, then fast</h3>
          <p>
            Each problem is worth 200: 100 for the right answer, up to 100 more for speed. Beat par
            for the full bonus.
          </p>
        </div>
        <div>
          <div className="num">iii.</div>
          <h3>Share the grid, not the answers</h3>
          <p>
            Everyone gets the same five. Post your coloured grid, send a challenge link, and keep
            your streak going.
          </p>
        </div>
      </section>
    </div>
  );

  return (
    <DrillView
      dateKey={today}
      today={today}
      saved={saved}
      update={update}
      intro={intro}
      challenge={challenge}
    />
  );
}
