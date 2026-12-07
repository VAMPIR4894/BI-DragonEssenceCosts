import { describe, expect, it } from 'vitest';
import { BI_MAX, RESEARCHES, cleanState, computeT1, computeT2, defaultState, groups, setLevel, shareData, sumSlice } from './engine';

describe('brilliance institute', () => {
  it('three factions together cost 30,183 DE to max (10,061 each)', () => {
    expect(computeT2(defaultState()).grandTotal).toBe(30183);
  });
  it('T11 defaults: BI 15 needs no upgrade; max tree is 10,061', () => {
    const c = computeT1(defaultState());
    expect(c.biCost).toBe(0); expect(c.maxTreeSum).toBe(10061); expect(c.neededBI).toBe(15);
  });
  it('a low BI level adds the building cost up to the needed level', () => {
    const s = { ...defaultState(), bi: 13 };
    expect(computeT1(s).biCost).toBe(70 + 70);
  });
  it('sumSlice is the DE between two levels', () => { expect(sumSlice([1, 1, 2, 2], 1, 3)).toBe(3); expect(sumSlice([1, 1], 0, 5)).toBe(2); });
  it('T11 sum falls as levels are set; cheapest steps are sorted by cost', () => {
    let s = defaultState(); const before = computeT1(s).t11Sum;
    s = setLevel(s, 't1', 'training_speed_1', 1); expect(computeT1(s).t11Sum).toBe(before - 1);
    const steps = computeT1(s).steps; expect(steps.every((x, i) => i === 0 || steps[i - 1].cost <= x.cost)).toBe(true);
  });
  it('70% requirement', () => {
    const c = computeT2(defaultState());
    expect(c.needed).toBe(Math.ceil(c.grandTotal * 0.7)); expect(c.left).toBe(c.needed);
  });
  it('setLevel clamps to the research max', () => { expect(setLevel(defaultState(), 'f0', 'hero_level_A', 99).f[0].hero_level_A).toBe(2); });
  it('groups by BI requirement', () => { expect(groups().map((g) => g.req)).toEqual([1, 3, 5, 7, 9, 11, 13, 15]); expect(RESEARCHES).toHaveLength(17); });
  it('share format round trips, and the old compact format loads', () => {
    let s = setLevel(defaultState(), 'f1', 'relic_hp', 4); s = { ...s, tab: 't2', bi: 9 };
    expect(cleanState(shareData(s))).toEqual(s); expect(cleanState(s)).toEqual(s);
    expect(cleanState(undefined)).toEqual(defaultState()); expect(cleanState({ bi: 99 }).bi).toBe(BI_MAX);
  });
});
