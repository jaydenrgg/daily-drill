import {
  difficultiesFor,
  packsForGoal,
  validateEmail,
  validateName,
  validatePassword,
  warmupDifficulties,
} from '@/lib/profile';

describe('levels', () => {
  it('maps each level to question difficulties', () => {
    expect(difficultiesFor('beginner')).toEqual([1]);
    expect(difficultiesFor('intermediate')).toEqual([1, 2]);
    expect(difficultiesFor('advanced')).toEqual([2, 3]);
  });

  it('ramps warm-ups within a drill', () => {
    for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
      const w = warmupDifficulties(level);
      expect([...w].sort()).toEqual(w);
    }
  });
});

describe('goals', () => {
  it('puts the goal track first and lists every track exactly once', () => {
    for (const goal of ['brain', 'quant', 'finance', 'swe'] as const) {
      const { forYou, more } = packsForGoal(goal);
      const all = [...forYou, ...more];
      expect(new Set(all).size).toBe(5);
      expect(all).toHaveLength(5);
    }
    expect(packsForGoal('finance').forYou[0]).toBe('finance');
    expect(packsForGoal('brain').forYou).not.toContain('finance');
  });
});

describe('validation', () => {
  it('validates names', () => {
    expect(validateName('Jay')).toBeNull();
    expect(validateName('   ')).not.toBeNull();
    expect(validateName('x'.repeat(41))).not.toBeNull();
  });

  it('validates emails', () => {
    expect(validateEmail('a@b.co')).toBeNull();
    expect(validateEmail(' a@b.co ')).toBeNull();
    expect(validateEmail('a@b')).not.toBeNull();
    expect(validateEmail('not an email')).not.toBeNull();
  });

  it('validates passwords', () => {
    expect(validatePassword('abc12345')).toBeNull();
    expect(validatePassword('short1')).not.toBeNull();
    expect(validatePassword('allletters')).not.toBeNull();
    expect(validatePassword('12345678')).not.toBeNull();
  });
});
