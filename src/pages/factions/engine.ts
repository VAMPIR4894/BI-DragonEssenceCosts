import { clamp } from '../../shared/CalcKit';

export const STORAGE_KEY = 'factions-calc-v1';
export type Rarity = 'm' | 'l';
/** [rarity, stars, steps in the next star, trait levels x4, awakening rows done] */
export type Hero = [Rarity, number, number, number[], number];
export type Tab = 'f0' | 'f1' | 'f2' | 'all';
export interface FactionsState { tab: Tab; f: Hero[][] }

/** Shards per step for each of the 15 stars (each star = 5 steps). */
export const STEP: Record<Rarity, number[]> = {
  m: [2, 2, 4, 4, 8, 12, 8, 8, 16, 16, 32, 8, 16, 32, 32],
  l: [1, 1, 2, 2, 4, 6, 4, 4, 8, 8, 16, 4, 8, 16, 16]
};
export const STARS = 15, STEPS = 5, TRAIT_LV = 30, TRAIT_STEP = 10, MAXH = 6;
export const TRAIT_UNLOCK = [200, 500, 1000, 2000];
export const TRAIT_MAXN = 4 * TRAIT_LV;
/** Awakening rows [shards, soul stones]: Tier 0, then Tier 1-3 at levels 0-5. */
export const AWAKE: [number, number][] = [[5, 1]];
[[5, 10, 10, 10, 15, 15, 2], [15, 15, 15, 20, 20, 20, 2], [20, 20, 30, 30, 30, 40, 4]].forEach((t) => {
  for (let i = 0; i < 6; i++) AWAKE.push([t[i], i === 5 ? t[6] : 0]);
});
export const AW_N = AWAKE.length;
export const HERO = { uw: 1185, books: 5 * 25000 };
export const GEAR = { count: 4, gold: 750 + 6000, runes: 195000 + 500000, leg: 50, myth: 10 };
export const DEFAULTS = [[4, 2], [6, 0], [5, 1]];

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const int = (v: unknown) => { const n = parseInt(String(v), 10); return isFinite(n) ? n : 0; };

export const awakeLeft = (a: number, j: 0 | 1): number => { let x = 0; for (let i = a; i < AW_N; i++) x += AWAKE[i][j]; return x; };
export function awakeName(a: number): string {
  if (a >= AW_N) return 'Awakened ✓';
  return a === 0 ? 'Next: Tier 0' : 'Next: Tier ' + (1 + Math.floor((a - 1) / 6)) + ' Lv ' + ((a - 1) % 6);
}

export function starsLeft(r: Rarity, stars: number, steps: number): number {
  if (stars >= STARS) return 0;
  const c = STEP[r]; let left = 0;
  for (let i = stars; i < STARS; i++) left += c[i] * STEPS;
  return left - steps * c[stars];
}
export const STAR_TOTAL = { m: starsLeft('m', 0, 0), l: starsLeft('l', 0, 0) };

/** Traits fill in a fixed order, so progress is one number n (0..120). */
export function traitsFromN(n: number): number[] {
  const tr = [0, 0, 0, 0]; n = clamp(n, 0, TRAIT_MAXN);
  for (let b = 0; b < TRAIT_LV / 5 && n > 0; b++) for (let k = 0; k < 4 && n > 0; k++) { const take = Math.min(5, n); tr[k] += take; n -= take; }
  return tr;
}
export const traitN = (tr: number[]): number => sum(tr);
export function nextTrait(tr: number[]): { k: number; to: number } | null {
  const n = traitN(tr); if (n >= TRAIT_MAXN) return null;
  const k = Math.floor(n / 5) % 4;
  return { k, to: tr[k] + 1 };
}

export const freshHero = (r: Rarity): Hero => [r, 0, 0, [0, 0, 0, 0], 0];
export function freshFaction(i: number): Hero[] {
  const f: Hero[] = [];
  for (let k = 0; k < DEFAULTS[i][0]; k++) f.push(freshHero('m'));
  for (let k = 0; k < DEFAULTS[i][1]; k++) f.push(freshHero('l'));
  return f;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function cleanHero(h: any, rar?: Rarity): Hero {
  const r: Rarity = (h && h[0] === 'l') || rar === 'l' ? 'l' : 'm';
  const s = clamp(int(h && h[1]), 0, STARS), t = clamp(int(h && h[2]), 0, STEPS - 1);
  let tr = [0, 1, 2, 3].map((k) => clamp(int(h && h[3] && h[3][k]), 0, TRAIT_LV));
  tr = s >= STARS ? traitsFromN(sum(tr)) : [0, 0, 0, 0];
  return [r, s, s >= STARS ? 0 : t, tr, clamp(int(h && h[4]), 0, AW_N)];
}

export function cleanState(raw: unknown): FactionsState {
  const out: FactionsState = { tab: 'f0', f: [0, 1, 2].map(freshFaction) };
  const src = raw as any;
  if (!src || typeof src !== 'object') return out;
  if (['f0', 'f1', 'f2', 'all'].includes(src.tab)) out.tab = src.tab;
  for (let i = 0; i < 3; i++) {
    const f = Array.isArray(src.f) ? src.f[i] : null;
    if (Array.isArray(f)) out.f[i] = f.slice(0, MAXH).map((h: any) => cleanHero(h));
    else if (f && typeof f === 'object') {            // earlier format: {m: [[s,t]..], l: [[s,t]..]}
      const list: Hero[] = [];
      (['m', 'l'] as Rarity[]).forEach((r) => { (Array.isArray(f[r]) ? f[r] : []).forEach((h: any) => list.push(cleanHero([r, h && h[0], h && h[1]]))); });
      out.f[i] = list.slice(0, MAXH);
    } else if (Array.isArray(src.h) && Array.isArray(src.h[i])) {   // oldest format: counts only
      const nm = clamp(int(src.h[i][0]), 0, MAXH), nl = clamp(int(src.h[i][1]), 0, MAXH), l2: Hero[] = [];
      for (let k = 0; k < nm; k++) l2.push(freshHero('m'));
      for (let k = 0; k < nl; k++) l2.push(freshHero('l'));
      out.f[i] = l2.slice(0, MAXH);
    }
  }
  out.f = out.f.map((l, i) => { l = l.slice(0, MAXH); if (!l.length) return freshFaction(i); while (l.length < MAXH) l.push(freshHero('l')); return l; });
  return out;
}

const traitShards = (lv: number) => (TRAIT_LV - Math.max(lv, 1)) * TRAIT_STEP;
export function heroTraits(h: Hero) {
  return { shards: sum(h[3].map(traitShards)), diamonds: sum(h[3].map((lv, k) => (lv === 0 ? TRAIT_UNLOCK[k] : 0))) };
}
export const countR = (f: Hero[], r: Rarity): number => f.filter((h) => h[0] === r).length;

export function cost(f: Hero[]) {
  const lh = f.filter((h) => h[0] === 'l'), stars = sum(f.map((h) => starsLeft(h[0], h[1], h[2]))), tr = f.map(heroTraits);
  return {
    shards: stars + sum(lh.map((h) => awakeLeft(h[4] || 0, 0))) + sum(tr.map((x) => x.shards)),
    soul: sum(lh.map((h) => awakeLeft(h[4] || 0, 1))),
    diamonds: sum(tr.map((x) => x.diamonds))
  };
}
export function total(s: FactionsState) {
  const t = { shards: 0, soul: 0, diamonds: 0 };
  s.f.forEach((f) => { const c = cost(f); t.shards += c.shards; t.soul += c.soul; t.diamonds += c.diamonds; });
  return t;
}

/** Keep 6 heroes: raising one rarity flips heroes of the other from the end. */
export function setCount(f: Hero[], r: Rarity, v: number): Hero[] {
  const g = f.map((h) => [...h] as Hero), want = clamp(v, 0, MAXH), other: Rarity = r === 'm' ? 'l' : 'm';
  let have = countR(g, r);
  for (let k = g.length - 1; k >= 0 && have < want; k--) if (g[k][0] === other) { g[k][0] = r; have++; }
  for (let k = g.length - 1; k >= 0 && have > want; k--) if (g[k][0] === r) { g[k][0] = other; have--; }
  return g;
}
