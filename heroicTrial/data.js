// Heroic Spirit Trial: event data and defaults. Works in the browser (window.HeroicTrialData) and in Node (require).
(function (root) {
  var ITEMS = [
    ['heroicSpiritShard', 'Heroic Spirit Shards'],
    ['exclusiveGearShard', 'Exclusive gear (UW) shards'],
    ['meteoricIronCore', 'Meteoric Iron cores'],
    ['mythicHeroShard', 'Mythic hero shards'],
    ['legendaryHeroShard', 'Legendary hero shards'],
    ['epicHeroShard', 'Epic hero shards'],
    ['diamondsFromPacks', 'Diamonds from packs']
  ];
  var ITEM_KEYS = ITEMS.map(function (i) { return i[0]; });

  var POINTS = { heroicSpiritShard: 500, exclusiveGearShard: 200, meteoricIronCore: 200, mythicHeroShard: 200, legendaryHeroShard: 200, epicHeroShard: 20, diamondsFromPacks: 5 };

  // trial points -> Blue Flame Coins, Universal Heroic Spirit Shards. petEssence is unknown (null) until you fill it in.
  var MILESTONES = [
    [4000, 10, 1], [20000, 20, 2], [40000, 50, 5], [80000, 100, 10], [120000, 150, 15],
    [200000, 200, 15], [400000, 300, 30], [600000, 500, 50], [1000000, 800, 80]
  ].map(function (m) { return { points: m[0], coins: m[1], universal: m[2], petEssence: null }; });

  // Blue Flame Coin Carnival: 5 days x (3 categories x 5 tiers). Task index = day * 15 + category * 5 + tier.
  var DAYS = [
    [['Total login days', [1, 2, 3, 4, 5]], ['Complete Bounty Quests', [15, 30, 45, 70, 100]], ['Gather minutes in total', [60, 120, 180, 300, 600]]],
    [['Challenge Ranked Match times', [5, 10, 15, 20, 25]], ['Dispatch Carriage times', [4, 8, 12, 16, 20]], ['Attack World Boss times', [3, 6, 9, 12, 15]]],
    [['Use Construction Speed-up minutes', [100, 200, 500, 1000, 3000]], ['Use Research Speed-up minutes', [100, 200, 500, 1000, 3000]], ['Spend Diamonds in total', [500, 1000, 1500, 2000, 2500]]],
    [['Kill Mob times', [10, 20, 30, 40, 50]], ['Initiate rallies and win', [3, 6, 9, 12, 15]], ['Guild Donation times', [20, 40, 60, 80, 100]]],
    [['Recruit Hero times', [10, 20, 30, 40, 50]], ['Train Soldiers in total', [50, 100, 300, 600, 1200]], ['Use Stamina', [100, 200, 300, 400, 500]]]
  ].map(function (cats) { return cats.map(function (c) { return { name: c[0], tiers: c[1] }; }); });

  var CARNIVAL = { coinsPerTask: 1, pointsPerTask: 10, taskCount: 75 };
  // carnival points -> reward. coins: 0 means the reward is another item.
  var CHECKPOINTS = [
    { points: 100, coins: 0, item: 'Other item (unknown)' }, { points: 200, coins: 25, item: '' },
    { points: 300, coins: 0, item: 'Other item (box x5)' }, { points: 400, coins: 50, item: '' },
    { points: 500, coins: 0, item: 'Other item (star x10)' }, { points: 600, coins: 100, item: '' }
  ];

  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function defaultSettings() {
    return { points: clone(POINTS), milestones: clone(MILESTONES), coinsPerShard: 10, exchangeCoins: true, universalShardPoints: 500, includeCarnivalCoins: true, eventDays: 7 };
  }
  function zeroItems() { var o = {}; ITEM_KEYS.forEach(function (k) { o[k] = 0; }); return o; }
  function defaultInputs(settings) {
    var inv = zeroItems(); inv.currentCoins = 0; inv.currentTrialPoints = 0;
    var plan = zeroItems(); plan.coins = 0;
    var carnival = []; for (var i = 0; i < CARNIVAL.taskCount; i++) carnival.push(false);
    return { inv: inv, plan: plan, daily: { daysRemaining: (settings && settings.eventDays) || 7, heroicSpiritShard: 0, coinsBought: 0 }, carnival: carnival };
  }

  var api = { ITEMS: ITEMS, ITEM_KEYS: ITEM_KEYS, POINTS: POINTS, MILESTONES: MILESTONES, DAYS: DAYS, CARNIVAL: CARNIVAL, CHECKPOINTS: CHECKPOINTS, GOAL: 1000000, defaultSettings: defaultSettings, defaultInputs: defaultInputs };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HeroicTrialData = api;
})(typeof self !== 'undefined' ? self : this);
