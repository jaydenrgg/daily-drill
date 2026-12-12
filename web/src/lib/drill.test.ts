import { describe, expect, it } from 'vitest';
import { buildDrill, drillNumber, pickTemplate } from './drill';
import { addedOn, TEASERS } from './puzzles';
import { shiftKey } from './storage';

describe('buildDrill', () => {
  it('is the same for everyone on a date', () => {
    expect(buildDrill('2026-12-12')).toEqual(buildDrill('2026-12-12'));
  });

  it('follows the rule: 2 arithmetic, a teaser, problem solving, a word problem', () => {
    for (let i = 0; i < 400; i++) {
      const drill = buildDrill(shiftKey('2026-12-01', i));
      expect(drill.map((p) => p.category)).toEqual([
        'arithmetic',
        'arithmetic',
        'teaser',
        'solving',
        'word',
      ]);
    }
  });

  it('changes from day to day, and templates rarely repeat back to back', () => {
    let repeats = 0;
    for (let i = 0; i < 365; i++) {
      const a = buildDrill(shiftKey('2026-12-01', i));
      const b = buildDrill(shiftKey('2026-12-01', i + 1));
      expect(a.map((p) => p.prompt)).not.toEqual(b.map((p) => p.prompt));
      // Same opening words on consecutive days means the same template.
      if (a[2]!.prompt.slice(0, 12) === b[2]!.prompt.slice(0, 12)) repeats++;
    }
    // Only possible where one shuffled cycle ends and the next begins.
    expect(repeats).toBeLessThan(30);
  });

  it('a newly added template leaves earlier days untouched', () => {
    const extra = addedOn('2027-03-01', () => ({ prompt: 'new', answer: 1, explanation: '' }));
    const grown = [...TEASERS, extra];
    for (let i = 0; i < 90; i++) {
      const day = shiftKey('2026-12-01', i);
      expect(pickTemplate(grown, day, 'teaser')).toBe(pickTemplate(TEASERS, day, 'teaser'));
    }
    const later = Array.from({ length: 60 }, (_, i) =>
      pickTemplate(grown, shiftKey('2027-03-01', i), 'teaser'),
    );
    expect(later).toContain(extra);
  });

  it('numbers drills from launch day', () => {
    expect(drillNumber('2026-12-01')).toBe(1);
    expect(drillNumber('2026-12-12')).toBe(12);
  });
});
