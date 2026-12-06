import { createRng, hashString, pick, randInt, shuffle } from '@/lib/random';

describe('random', () => {
  it('is deterministic for a seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });

  it('produces floats in [0, 1)', () => {
    const rng = createRng(1);
    for (let i = 0; i < 1000; i++) {
      const x = rng();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('randInt stays within inclusive bounds and hits both ends', () => {
    const rng = createRng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(randInt(rng, 3, 6));
    expect([...seen].sort()).toEqual([3, 4, 5, 6]);
  });

  it('hashes strings stably', () => {
    expect(hashString('2026-12-06')).toBe(hashString('2026-12-06'));
    expect(hashString('2026-12-06')).not.toBe(hashString('2026-12-07'));
  });

  it('shuffle keeps every element and does not mutate input', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const out = shuffle(createRng(3), input);
    expect(out.sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('pick throws on empty input', () => {
    expect(() => pick(createRng(1), [])).toThrow();
  });
});
