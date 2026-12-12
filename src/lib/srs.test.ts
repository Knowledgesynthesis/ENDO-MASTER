import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { buildQueue, isDue, masteredFraction, review, type CardState, type Grade } from './srs';

describe('Leitner scheduler', () => {
  it('first "good" goes to box 1 due tomorrow; "easy" skips a box', () => {
    const now = 1_000_000;
    expect(review(undefined, 'good', now)).toMatchObject({ box: 1, reviews: 1, lapses: 0 });
    expect(review(undefined, 'easy', now).box).toBe(2);
    expect(review({ box: 4, due: now, reviews: 5, lapses: 0 }, 'again', now)).toMatchObject({ box: 1, lapses: 1 });
  });

  it('box stays within 1–5 and next due is always in the future', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom<Grade>('again', 'good', 'easy'), { minLength: 1, maxLength: 40 }), (grades) => {
        let state: CardState | undefined;
        let now = 0;
        for (const g of grades) {
          state = review(state, g, now);
          expect(state.box).toBeGreaterThanOrEqual(1);
          expect(state.box).toBeLessThanOrEqual(5);
          expect(state.due).toBeGreaterThan(now);
          expect(isDue(state, now)).toBe(false);
          now = state.due;
          expect(isDue(state, now)).toBe(true);
        }
      }),
    );
  });

  it('queue puts overdue cards first, then a limited number of new cards', () => {
    const cards = Array.from({ length: 30 }, (_, i) => ({ id: `c${i}` }));
    const states: Record<string, CardState> = {
      c3: { box: 2, due: 50, reviews: 1, lapses: 0 },
      c1: { box: 2, due: 10, reviews: 1, lapses: 0 },
      c2: { box: 3, due: 10_000, reviews: 2, lapses: 0 },
    };
    const q = buildQueue(cards, states, 100, 5);
    expect(q.slice(0, 2).map((c) => c.id)).toEqual(['c1', 'c3']);
    expect(q).toHaveLength(7);
    expect(q.find((c) => c.id === 'c2')).toBeUndefined();
    expect(masteredFraction(['c1', 'c2', 'c3', 'c4'], states)).toBe(0.25);
  });
});
