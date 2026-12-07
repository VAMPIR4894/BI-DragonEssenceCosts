import { describe, expect, it } from 'vitest';
import { IRON, UW, cleanState, ironRange, prongName, range } from './engine';

describe('unique weapons', () => {
  it('totals', () => { expect(range(0, 20)).toBe(1185); expect(ironRange(0, 25)).toBe(2385); expect(UW).toHaveLength(20); expect(IRON).toHaveLength(25); });
  it('cost by level range', () => { expect([[0, 5], [5, 10], [10, 15], [15, 20]].map(([a, b]) => range(a, b))).toEqual([75, 200, 330, 580]); });
  it('star costs', () => { expect([0, 1, 2, 3, 4].map((x) => ironRange(x * 5, x * 5 + 5))).toEqual([65, 200, 480, 720, 920]); });
  it('prongName', () => { expect(prongName(0)).toBe('1★ 1/5'); expect(prongName(24)).toBe('5★ 5/5'); });
  it('stars stay locked below weapon level 20', () => {
    const s = cleanState({ h: [19, 20], p: [10, 10] });
    expect(s.p.slice(0, 2)).toEqual([0, 10]);
  });
});
