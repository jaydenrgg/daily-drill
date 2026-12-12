import { describe, expect, it } from 'vitest';
import { decodeChallenge, encodeChallenge, gridLetters, lettersToMarks, shareText } from './share';
import { currentStreak, maxStreak, stats, type Saved } from './storage';

describe('share text', () => {
  it('is spoiler-free: grid, score, time, streak and link only', () => {
    const text = shareText({
      dateKey: '2026-12-12',
      score: 812,
      marks: ['fast', 'fast', 'slow', 'wrong', 'skip'],
      totalMs: 151_000,
      streak: 4,
      url: 'https://example.com/',
    });
    expect(text).toBe(
      'Daily Drill #12 · 812/1000\n🟩🟩🟨🟥⬛ 2:31\n🔥 4-day streak\nhttps://example.com/',
    );
  });
});

describe('challenge links', () => {
  it('round-trips, including names with accents', () => {
    const c = { d: '2026-12-12', s: 740, g: 'ffswx', n: 'Zoë' };
    expect(decodeChallenge(encodeChallenge(c))).toEqual(c);
  });

  it('rejects junk and impossible scores', () => {
    expect(decodeChallenge('not-a-code')).toBeNull();
    expect(decodeChallenge(encodeChallenge({ d: '2026-12-12', s: 5000, g: 'fffff' }))).toBeNull();
  });

  it('turns marks into letters and back', () => {
    expect(lettersToMarks(gridLetters(['fast', 'slow', 'wrong', 'skip']))).toEqual([
      'fast',
      'slow',
      'wrong',
      'skip',
    ]);
  });
});

describe('streaks', () => {
  const day = (score: number, onTime = true) => ({ attempts: [], done: true, score, onTime });
  const saved: Saved = {
    days: {
      '2026-12-08': day(500),
      '2026-12-09': day(600),
      '2026-12-10': day(700),
      '2026-12-11': day(800),
      '2026-12-05': day(900, false),
    },
  };

  it('stays alive if today is not played yet', () => {
    expect(currentStreak(saved, '2026-12-12')).toBe(4);
  });

  it('breaks after a missed day', () => {
    expect(currentStreak(saved, '2026-12-13')).toBe(0);
  });

  it('does not count archive replays', () => {
    expect(maxStreak(saved)).toBe(4);
  });

  it('summarises stats', () => {
    const s = stats(saved, '2026-12-12');
    expect(s.played).toBe(5);
    expect(s.best).toBe(900);
    expect(s.average).toBe(700);
  });
});
