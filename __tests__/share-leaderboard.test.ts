import { rankEntries } from '@/lib/leaderboard';
import { drillNumber, formatChallengeText, formatShareText, LAUNCH_DAY } from '@/lib/share';
import { appendLog, MAX_LOG, statsByTrack, weakestTrack, type AttemptLog } from '@/lib/stats';

jest.mock('@/lib/supabase', () => ({ supabase: null, accountsEnabled: false }));

describe('share text', () => {
  it('numbers drills from launch day', () => {
    expect(drillNumber(LAUNCH_DAY)).toBe(1);
    expect(drillNumber('2026-12-31')).toBe(31);
  });

  it('is a spoiler-free grid with time and streak', () => {
    const text = formatShareText({
      dateKey: '2026-12-06',
      level: 'advanced',
      marks: [true, true, false, true, true],
      totalMs: 102_000,
      streak: 7,
    });
    expect(text).toContain('Daily Drill #6 · Advanced');
    expect(text).toContain('🟩🟩🟥🟩🟩 4/5 in 1:42');
    expect(text).toContain('🔥 7-day streak');
  });

  it('leaves out a 1-day streak', () => {
    const text = formatShareText({
      dateKey: '2026-12-06',
      level: 'beginner',
      marks: [true],
      totalMs: 5000,
      streak: 1,
    });
    expect(text).not.toContain('streak');
  });

  it('builds a challenge message with the link', () => {
    const text = formatChallengeText({ name: 'Jay', score: 23, url: 'dailydrill://challenge?x' });
    expect(text).toContain('Jay got 23');
    expect(text.endsWith('dailydrill://challenge?x')).toBe(true);
  });
});

describe('rankEntries', () => {
  const e = (userId: string, correct: number, totalMs: number) => ({
    userId,
    displayName: userId,
    correct,
    totalMs,
  });

  it('sorts by correct then time and shares ranks on ties', () => {
    const ranked = rankEntries([
      e('slow', 5, 90_000),
      e('c', 4, 30_000),
      e('fast', 5, 60_000),
      e('d', 4, 30_000),
      e('e', 3, 10_000),
    ]);
    expect(ranked.map((r) => [r.userId, r.rank])).toEqual([
      ['fast', 1],
      ['slow', 2],
      ['c', 3],
      ['d', 3],
      ['e', 5],
    ]);
  });
});

describe('topic stats', () => {
  const log = (track: AttemptLog['track'], correct: boolean, ms = 1000): AttemptLog => ({
    date: '2026-12-06',
    track,
    difficulty: 1,
    correct,
    ms,
  });

  it('groups accuracy and time by track', () => {
    const stats = statsByTrack([
      log('quant', true, 2000),
      log('quant', false, 4000),
      log('swe', true),
    ]);
    expect(stats[0]).toEqual({
      track: 'quant',
      attempted: 2,
      correct: 1,
      accuracy: 0.5,
      averageMs: 3000,
    });
  });

  it('finds the weakest topic with enough attempts', () => {
    const entries = [
      ...Array.from({ length: 5 }, () => log('quant', true)),
      ...Array.from({ length: 5 }, (_, i) => log('finance', i < 2)),
      log('swe', false),
    ];
    expect(weakestTrack(statsByTrack(entries))?.track).toBe('finance');
    expect(weakestTrack(statsByTrack(entries.slice(0, 5)))).toBeNull();
  });

  it('caps the log', () => {
    let l: AttemptLog[] = [];
    for (let i = 0; i < MAX_LOG + 10; i++) l = appendLog(l, log('swe', true, i));
    expect(l).toHaveLength(MAX_LOG);
    expect(l[0]!.ms).toBe(10);
  });
});
