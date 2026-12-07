import { describe, expect, it } from 'vitest';
import { COST, N, TIERS, TOTAL, cleanState, range } from './engine';

describe('relics', () => {
  it('has 100 prongs and 1,800 shards per relic', () => { expect(N).toBe(100); expect(TOTAL).toBe(1800); expect(COST).toHaveLength(100); });
  it('tier totals', () => { expect(TIERS.map((_, i) => range(i * 25, i * 25 + 25))).toEqual([130, 360, 610, 700]); });
  it('range is cost between two prong counts', () => { expect(range(0, 5)).toBe(10); expect(range(5, 5)).toBe(0); expect(range(95, 100)).toBe(140); });
  it('cleanState fills and clamps', () => {
    expect(cleanState(undefined)).toEqual({ p: [0, 0, 0], have: 0 });
    expect(cleanState({ p: [500, -3, 'x'], have: -5 })).toEqual({ p: [100, 0, 0], have: 0 });
  });
});
