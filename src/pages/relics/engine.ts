import { MAX_OWNED, clamp, toInt } from '../../shared/CalcKit';

// Per-prong cost for each star (5 prongs per star), by tier. Totals: Gold 130, Red 360, Silver 610, Black 700 = 1,800 per relic.
export const TIERS = [
  { name: 'Gold', c: [2, 4, 4, 8, 8] }, { name: 'Red', c: [12, 12, 16, 16, 16] },
  { name: 'Silver', c: [20, 20, 26, 28, 28] }, { name: 'Black', c: [28, 28, 28, 28, 28] }
];
export const PRONGS_PER_STAR = 5;
export const RELICS = 3;
/** COST[i] = relic shards for prong i (0..99) */
export const COST: number[] = TIERS.flatMap((t) => t.c.flatMap((c) => Array.from({ length: PRONGS_PER_STAR }, () => c)));
export const N = COST.length;
/** Relic shards to go from prong count a to b. */
export const range = (a: number, b: number): number => { let x = 0; for (let i = a; i < b; i++) x += COST[i]; return x; };
export const TOTAL = range(0, N);

export interface RelicsState { p: number[]; have: number }
export const STORAGE_KEY = 'relics-calc-v1';

export function cleanState(raw: unknown): RelicsState {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { p?: unknown; have?: unknown };
  return { p: Array.from({ length: RELICS }, (_, i) => clamp(toInt(Array.isArray(s.p) ? s.p[i] : 0), 0, N)), have: clamp(toInt(s.have), 0, MAX_OWNED) };
}
