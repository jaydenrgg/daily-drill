import { useEffect, useState } from 'react';
import { track } from '../lib/analytics';
import { CATEGORY_LABEL, drillNumber, type Problem } from '../lib/drill';
import { isPro } from '../lib/pro';
import { problemScore, rankFor, type Mark } from '../lib/scoring';
import {
  challengeUrl,
  formatTime,
  gridLetters,
  marksFor,
  shareText,
  siteUrl,
  type Challenge,
} from '../lib/share';
import { renderResultCard } from '../lib/shareImage';
import type { DayRecord } from '../lib/storage';
import { href } from '../router';
import { Countdown } from './Countdown';
import { formatAnswer } from './Runner';
import { Toast, useToast } from './Toast';

interface Props {
  dateKey: string;
  isToday: boolean;
  problems: Problem[];
  record: DayRecord;
  streak: number;
  name?: string;
  onName: (name: string) => void;
  challenge?: Challenge | null;
}

const MARK_LABEL: Record<Mark, string> = {
  fast: 'Correct, within 2× par',
  slow: 'Correct, but slow',
  wrong: 'Wrong',
  skip: 'Skipped',
};

/** Counts up from 0 to the score, for a little drama. */
function useCountUp(target: number, ms = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      setValue(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return value;
}

/** Use the phone's share sheet when there is one, otherwise copy to the clipboard. */
async function shareOrCopy(text: string, notify: (m: string) => void, url?: string) {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.share) {
    try {
      await navigator.share(url ? { text, url } : { text });
      return;
    } catch {
      // The person closed the share sheet; fall through to copying.
    }
  }
  try {
    await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
    notify('Copied. Paste it in your group chat.');
  } catch {
    notify('Could not copy. Select the text and copy it yourself.');
  }
}

export function Results({
  dateKey,
  isToday,
  problems,
  record,
  streak,
  name,
  onName,
  challenge,
}: Props) {
  const score = record.score ?? 0;
  const shown = useCountUp(score);
  const rank = rankFor(score);
  const marks = marksFor(problems, record.attempts);
  const totalMs = record.attempts.reduce((s, a) => s + a.ms, 0);
  const correct = record.attempts.filter((a) => a.correct).length;
  const [toast, notify] = useToast();
  const [askName, setAskName] = useState(false);
  const [draftName, setDraftName] = useState(name ?? '');

  const sharedStreak = isToday ? streak : 0;
  const text = shareText({ dateKey, score, marks, totalMs, streak: sharedStreak, url: siteUrl() });

  async function shareImage() {
    track('share_image');
    const blob = await renderResultCard({
      dateKey,
      score,
      marks,
      totalMs,
      streak: sharedStreak,
      url: siteUrl(),
    });
    const file = new File([blob], `daily-drill-${drillNumber(dateKey)}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          text: `Daily Drill #${drillNumber(dateKey)}: ${score}/1000`,
        });
        return;
      } catch {
        // Closed the share sheet: download instead.
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    notify('Image saved. Post it anywhere.');
  }

  function sendChallenge(e?: React.FormEvent) {
    e?.preventDefault();
    const clean = draftName.trim().slice(0, 20);
    if (clean) onName(clean);
    const url = challengeUrl({
      d: dateKey,
      s: score,
      g: gridLetters(marks),
      n: clean || undefined,
    });
    track('challenge_create');
    setAskName(false);
    void shareOrCopy(
      `I scored ${score}/1000 on Daily Drill #${drillNumber(dateKey)}. Same 5 problems, beat me:`,
      notify,
      url,
    );
  }

  const rival = challenge && challenge.d === dateKey ? challenge : null;

  return (
    <div className="wrap narrow">
      {rival && (
        <div className="challenge">
          <div className="big">{score > rival.s ? 'W' : score === rival.s ? '=' : 'L'}</div>
          <p>
            {score > rival.s
              ? `You beat ${rival.n ?? 'your friend'} by ${score - rival.s} points.`
              : score === rival.s
                ? `Dead heat with ${rival.n ?? 'your friend'}.`
                : `${rival.n ?? 'Your friend'} wins by ${rival.s - score}. Rematch tomorrow?`}
            <br />
            <b>
              You {score} · {rival.n ?? 'Them'} {rival.s}
            </b>
          </p>
        </div>
      )}

      <section className="card report" aria-label="Your result">
        <p className="kicker">
          Drill №{drillNumber(dateKey)} · {new Date(`${dateKey}T12:00:00`).toDateString()}
        </p>
        <div className="score" aria-label={`${score} points out of 1000`}>
          {shown}
          <small> /1000</small>
        </div>
        <div className="rank">{rank.title}</div>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          {rank.blurb}
        </p>

        <div className="tiles" aria-label={marks.map((m) => MARK_LABEL[m]).join(', ')}>
          {marks.map((m, i) => (
            <div key={i} className={`tile ${m}`} style={{ animationDelay: `${0.15 * i}s` }}>
              {String(i + 1).padStart(2, '0')}
            </div>
          ))}
        </div>
        <div className="legend">
          {(['fast', 'slow', 'wrong', 'skip'] as Mark[]).map((m) => (
            <span key={m}>
              <i className={`dot ${m}`} />
              {MARK_LABEL[m]}
            </span>
          ))}
        </div>

        <div className="share-row">
          <button
            className="btn btn-primary"
            onClick={() => {
              track('share_text');
              void shareOrCopy(text, notify);
            }}
          >
            Share result
          </button>
          <button className="btn" onClick={() => void shareImage()}>
            Share image
          </button>
          <button
            className="btn btn-signal"
            onClick={() => (name ? sendChallenge() : setAskName(true))}
          >
            Challenge a friend <span className="arrow">→</span>
          </button>
        </div>
        {askName && (
          <form className="name-form" onSubmit={sendChallenge}>
            <input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Your first name (optional)"
              maxLength={20}
              aria-label="Your first name"
            />
            <button className="btn btn-primary" type="submit">
              Create link
            </button>
          </form>
        )}
      </section>

      <div className="meta-row">
        <div>
          <b>
            {correct}/{problems.length}
          </b>
          <span>Correct</span>
        </div>
        <div>
          <b>{formatTime(totalMs)}</b>
          <span>Time</span>
        </div>
        <div>
          <b>{isToday ? streak : '—'}</b>
          <span>Streak</span>
        </div>
        <div>
          <b>{Math.round((score / 1000) * 100)}%</b>
          <span>Of max</span>
        </div>
      </div>

      <h2>The breakdown</h2>
      <div className="breakdown">
        {problems.map((p, i) => {
          const a = record.attempts[i]!;
          return (
            <details key={p.id}>
              <summary>
                <span className={`dot ${marks[i]}`} />
                <span>
                  <span className="kicker" style={{ margin: 0, fontSize: 11 }}>
                    {String(i + 1).padStart(2, '0')} · {CATEGORY_LABEL[p.category]}
                  </span>
                </span>
                <span className="t">{(a.ms / 1000).toFixed(1)}s</span>
                <span className="pts">+{problemScore(p, a)}</span>
              </summary>
              <div className="body">
                <p>{p.prompt}</p>
                <p>
                  Answer <b className="mono">{formatAnswer(p)}</b>
                  {a.given && !a.correct && (
                    <span className="muted">
                      {' '}
                      · you said <s className="mono">{a.given}</s>
                    </span>
                  )}
                </p>
                <p className="explain" style={{ margin: 0 }}>
                  {p.explanation}
                </p>
              </div>
            </details>
          );
        })}
      </div>

      {isToday && (
        <div className="next">
          <span className="kicker">Next drill in</span>
          <b>
            <Countdown />
          </b>
        </div>
      )}

      {!isPro() && (
        <div className="card upsell">
          <p>
            <b>Hungry for more?</b> Pro unlocks every past drill, plus practice packs and deeper
            stats as they launch.
          </p>
          <a className="btn" href={href({ page: 'pro' })}>
            See Pro <span className="arrow">→</span>
          </a>
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}
