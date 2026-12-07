// Run with: node --test heroicTrial/
const test = require('node:test'), assert = require('node:assert/strict');
const D = require('./data.js'), E = require('./engine.js');

function base() {
  const s = D.defaultSettings(); s.exchangeCoins = false; s.includeCarnivalCoins = false; s.universalShardPoints = 0;
  const i = D.defaultInputs(s);
  Object.assign(i.inv, { heroicSpiritShard: 1018, exclusiveGearShard: 298, legendaryHeroShard: 500, epicHeroShard: 555, meteoricIronCore: 83 });
  return { s, i };
}
function full() {
  const s = D.defaultSettings(), i = D.defaultInputs(s);
  Object.assign(i.inv, { heroicSpiritShard: 1018, exclusiveGearShard: 298, legendaryHeroShard: 500, epicHeroShard: 555, meteoricIronCore: 83 });
  Object.assign(i.plan, { heroicSpiritShard: 60, legendaryHeroShard: 200, meteoricIronCore: 27, exclusiveGearShard: 30 });
  Object.assign(i.daily, { daysRemaining: 7, heroicSpiritShard: 10, coinsBought: 60 });
  i.carnival = i.carnival.map(() => true);
  return { s, i };
}

test('1. inventory only', () => {
  const { s, i } = base(), r = E.simulate(i, s);
  assert.equal(r.totalPoints, 696300);
  assert.equal(r.gapTo1M, 303700);
});

test('2. full scenario', () => {
  const { s, i } = full(), r = E.simulate(i, s);
  assert.equal(r.totalPoints, 976700);
  assert.equal(r.gapTo1M, 23300);
  assert.equal(r.totalUniversalShards, 128);
  assert.equal(r.leftoverCoins, 0);
  assert.equal(r.claimedMilestones.length, 8);
  assert.equal(r.claimedMilestones[7].points, 600000);
});

test('3. cascade: 47 more heroic shards trigger the 1,000,000 milestone', () => {
  const { s, i } = full(); i.plan.heroicSpiritShard += 47;
  const r = E.simulate(i, s);
  assert.equal(r.claimedMilestones.length, 9);
  assert.equal(r.milestoneCoins, 2130);
  assert.equal(r.totalUniversalShards, 208);
  assert.ok(r.totalPoints > 1040000, String(r.totalPoints));
});

test('4. itemsNeeded(23300)', () => {
  const n = E.itemsNeeded(23300, D.defaultSettings());
  assert.equal(n.heroicSpiritShard, 47);
  assert.equal(n.item200, 117);
  assert.equal(n.epicHeroShard, 1165);
  assert.equal(n.coins, 470);
});

test('5. carnival', () => {
  const s = D.defaultSettings(), all = Array(75).fill(true);
  let c = E.carnival(all, s);
  assert.equal(c.points, 750); assert.equal(c.coins, 250);
  c = E.carnival(all.map((_, k) => k < 20), s);
  assert.equal(c.points, 200); assert.equal(c.coins, 45);
});

test('minimalExtraShards counts the cascade', () => {
  const { s, i } = full();
  const n = E.minimalExtraShards(i, s, 1000000);
  assert.ok(n > 0 && n <= 47, 'n=' + n);
  assert.ok(E.simulate(i, s, { extraPoints: n * 500 }).totalPoints >= 1000000);
  assert.ok(E.simulate(i, s, { extraPoints: (n - 1) * 500 }).totalPoints < 1000000);
});

test('dailyTarget', () => {
  const { s, i } = base(); i.daily.daysRemaining = 7;
  const d = E.dailyTarget(i, s);
  assert.equal(d.pointsPerDay, Math.ceil(303700 / 7)); assert.equal(d.shardsPerDay, Math.ceil(303700 / 7 / 500));
});
