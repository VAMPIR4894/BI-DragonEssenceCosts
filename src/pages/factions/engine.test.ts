import { describe, expect, it } from 'vitest';
import { AW_N, STAR_TOTAL, awakeLeft, cleanState, cost, countR, freshFaction, setCount, total, traitsFromN } from './engine';

describe('factions engine', () => {
  it('star totals', () => { expect(STAR_TOTAL).toEqual({ m: 1000, l: 500 }); });
  it('awakening totals 345 shards and 9 soul stones over 19 rows', () => {
    expect(AW_N).toBe(19); expect(awakeLeft(0, 0)).toBe(345); expect(awakeLeft(0, 1)).toBe(9);
  });
  it('trait order fills 5 at a time', () => {
    expect(traitsFromN(7)).toEqual([5, 2, 0, 0]); expect(traitsFromN(120)).toEqual([30, 30, 30, 30]);
  });
  it('default League = 4 mythic + 2 legendary', () => {
    const f = freshFaction(0), c = cost(f);
    expect(countR(f, 'm')).toBe(4);
    expect(c.shards).toBe(4 * (1000 + 4 * 290) + 2 * (500 + 345 + 4 * 290));
    expect(c.soul).toBe(18); expect(c.diamonds).toBe(6 * 3700);
  });
  it('setCount keeps 6 heroes', () => { const f = setCount(freshFaction(0), 'm', 6); expect(countR(f, 'm')).toBe(6); expect(f.length).toBe(6); });
  it('cleans junk and legacy count format', () => {
    expect(cleanState(null).f.every((f) => f.length === 6)).toBe(true);
    const s = cleanState({ h: [[1, 0], [0, 0], [0, 0]] }); expect(s.f[0].length).toBe(6); expect(countR(s.f[0], 'm')).toBe(1);
    expect(total(cleanState(undefined)).soul).toBe(18 + 0 + 9);
  });
});
