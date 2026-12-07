// Heroic Spirit Trial engine: pure functions, no React, no DOM.
import { CARNIVAL, CHECKPOINTS, GOAL, ITEM_KEYS, type Inputs, type Milestone, type Settings } from './data';

const num = (v: unknown): number => { const n = Number(v); return isFinite(n) && n > 0 ? n : 0; };

function sumItems(counts: Partial<Record<string, number>>, pts: Settings['points']): number {
  let t = 0;
  ITEM_KEYS.forEach((k) => { t += Math.floor(num(counts[k])) * num(pts[k]); });
  return t;
}

export interface CarnivalResult {
  tasksDone: number; points: number; taskCoins: number; checkpointCoins: number; coins: number;
  checkpoints: { points: number; coins: number; item: string; reached: boolean }[];
}
/** done: the 75 task checkboxes. Carnival points only decide checkpoints; they are not trial points. */
export function carnival(done: boolean[]): CarnivalResult {
  const n = done.filter(Boolean).length;
  const points = n * CARNIVAL.pointsPerTask, taskCoins = n * CARNIVAL.coinsPerTask;
  let checkpointCoins = 0;
  const checkpoints = CHECKPOINTS.map((c) => { const reached = points >= c.points; if (reached) checkpointCoins += c.coins; return { ...c, reached }; });
  return { tasksDone: n, points, taskCoins, checkpointCoins, coins: taskCoins + checkpointCoins, checkpoints };
}

export interface SimOptions { extraPoints?: number; extraCoins?: number }
export interface SimResult {
  totalPoints: number; leftoverCoins: number; claimedMilestones: Milestone[]; claimedSet: Record<number, boolean>; sortedMilestones: Milestone[];
  milestoneCoins: number; nextMilestone: Milestone | null; gapToNext: number | null; gapTo1M: number; totalCoinsEarned: number; totalUniversalShards: number;
  breakdown: { base: number; inventory: number; planned: number; daily: number; extra: number; coinsExchanged: number; milestoneUniversal: number };
  carnival: CarnivalResult;
}

/** Loops until stable: exchanging coins can unlock milestones, and milestone rewards can unlock more. */
export function simulate(inputs: Inputs, settings: Settings, opts: SimOptions = {}): SimResult {
  const { inv, plan, daily } = inputs, pts = settings.points, days = Math.floor(num(daily.daysRemaining));
  const src = {
    base: num(inv.currentTrialPoints), inventory: sumItems(inv, pts), planned: sumItems(plan, pts),
    daily: Math.floor(num(daily.heroicSpiritShard)) * days * num(pts.heroicSpiritShard), extra: num(opts.extraPoints), coinsExchanged: 0, milestoneUniversal: 0
  };
  const car = carnival(inputs.carnival);
  const coinsStart = Math.floor(num(inv.currentCoins)) + Math.floor(num(plan.coins)) + Math.floor(num(daily.coinsBought)) * days + num(opts.extraCoins) + (settings.includeCarnivalCoins ? car.coins : 0);
  let points = src.base + src.inventory + src.planned + src.daily + src.extra, coins = coinsStart, milestoneCoins = 0, universal = 0;
  const claimed: Milestone[] = [], claimedSet: Record<number, boolean> = {};
  const ms = settings.milestones.slice().sort((a, b) => a.points - b.points);
  const perShard = Math.max(1, Math.floor(num(settings.coinsPerShard)) || 10);
  let changed = true;
  while (changed) {
    changed = false;
    if (settings.exchangeCoins) {
      const shards = Math.floor(coins / perShard);
      if (shards > 0) { coins -= shards * perShard; const p = shards * num(pts.heroicSpiritShard); points += p; src.coinsExchanged += p; changed = true; }
    }
    ms.forEach((m, i) => {
      if (claimedSet[i] || points < m.points) return;
      claimedSet[i] = true; claimed.push(m);
      coins += num(m.coins); milestoneCoins += num(m.coins); universal += num(m.universal);
      const up = num(m.universal) * num(settings.universalShardPoints); points += up; src.milestoneUniversal += up;
      changed = true;
    });
  }
  const nextIdx = ms.findIndex((_, i) => !claimedSet[i]);
  const next = nextIdx >= 0 ? ms[nextIdx] : null;
  return {
    totalPoints: points, leftoverCoins: coins, claimedMilestones: claimed, claimedSet, sortedMilestones: ms, milestoneCoins,
    nextMilestone: next, gapToNext: next ? Math.max(0, next.points - points) : null, gapTo1M: Math.max(0, GOAL - points),
    totalCoinsEarned: coinsStart + milestoneCoins, totalUniversalShards: universal, breakdown: src, carnival: car
  };
}

export interface ItemsNeeded { heroicSpiritShard: number; item200: number; epicHeroShard: number; diamondsFromPacks: number; coins: number }
/** How many of each single item type would close `gap` points (ignoring cascades). */
export function itemsNeeded(gap: number, settings: Settings): ItemsNeeded {
  const g = num(gap), pts = settings.points, c = (per: number) => (per > 0 ? Math.ceil(g / per) : 0);
  const shards = c(num(pts.heroicSpiritShard));
  return { heroicSpiritShard: shards, item200: c(200), epicHeroShard: c(num(pts.epicHeroShard)), diamondsFromPacks: c(num(pts.diamondsFromPacks)), coins: shards * Math.max(1, num(settings.coinsPerShard) || 10) };
}

/** Fewest extra items worth `pointsPerItem` each that reach the target, counting milestone cascades (binary search: more points never hurts). */
export function minimalExtraShards(inputs: Inputs, settings: Settings, target = GOAL, pointsPerItem?: number): number {
  const per = pointsPerItem || num(settings.points.heroicSpiritShard) || 500;
  if (simulate(inputs, settings).totalPoints >= target) return 0;
  let lo = 0, hi = Math.ceil(target / per);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (simulate(inputs, settings, { extraPoints: mid * per }).totalPoints >= target) hi = mid; else lo = mid + 1;
  }
  return lo;
}

export function dailyTarget(inputs: Inputs, settings: Settings): { days: number; pointsPerDay: number; shardsPerDay: number } | null {
  const days = Math.floor(num(inputs.daily.daysRemaining));
  if (days <= 0) return null;
  const perDay = simulate(inputs, settings).gapTo1M / days;
  return { days, pointsPerDay: Math.ceil(perDay), shardsPerDay: Math.ceil(perDay / (num(settings.points.heroicSpiritShard) || 500)) };
}
