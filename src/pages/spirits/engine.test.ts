import { describe, expect, it } from 'vitest';
import { TOTAL, cleanState, range } from './engine';

describe('heroic spirits', () => {
  it('matches the cost table running totals', () => {
    expect(TOTAL).toBe(3163);
    expect([1, 5, 10, 15, 20, 25, 50, 75, 100].map((l) => range(0, l))).toEqual([10, 18, 38, 68, 108, 158, 648, 1648, 3163]);
  });
  it('level 30 spent 218, next level costs 14', () => { expect(range(0, 30)).toBe(218); expect(range(30, 31)).toBe(14); });
  it('cleanState allows 0 to 6 spirits and defaults to 4', () => {
    expect(cleanState(undefined).n).toBe(4);
    expect(cleanState({ n: 0 }).n).toBe(0);
    expect(cleanState({ n: 99 }).n).toBe(6);
    expect(cleanState({ l: [500, -1] }).l.slice(0, 3)).toEqual([100, 0, 0]);
  });
});
