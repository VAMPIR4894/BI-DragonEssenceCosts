import { describe, expect, it } from 'vitest';
import { DEFAULTS, computeLv, computePr, lvCost, lvCum, normalize, stepCost } from './engine';

describe('legendary gear', () => {
  it('level costs rise every 4 levels', () => { expect([1, 4, 5, 8, 9, 40].map(lvCost)).toEqual([1500, 1500, 2250, 2250, 3000, 8250]); });
  it('0 to 40 costs 195,000 runes', () => { expect(lvCum(40)).toBe(195000); });
  it('level calc: from 36, times pieces', () => {
    const s = { ...DEFAULTS, pieces: 2, lv: { c: 36, t: 40 } }, r = computeLv(s);
    expect(r.per).toBe(4 * 8250); expect(r.total).toBe(2 * 4 * 8250); expect(r.bands).toHaveLength(1);
  });
  it('step costs scale per star, stones on the last step', () => {
    expect(stepCost(0)).toMatchObject({ ingots: 150, runes: 12500, legendary: 0, mythic: 0 });
    expect(stepCost(4)).toMatchObject({ legendary: 5 });
    expect(stepCost(24)).toMatchObject({ ingots: 330, runes: 27500, mythic: 10, legendary: 0 });
  });
  it('promotion 0 to 5 stars', () => {
    expect(computePr(DEFAULTS).tot).toEqual({ ingots: 6000, runes: 500000, legendary: 50, mythic: 10 });
    expect(computePr({ ...DEFAULTS, pieces: 3, pr: { s: 4, st: 2, t: 5 } }).n).toBe(3);
  });
  it('normalize clamps and resets steps at max stars', () => {
    expect(normalize(undefined)).toEqual(DEFAULTS);
    expect(normalize({ pieces: 500, lv: { c: 99 }, pr: { s: 9, st: 4 } })).toMatchObject({ pieces: 99, lv: { c: 40 }, pr: { s: 5, st: 0 } });
  });
  it('keeps a goal above the current level and the runes you have', () => {
    expect(normalize({ lv: { c: 12, t: 28, have: 20000 } }).lv).toEqual({ c: 12, t: 28, have: 20000 });
    expect(normalize({ lv: { c: 30, t: 28 } }).lv).toEqual({ c: 30, t: 40 });
  });
});
