import { describe, expect, it } from 'vitest';
import { defaultInputs, defaultSettings } from './data';
import { carnival, dailyTarget, itemsNeeded, minimalExtraShards, simulate } from './engine';

const inventory = { heroicSpiritShard: 1018, exclusiveGearShard: 298, legendaryHeroShard: 500, epicHeroShard: 555, meteoricIronCore: 83 };

function base() {
  const s = defaultSettings(); s.exchangeCoins = false; s.includeCarnivalCoins = false; s.universalShardPoints = 0;
  const i = defaultInputs(s); Object.assign(i.inv, inventory);
  return { s, i };
}
function full() {
  const s = defaultSettings(), i = defaultInputs(s);
  Object.assign(i.inv, inventory);
  Object.assign(i.plan, { heroicSpiritShard: 60, legendaryHeroShard: 200, meteoricIronCore: 27, exclusiveGearShard: 30 });
  Object.assign(i.daily, { daysRemaining: 7, heroicSpiritShard: 10, coinsBought: 60 });
  i.carnival = i.carnival.map(() => true);
  return { s, i };
}

describe('heroic trial engine', () => {
  it('1. inventory only', () => {
    const { s, i } = base(), r = simulate(i, s);
    expect(r.totalPoints).toBe(696300);
    expect(r.gapTo1M).toBe(303700);
  });
  it('2. full scenario', () => {
    const { s, i } = full(), r = simulate(i, s);
    expect(r.totalPoints).toBe(976700);
    expect(r.gapTo1M).toBe(23300);
    expect(r.totalUniversalShards).toBe(128);
    expect(r.leftoverCoins).toBe(0);
    expect(r.claimedMilestones).toHaveLength(8);
    expect(r.claimedMilestones[7].points).toBe(600000);
  });
  it('3. cascade: 47 more heroic shards trigger the 1,000,000 milestone', () => {
    const { s, i } = full(); i.plan.heroicSpiritShard += 47;
    const r = simulate(i, s);
    expect(r.claimedMilestones).toHaveLength(9);
    expect(r.milestoneCoins).toBe(2130);
    expect(r.totalUniversalShards).toBe(208);
    expect(r.totalPoints).toBeGreaterThan(1040000);
  });
  it('4. itemsNeeded(23300)', () => {
    const n = itemsNeeded(23300, defaultSettings());
    expect(n).toMatchObject({ heroicSpiritShard: 47, item200: 117, epicHeroShard: 1165, coins: 470 });
  });
  it('5. carnival', () => {
    const all = Array(75).fill(true) as boolean[];
    expect(carnival(all)).toMatchObject({ points: 750, coins: 250 });
    expect(carnival(all.map((_, k) => k < 20))).toMatchObject({ points: 200, coins: 45 });
  });
  it('minimalExtraShards counts the cascade', () => {
    const { s, i } = full(), n = minimalExtraShards(i, s);
    expect(n).toBeGreaterThan(0); expect(n).toBeLessThanOrEqual(47);
    expect(simulate(i, s, { extraPoints: n * 500 }).totalPoints).toBeGreaterThanOrEqual(1000000);
    expect(simulate(i, s, { extraPoints: (n - 1) * 500 }).totalPoints).toBeLessThan(1000000);
  });
  it('dailyTarget', () => {
    const { s, i } = base(); i.daily.daysRemaining = 7;
    expect(dailyTarget(i, s)).toEqual({ days: 7, pointsPerDay: Math.ceil(303700 / 7), shardsPerDay: Math.ceil(303700 / 7 / 500) });
  });
});

import { cleanSettings } from './state';
describe('pet essence rewards', () => {
  it('ascending milestone rewards', () => {
    expect(defaultSettings().milestones.map((m) => m.petEssence)).toEqual([10, 20, 50, 100, 130, 150, 200, 300, 500]);
  });
  it('old saves without pet essence get the defaults', () => {
    const old = defaultSettings(); old.milestones.forEach((m) => { m.petEssence = null; });
    expect(cleanSettings(old).milestones[4].petEssence).toBe(130);
  });
});
