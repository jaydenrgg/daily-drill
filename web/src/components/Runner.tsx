import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isCorrect, parseAnswer } from '@shared/answers';
import { CATEGORY_LABEL, type Problem } from '../lib/drill';
import { markFor, problemScore, SLOW_FACTOR, speedBonus, type Attempt } from '../lib/scoring';
import type { DayRecord } from '../lib/storage';
import { useNow } from './useNow';

interface Props {
  problems: Problem[];
  record: DayRecord;
  /** Save a change to today's record. */
  onChange: (next: DayRecord) => void;
}

/** Check an answer with the same rules as the mobile app. */
function check(given: string, p: Problem): boolean {
  return isCorrect(given, { ...p, track: 'arithmetic', difficulty: 1 });
}

export function formatAnswer(p: Problem): string {
  if (p.answerText) return p.answerText;
  const n = Number.isInteger(p.answer)
    ? p.answer.toLocaleString('en-US')
    : String(Number(p.answer.toFixed(4)));
  if (p.unit === '$') return p.answer < 0 ? `−$${n.slice(1)}` : `$${n}`;
  if (p.unit === '%' || p.unit === '°') return `${n}${p.unit}`;
  return p.unit ? `${n} ${p.unit}` : n;
}

export function Runner({ problems, record, onChange }: Props) {
  const now = useNow(100);
  const [input, setInput] = useState('');
  const [hint, setHint] = useState('');
  /** Index of a problem that was just answered and is showing its verdict. */
  const [revealed, setRevealed] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const index = revealed ?? record.attempts.length;
  const problem = problems[index]!;
  const attempt: Attempt | undefined = revealed !== null ? record.attempts[revealed] : undefined;

  // Start the clock for a problem the first time it appears (and after a refresh).
  useEffect(() => {
    if (revealed === null && record.shownAt === undefined)
      onChange({ ...record, shownAt: Date.now() });
  }, [revealed, record, onChange]);

  useEffect(() => {
    if (revealed === null) inputRef.current?.focus();
    else nextRef.current?.focus();
  }, [revealed, index]);

  const elapsed =
    revealed === null && record.shownAt ? Math.max(0, now - record.shownAt) : (attempt?.ms ?? 0);
  const bonus = speedBonus(elapsed, problem.par);

  function answer(given: string) {
    if (given !== '' && parseAnswer(given) === null) {
      setHint('Type a number, e.g. 42, 3.5, 1/4 or 25%.');
      return;
    }
    const ms = record.shownAt ? Date.now() - record.shownAt : 0;
    const next: Attempt = { given, correct: given !== '' && check(given, problem), ms };
    setRevealed(record.attempts.length);
    setHint('');
    setInput('');
    onChange({ ...record, attempts: [...record.attempts, next], shownAt: undefined });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (input.trim() === '') {
      setHint('Type an answer, or skip this one.');
      return;
    }
    answer(input.trim());
  }

  function goNext() {
    setRevealed(null);
    if (record.attempts.length >= problems.length) {
      onChange({ ...record, done: true });
    }
  }

  const mark = attempt ? markFor(problem, attempt) : null;
  const isSum = problem.category === 'arithmetic';
  const marksSoFar = record.attempts.map((a, i) => markFor(problems[i]!, a));

  return (
    <div className="wrap narrow">
      <div className="progress" aria-label={`Problem ${index + 1} of ${problems.length}`}>
        {problems.map((p, i) => (
          <span key={p.id} className={marksSoFar[i] ?? (i === index ? 'now' : '')} />
        ))}
      </div>

      <div className="play-head">
        <div>
          <p className="kicker" style={{ margin: 0 }}>
            {String(index + 1).padStart(2, '0')} / {CATEGORY_LABEL[problem.category]}
          </p>
        </div>
        <div className={`clock${elapsed / 1000 > problem.par ? ' over' : ''}`} aria-hidden>
          {(elapsed / 1000).toFixed(1)}s
        </div>
      </div>
      <div className="bonus-label">
        <span>Speed bonus +{bonus}</span>
        <span>
          par {problem.par}s · zero at {problem.par * SLOW_FACTOR}s
        </span>
      </div>
      <div className="bonus" aria-hidden>
        <i style={{ width: `${bonus}%` }} />
      </div>

      <h1 className={`prompt${isSum ? ' sum' : ''}`}>{problem.prompt}</h1>

      {attempt && mark ? (
        <div aria-live="polite">
          <div className="verdict">
            <span
              className={`stamp ${attempt.correct ? 'good' : mark === 'skip' ? 'skip' : 'bad'}`}
            >
              {attempt.correct
                ? `+${problemScore(problem, attempt)}`
                : mark === 'skip'
                  ? 'Skipped'
                  : 'Missed'}
            </span>
            <div>
              {!attempt.correct && attempt.given && (
                <div className="muted">
                  You said <s className="mono">{attempt.given}</s>
                </div>
              )}
              <div>
                Answer: <b className="mono">{formatAnswer(problem)}</b>
                <span className="muted mono"> · {(attempt.ms / 1000).toFixed(1)}s</span>
              </div>
            </div>
          </div>
          <p className="explain">{problem.explanation}</p>
          <button ref={nextRef} className="btn btn-primary btn-lg" onClick={goNext}>
            {index + 1 < problems.length ? 'Next problem' : 'See my score'}{' '}
            <span className="arrow">→</span>
          </button>
        </div>
      ) : (
        <form onSubmit={submit} autoComplete="off">
          <label className="answer">
            <span className="sr-only">Your answer</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setHint('');
              }}
              inputMode="decimal"
              placeholder="?"
              enterKeyHint="go"
              aria-describedby="hint"
            />
            {problem.unit && <span className="unit">{problem.unit}</span>}
          </label>
          <p className="hint" id="hint" role="alert">
            {hint}
          </p>
          <div className="actions">
            <button type="submit" className="btn btn-signal btn-lg">
              Submit <span className="arrow">↵</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => answer('')}>
              Skip
            </button>
            <span className="fine kbd-tip" style={{ marginLeft: 'auto' }}>
              One shot each · <kbd>Enter</kbd> to submit
            </span>
          </div>
        </form>
      )}
    </div>
  );
}
