import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { optionOrder } from './order';

describe('optionOrder', () => {
  it('is a permutation and is stable for a seed', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 8 }), fc.string(), (n, seed) => {
        const a = optionOrder(n, seed);
        expect([...a].sort((x, y) => x - y)).toEqual(Array.from({ length: n }, (_, i) => i));
        expect(optionOrder(n, seed)).toEqual(a);
      }),
    );
  });

  it('spreads a fixed answer slot across positions', () => {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 400; i++) counts[optionOrder(4, `q-${i}`).indexOf(1)]++;
    for (const c of counts) expect(c).toBeGreaterThan(60);
  });
});
