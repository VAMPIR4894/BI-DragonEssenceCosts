export const MAXLV = 40, STEPS = 5, MAXSTAR = 5;
export const STORAGE_KEY = 'gear-calc-v1';

/** Runes to go from level l-1 to l. */
export const lvCost = (l: number): number => 1500 + 750 * Math.floor((l - 1) / 4);
export const lvCum = (l: number): number => { let t = 0; for (let i = 1; i <= l; i++) t += lvCost(i); return t; };

export interface StepCost { star: number; step: number; ingots: number; runes: number; legendary: number; mythic: number }
/** Cost of promotion step i (0..24). Stones are paid on the last step of each star. */
export function stepCost(i: number): StepCost {
  const star = Math.floor(i / STEPS) + 1, step = (i % STEPS) + 1;
  return { star, step, ingots: 150 + 45 * (star - 1), runes: 12500 + 3750 * (star - 1), legendary: step === STEPS && star <= 4 ? 5 * star : 0, mythic: step === STEPS && star === 5 ? 10 : 0 };
}

export type GearTab = 'lv' | 'pr';
export interface GearState { tab: GearTab; pieces: number; lv: { c: number; t: number; have?: number }; pr: { s: number; st: number; t: number } }
export const DEFAULTS: GearState = { tab: 'lv', pieces: 1, lv: { c: 0, t: MAXLV }, pr: { s: 0, st: 0, t: MAXSTAR } };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const int = (v: unknown, d: number) => { const n = parseInt(String(v), 10); return isFinite(n) ? n : d; };

/** Validates saved, shared or edited state into a consistent one. */
export function normalize(raw: unknown): GearState {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Partial<{ tab: unknown; pieces: unknown; lv: { c?: unknown; t?: unknown; have?: unknown }; pr: { s?: unknown; st?: unknown } }>;
  const s = clamp(int(o.pr?.s, 0), 0, MAXSTAR);
  const c = clamp(int(o.lv?.c, 0), 0, MAXLV), goal = clamp(int(o.lv?.t, MAXLV), 0, MAXLV), have = clamp(int(o.lv?.have, 0), 0, 99999999);
  return {
    tab: o.tab === 'pr' ? 'pr' : 'lv',
    pieces: clamp(int(o.pieces, 1) || 1, 1, 99),
    lv: { c, t: goal > c ? goal : MAXLV, ...(have ? { have } : {}) },
    pr: { s, st: s >= MAXSTAR ? 0 : clamp(int(o.pr?.st, 0), 0, STEPS - 1), t: MAXSTAR }
  };
}

export interface LvBand { from: number; to: number; cost: number; n: number; sub: number }
export function computeLv(state: GearState) {
  const { lv, pieces } = state, bands: LvBand[] = [];
  let total = 0;
  for (let l = lv.c + 1; l <= lv.t; l++) {
    const c = lvCost(l); total += c;
    const last = bands[bands.length - 1];
    if (last && last.cost === c) { last.to = l; last.n++; last.sub += c; } else bands.push({ from: l, to: l, cost: c, n: 1, sub: c });
  }
  return { total: total * pieces, per: total, bands, done: lvCum(lv.c), full: lvCum(MAXLV) };
}

export interface PrRow { star: number; steps: number; ingots: number; runes: number; legendary: number; mythic: number }
export function computePr(state: GearState) {
  const { pr, pieces } = state, a = pr.s * STEPS + pr.st, b = pr.t * STEPS;
  const tot = { ingots: 0, runes: 0, legendary: 0, mythic: 0 }, byStar: Record<number, PrRow> = {};
  for (let i = a; i < b; i++) {
    const c = stepCost(i), row = (byStar[c.star] ||= { star: c.star, steps: 0, ingots: 0, runes: 0, legendary: 0, mythic: 0 });
    row.steps++;
    (['ingots', 'runes', 'legendary', 'mythic'] as const).forEach((k) => { row[k] += c[k]; tot[k] += c[k]; });
  }
  (['ingots', 'runes', 'legendary', 'mythic'] as const).forEach((k) => { tot[k] *= pieces; });
  return { tot, rows: Object.values(byStar), a, b, n: Math.max(0, b - a) };
}
