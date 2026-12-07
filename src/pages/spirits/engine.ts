import { MAX_OWNED, clamp, toInt } from '../../shared/CalcKit';

// [from level, to level, cost per level]. Level 1 costs 10, then bands of 5. Total 3,163 spirit shards per spirit.
export const BANDS: [number, number, number][] = [
  [1, 1, 10], [2, 5, 2], [6, 10, 4], [11, 15, 6], [16, 20, 8], [21, 25, 10], [26, 30, 12], [31, 35, 14], [36, 40, 20], [41, 45, 24], [46, 50, 28],
  [51, 55, 32], [56, 60, 36], [61, 65, 40], [66, 70, 44], [71, 75, 48], [76, 80, 52], [81, 85, 56], [86, 90, 60], [91, 95, 65], [96, 100, 70]
];
/** COST[level] = shards to reach that level from the one below (COST[0] is unused). */
export const COST: number[] = [0];
BANDS.forEach(([from, to, c]) => { for (let l = from; l <= to; l++) COST[l] = c; });
export const MAX_LEVEL = 100;
export const MAX_SPIRITS = 6;
export const range = (a: number, b: number): number => { let x = 0; for (let l = a + 1; l <= b; l++) x += COST[l]; return x; };
export const TOTAL = range(0, MAX_LEVEL);

export interface SpiritsState { n: number; l: number[]; have: number }
export const STORAGE_KEY = 'spirits-calc-v1';

export function cleanState(raw: unknown): SpiritsState {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { n?: unknown; l?: unknown; have?: unknown };
  const n = s.n === undefined ? 4 : toInt(s.n);
  return {
    n: clamp(n, 0, MAX_SPIRITS),
    l: Array.from({ length: MAX_SPIRITS }, (_, i) => clamp(toInt(Array.isArray(s.l) ? s.l[i] : 0), 0, MAX_LEVEL)),
    have: clamp(toInt(s.have), 0, MAX_OWNED)
  };
}
