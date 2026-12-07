// Brilliance Institute Dragon Essence (DE) calculator: data and maths (no React).
export interface Research { id: string; name: string; biReq: number; costs: number[]; t11TargetLevel: number }

/** costs[i] = DE for level i+1. t11TargetLevel 0 = not needed for T11. */
export const RESEARCHES: Research[] = [
  { id: 'training_speed_1', name: 'Training Speed 1', biReq: 1, costs: [1, 1, 2, 2, 2, 2, 3, 3, 4, 4], t11TargetLevel: 1 },
  { id: 'relic_hp', name: 'Relic HP', biReq: 3, costs: [8, 10, 11, 13, 16, 19, 23, 27, 32, 38], t11TargetLevel: 6 },
  { id: 'relic_attack', name: 'Relic Attack', biReq: 3, costs: [8, 10, 11, 13, 16, 19, 23, 27, 32, 38], t11TargetLevel: 6 },
  { id: 'soldier_assault_1', name: 'Soldier Assault 1', biReq: 5, costs: [12, 14, 16, 20, 23, 28, 34, 40, 48, 57], t11TargetLevel: 6 },
  { id: 'soldier_defense_1', name: 'Soldier Defence 1', biReq: 5, costs: [12, 14, 16, 20, 23, 28, 34, 40, 48, 57], t11TargetLevel: 6 },
  { id: 'march_size', name: 'March Size', biReq: 5, costs: [16, 19, 22, 26, 31, 37, 45, 54, 64, 76], t11TargetLevel: 6 },
  { id: 'hero_level_A', name: 'Hero Level (A)', biReq: 7, costs: [62, 131], t11TargetLevel: 2 },
  { id: 'soldier_capacity_1', name: 'Soldier Capacity 1', biReq: 9, costs: [26, 34, 47, 71, 112], t11TargetLevel: 5 },
  { id: 'training_mastery', name: 'Training Mastery', biReq: 9, costs: [26, 34, 47, 71, 112], t11TargetLevel: 5 },
  { id: 'healing_speed', name: 'Healing Speed', biReq: 9, costs: [44, 57, 78, 117, 186], t11TargetLevel: 5 },
  { id: 'hero_assault_1', name: 'Hero Assault 1', biReq: 11, costs: [46, 55, 64, 78, 92, 110, 133, 160, 192, 228], t11TargetLevel: 10 },
  { id: 'hero_defense_1', name: 'Hero Defense 1', biReq: 11, costs: [46, 55, 64, 78, 92, 110, 133, 160, 192, 228], t11TargetLevel: 0 },
  { id: 'healing_boost', name: 'Healing Boost', biReq: 13, costs: [70, 90, 125, 187, 298], t11TargetLevel: 0 },
  { id: 'hero_assault_2', name: 'Hero Assault 2', biReq: 13, costs: [57, 69, 80, 97, 114, 137, 166, 200, 239, 285], t11TargetLevel: 10 },
  { id: 'hero_defense_2', name: 'Hero Defense 2', biReq: 13, costs: [57, 69, 80, 97, 114, 137, 166, 200, 239, 285], t11TargetLevel: 0 },
  { id: 'soldier_level', name: 'Soldier Level', biReq: 15, costs: [288], t11TargetLevel: 1 },
  { id: 'hero_level_B', name: 'Hero Level (B)', biReq: 15, costs: [189, 321, 642], t11TargetLevel: 0 }
];
const BY_ID = Object.fromEntries(RESEARCHES.map((r) => [r.id, r]));

/** DE to build Brilliance Institute levels 1..15 */
export const BI_LEVEL_COSTS = [33, 33, 33, 33, 33, 59, 59, 59, 59, 59, 70, 70, 70, 70, 70];
export const BI_MAX = 15;
export const T2_REQUIRED_PCT = 0.7;
export const FACTIONS = [{ name: 'League', cls: 'league' }, { name: 'Horde', cls: 'horde' }, { name: 'Nature', cls: 'nature' }] as const;
export const STORAGE_KEY = 'bi-de-calc-v1';

export type BiTab = 't1' | 't2';
export type Levels = Record<string, number>;
export interface BiState { tab: BiTab; bi: number; t1: Levels; f: [Levels, Levels, Levels] }
/** Scopes: the T11 tab, or one of the three factions. */
export type Scope = 't1' | 'f0' | 'f1' | 'f2';

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const levelsOf = (s: BiState, scope: Scope): Levels => (scope === 't1' ? s.t1 : s.f[Number(scope[1])]);
export const getLevel = (s: BiState, scope: Scope, id: string): number => levelsOf(s, scope)[id] || 0;

export function defaultState(): BiState { return { tab: 't1', bi: BI_MAX, t1: {}, f: [{}, {}, {}] }; }

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {});

function pick(from: unknown): Levels {
  const lv: Levels = {}, src = obj(from);
  RESEARCHES.forEach((r) => { const v = parseInt(String(src[r.id]), 10); if (v > 0) lv[r.id] = Math.min(v, r.costs.length); });
  return lv;
}

/** Accepts the saved state, the compact share format ({t,b,a,f:[[..],..]}) or garbage; always returns a valid state. */
export function cleanState(raw: unknown): BiState {
  const src = obj(raw);
  const compact = typeof src.t === 'string' || Array.isArray(src.a);
  if (compact) {
    const toMap = (a: unknown) => Object.fromEntries(RESEARCHES.map((r, i) => [r.id, Array.isArray(a) ? a[i] : 0]));
    const f = Array.isArray(src.f) ? src.f : [];
    return finish({ tab: src.t, bi: src.b, t1: toMap(src.a), f: [toMap(f[0]), toMap(f[1]), toMap(f[2])] });
  }
  return finish(src);
}
function finish(src: Obj): BiState {
  const f = Array.isArray(src.f) ? src.f : [];
  return { tab: src.tab === 't2' ? 't2' : 't1', bi: clamp(parseInt(String(src.bi), 10) || BI_MAX, 1, BI_MAX), t1: pick(src.t1), f: [pick(f[0]), pick(f[1]), pick(f[2])] };
}

/** Compact share payload: levels as an array per scope, in research order. */
export function shareData(s: BiState) {
  const arr = (lv: Levels) => RESEARCHES.map((r) => lv[r.id] || 0);
  return { t: s.tab, b: s.bi, a: arr(s.t1), f: s.f.map(arr) };
}

export function setLevel(s: BiState, scope: Scope, id: string, v: number): BiState {
  const r = BY_ID[id], next = { ...s, t1: { ...s.t1 }, f: [{ ...s.f[0] }, { ...s.f[1] }, { ...s.f[2] }] as BiState['f'] };
  levelsOf(next, scope)[id] = clamp(Math.trunc(v) || 0, 0, r.costs.length);
  return next;
}

/** DE for levels fromExclusive+1 .. toInclusive. */
export function sumSlice(arr: number[], fromExclusive: number, toInclusive: number): number {
  let sum = 0;
  for (let lvl = fromExclusive + 1; lvl <= toInclusive; lvl++) { const i = lvl - 1; if (i >= 0 && i < arr.length) sum += arr[i]; }
  return sum;
}

export interface CostRow { name: string; current: number; target: number; add: number }
export function computeT1(s: BiState) {
  let t11Sum = 0, t11Total = 0, neededBI = 0, maxTreeSum = 0;
  const t11Rows: CostRow[] = [], maxRows: CostRow[] = [], steps: { name: string; lvl: number; cost: number }[] = [];
  RESEARCHES.forEach((r) => {
    const current = getLevel(s, 't1', r.id);
    if (r.t11TargetLevel > 0) {
      const target = Math.min(r.t11TargetLevel, r.costs.length), add = sumSlice(r.costs, current, target);
      t11Sum += add; t11Total += sumSlice(r.costs, 0, target); neededBI = Math.max(neededBI, r.biReq);
      t11Rows.push({ name: r.name, current, target, add });
      for (let lvl = current + 1; lvl <= target; lvl++) steps.push({ name: r.name, lvl, cost: r.costs[lvl - 1] });
    }
    const add = sumSlice(r.costs, current, r.costs.length);
    maxTreeSum += add; maxRows.push({ name: r.name, current, target: r.costs.length, add });
  });
  let biCost = 0;
  if (s.bi < neededBI) for (let lvl = s.bi + 1; lvl <= neededBI; lvl++) biCost += BI_LEVEL_COSTS[lvl - 1] || 0;
  // Levels in one research go in order; costs never fall as levels rise, so sorting by cost keeps that order.
  steps.sort((a, b) => a.cost - b.cost || a.lvl - b.lvl);
  return { t11Sum, t11Total, neededBI, biCost, maxTreeSum, t11Rows, maxRows, steps, currentBI: s.bi };
}

export interface FactionRow { name: string; lv: number; max: number; spent: number; left: number }
export function computeT2(s: BiState) {
  let grandTotal = 0, grandSpent = 0;
  const factions = FACTIONS.map((_, i) => {
    let total = 0, spent = 0;
    const rows: FactionRow[] = RESEARCHES.map((r) => {
      const lv = getLevel(s, ('f' + i) as Scope, r.id), rowTotal = sumSlice(r.costs, 0, r.costs.length), rowSpent = sumSlice(r.costs, 0, lv);
      total += rowTotal; spent += rowSpent;
      return { name: r.name, lv, max: r.costs.length, spent: rowSpent, left: rowTotal - rowSpent };
    });
    grandTotal += total; grandSpent += spent;
    return { total, spent, rows };
  });
  const needed = Math.ceil(grandTotal * T2_REQUIRED_PCT);
  return { grandTotal, grandSpent, needed, left: Math.max(0, needed - grandSpent), factions };
}

/** Research grouped by the Brilliance Institute level it needs. */
export function groups(): { req: number; items: Research[] }[] {
  const out: { req: number; items: Research[] }[] = [];
  RESEARCHES.forEach((r) => { const last = out[out.length - 1]; if (last && last.req === r.biReq) last.items.push(r); else out.push({ req: r.biReq, items: [r] }); });
  return out;
}
