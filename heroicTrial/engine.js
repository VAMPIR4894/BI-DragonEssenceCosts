// Heroic Spirit Trial engine: pure functions, no DOM. Browser: window.HeroicTrialEngine. Node: require.
(function (root) {
  var D = typeof module === 'object' && module.exports ? require('./data.js') : root.HeroicTrialData;
  var num = function (v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; };

  function sumItems(counts, pts) {
    var t = 0;
    D.ITEM_KEYS.forEach(function (k) { t += Math.floor(num(counts && counts[k])) * num(pts[k]); });
    return t;
  }

  // done: array of 75 booleans. Returns carnival points, coins and which checkpoints are reached.
  function carnival(done, settings) {
    var n = 0; (done || []).forEach(function (d) { if (d) n++; });
    var points = n * D.CARNIVAL.pointsPerTask, taskCoins = n * D.CARNIVAL.coinsPerTask, cpCoins = 0;
    var checkpoints = D.CHECKPOINTS.map(function (c) {
      var reached = points >= c.points; if (reached) cpCoins += c.coins;
      return { points: c.points, coins: c.coins, item: c.item, reached: reached };
    });
    return { tasksDone: n, points: points, taskCoins: taskCoins, checkpointCoins: cpCoins, coins: taskCoins + cpCoins, checkpoints: checkpoints };
  }

  // opts.extraPoints / opts.extraCoins add one-off amounts (used by the "fewest extra items" search).
  function simulate(inputs, settings, opts) {
    opts = opts || {};
    var inv = inputs.inv || {}, plan = inputs.plan || {}, daily = inputs.daily || {};
    var pts = settings.points, days = Math.floor(num(daily.daysRemaining));
    var src = {
      base: num(inv.currentTrialPoints),
      inventory: sumItems(inv, pts),
      planned: sumItems(plan, pts),
      daily: Math.floor(num(daily.heroicSpiritShard)) * days * num(pts.heroicSpiritShard),
      extra: num(opts.extraPoints),
      coinsExchanged: 0,
      milestoneUniversal: 0
    };
    var car = carnival(inputs.carnival, settings);
    var coinsStart = Math.floor(num(inv.currentCoins)) + Math.floor(num(plan.coins)) + Math.floor(num(daily.coinsBought)) * days + num(opts.extraCoins) + (settings.includeCarnivalCoins ? car.coins : 0);
    var points = src.base + src.inventory + src.planned + src.daily + src.extra;
    var coins = coinsStart, claimed = [], claimedSet = {}, milestoneCoins = 0, universal = 0;
    var ms = settings.milestones.slice().sort(function (a, b) { return a.points - b.points; });
    var perShard = Math.max(1, Math.floor(num(settings.coinsPerShard)) || 10);
    var changed = true;
    while (changed) {
      changed = false;
      if (settings.exchangeCoins) {
        var shards = Math.floor(coins / perShard);
        if (shards > 0) { coins -= shards * perShard; var p = shards * num(pts.heroicSpiritShard); points += p; src.coinsExchanged += p; changed = true; }
      }
      for (var i = 0; i < ms.length; i++) {
        if (claimedSet[i] || points < ms[i].points) continue;
        claimedSet[i] = true; claimed.push(ms[i]);
        coins += num(ms[i].coins); milestoneCoins += num(ms[i].coins); universal += num(ms[i].universal);
        var up = num(ms[i].universal) * num(settings.universalShardPoints); points += up; src.milestoneUniversal += up;
        changed = true;
      }
    }
    var next = null;
    for (var j = 0; j < ms.length; j++) if (!claimedSet[j]) { next = ms[j]; break; }
    return {
      totalPoints: points, leftoverCoins: coins, claimedMilestones: claimed, claimedSet: claimedSet, sortedMilestones: ms,
      milestoneCoins: milestoneCoins, nextMilestone: next, gapToNext: next ? Math.max(0, next.points - points) : null,
      gapTo1M: Math.max(0, D.GOAL - points), totalCoinsEarned: coinsStart + milestoneCoins, totalUniversalShards: universal,
      breakdown: src, carnival: car
    };
  }

  // How many of each single item type would close `gap` points (ignoring cascades).
  function itemsNeeded(gap, settings) {
    gap = num(gap); var pts = settings.points, c = function (per) { return per > 0 ? Math.ceil(gap / per) : 0; };
    var shards = c(num(pts.heroicSpiritShard));
    return { heroicSpiritShard: shards, item200: c(200), epicHeroShard: c(num(pts.epicHeroShard)), diamondsFromPacks: c(num(pts.diamondsFromPacks)), coins: shards * Math.max(1, num(settings.coinsPerShard) || 10) };
  }

  // Fewest extra items worth `pointsPerItem` each that reach the target, counting milestone cascades (binary search; more points never hurts).
  function minimalExtraShards(inputs, settings, target, pointsPerItem) {
    target = target || D.GOAL; var per = pointsPerItem || num(settings.points.heroicSpiritShard) || 500;
    if (simulate(inputs, settings).totalPoints >= target) return 0;
    var lo = 0, hi = Math.ceil(target / per);
    while (lo < hi) {
      var mid = Math.floor((lo + hi) / 2);
      if (simulate(inputs, settings, { extraPoints: mid * per }).totalPoints >= target) hi = mid; else lo = mid + 1;
    }
    return lo;
  }

  function dailyTarget(inputs, settings) {
    var days = Math.floor(num(inputs.daily && inputs.daily.daysRemaining)), gap = simulate(inputs, settings).gapTo1M;
    if (days <= 0) return null;
    var perDay = gap / days;
    return { days: days, pointsPerDay: Math.ceil(perDay), shardsPerDay: Math.ceil(perDay / (num(settings.points.heroicSpiritShard) || 500)) };
  }

  var api = { simulate: simulate, carnival: carnival, itemsNeeded: itemsNeeded, minimalExtraShards: minimalExtraShards, dailyTarget: dailyTarget };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HeroicTrialEngine = api;
})(typeof self !== 'undefined' ? self : this);
