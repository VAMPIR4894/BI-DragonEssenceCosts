import { CARNIVAL, ITEM_KEYS, defaultInputs, defaultSettings, type Inputs, type Settings } from './data';

export type Tab = 'tracker' | 'carnival' | 'settings';
export type Scenario = 'A' | 'B';
export interface TrialState { tab: Tab; whatIf: boolean; active: Scenario; settings: Settings; scen: Record<Scenario, Inputs> }
export const STORAGE_KEY = 'heroicTrialTracker.v1';

/** Whole, non-negative integer (anything else becomes 0). */
export const nz = (v: unknown, max = 1e9): number => { const n = Math.floor(Number(v)); return isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
type Obj = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {});

export function cleanSettings(raw: unknown): Settings {
  const x = obj(raw), d = defaultSettings();
  (Object.keys(d.points) as (keyof Settings['points'])[]).forEach((k) => { if (obj(x.points)[k] !== undefined) d.points[k] = nz(obj(x.points)[k]); });
  d.milestones = d.milestones.map((m, i) => {
    const s = obj(x.milestones)[i]; if (!s) return m;
    const pe = s.petEssence;
    return { points: nz(s.points) || m.points, coins: nz(s.coins), universal: nz(s.universal), petEssence: pe === null || pe === '' || pe === undefined ? m.petEssence : nz(pe) };
  });
  d.coinsPerShard = nz(x.coinsPerShard) || 10;
  d.exchangeCoins = x.exchangeCoins !== false;
  d.includeCarnivalCoins = x.includeCarnivalCoins !== false;
  d.universalShardPoints = x.universalShardPoints === undefined ? 500 : nz(x.universalShardPoints);
  d.eventDays = nz(x.eventDays, 60) || 7;
  return d;
}

export function cleanInputs(raw: unknown, settings: Settings): Inputs {
  const x = obj(raw), d = defaultInputs(settings);
  ITEM_KEYS.forEach((k) => { d.inv[k] = nz(obj(x.inv)[k]); d.plan[k] = nz(obj(x.plan)[k]); });
  d.inv.currentCoins = nz(obj(x.inv).currentCoins); d.inv.currentTrialPoints = nz(obj(x.inv).currentTrialPoints); d.plan.coins = nz(obj(x.plan).coins);
  const dl = obj(x.daily);
  d.daily = { daysRemaining: nz(dl.daysRemaining === undefined ? settings.eventDays : dl.daysRemaining, 60), heroicSpiritShard: nz(dl.heroicSpiritShard), coinsBought: nz(dl.coinsBought) };
  d.carnival = Array.from({ length: CARNIVAL.taskCount }, (_, i) => !!(Array.isArray(x.carnival) && x.carnival[i]));
  return d;
}

/** Validates saved or imported data into a complete state; undefined gives the defaults. */
export function cleanState(raw: unknown): TrialState {
  const x = obj(raw), settings = cleanSettings(x.settings), sc = obj(x.scen);
  return {
    tab: x.tab === 'carnival' || x.tab === 'settings' ? x.tab : 'tracker', whatIf: !!x.whatIf, active: x.active === 'B' ? 'B' : 'A', settings,
    scen: { A: cleanInputs(sc.A, settings), B: cleanInputs(sc.B ?? sc.A, settings) }
  };
}

/** Returns a copy of `root` with the dotted path set (paths like "inv.currentCoins" or "milestones.3.coins"). */
export function setIn<T>(root: T, path: string, value: unknown): T {
  const copy = JSON.parse(JSON.stringify(root));
  const parts = path.split('.'); let o = copy;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
  o[parts[parts.length - 1]] = value;
  return copy;
}
