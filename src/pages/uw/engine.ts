import { MAX_OWNED, clamp, toInt } from '../../shared/CalcKit';

/** UW shards to reach level 1..20 (1,185 per weapon). */
export const UW = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 130, 150];
export const N = UW.length;
/** Meteoric Iron per prong to upgrade the star level: 5 stars x 5 prongs = 25 steps (2,385 per weapon). Unlocks at weapon level 20. */
export const IRON = [5, 10, 10, 20, 20, 20, 30, 30, 60, 60, 80, 80, 100, 100, 120, 120, 140, 140, 160, 160, 160, 180, 180, 200, 200];
export const P_N = IRON.length;
export const HEROES = 6;
export const range = (a: number, b: number): number => { let x = 0; for (let i = a; i < b; i++) x += UW[i]; return x; };
export const ironRange = (a: number, b: number): number => { let x = 0; for (let i = a; i < b; i++) x += IRON[i]; return x; };
export const prongName = (p: number): string => `${Math.floor(p / 5) + 1}★ ${(p % 5) + 1}/5`;

export type UwTab = 'lv' | 'st';
export interface UwState { tab: UwTab; h: number[]; p: number[]; have: number; haveIron: number }
export const STORAGE_KEY = 'uw-calc-v1';

export function cleanState(raw: unknown): UwState {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { tab?: unknown; h?: unknown; p?: unknown; have?: unknown; haveIron?: unknown };
  const h: number[] = [], p: number[] = [];
  for (let i = 0; i < HEROES; i++) {
    const lv = clamp(toInt(Array.isArray(s.h) ? s.h[i] : 0), 0, N);
    h.push(lv);
    p.push(lv >= N ? clamp(toInt(Array.isArray(s.p) ? s.p[i] : 0), 0, P_N) : 0);   // stars unlock at level 20
  }
  return { tab: s.tab === 'st' ? 'st' : 'lv', h, p, have: clamp(toInt(s.have), 0, MAX_OWNED), haveIron: clamp(toInt(s.haveIron), 0, MAX_OWNED) };
}
