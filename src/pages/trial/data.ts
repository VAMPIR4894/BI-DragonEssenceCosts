// Heroic Spirit Trial: event data and defaults.
export const ITEMS = [
  ['heroicSpiritShard', 'Heroic Spirit Shards'],
  ['exclusiveGearShard', 'Exclusive gear (UW) shards'],
  ['meteoricIronCore', 'Meteoric Iron cores'],
  ['mythicHeroShard', 'Mythic hero shards'],
  ['legendaryHeroShard', 'Legendary hero shards'],
  ['epicHeroShard', 'Epic hero shards'],
  ['diamondsFromPacks', 'Diamonds from packs']
] as const;
export type ItemKey = (typeof ITEMS)[number][0];
export const ITEM_KEYS: ItemKey[] = ITEMS.map((i) => i[0]);

export interface Milestone { points: number; coins: number; universal: number; petEssence: number | null }
export interface Settings {
  points: Record<ItemKey, number>;
  milestones: Milestone[];
  coinsPerShard: number;
  exchangeCoins: boolean;
  universalShardPoints: number;
  includeCarnivalCoins: boolean;
  eventDays: number;
}
export interface Inputs {
  inv: Record<ItemKey, number> & { currentCoins: number; currentTrialPoints: number };
  plan: Record<ItemKey, number> & { coins: number };
  daily: { daysRemaining: number; heroicSpiritShard: number; coinsBought: number };
  carnival: boolean[];
}

const POINTS: Record<ItemKey, number> = { heroicSpiritShard: 500, exclusiveGearShard: 200, meteoricIronCore: 200, mythicHeroShard: 200, legendaryHeroShard: 200, epicHeroShard: 20, diamondsFromPacks: 5 };

// trial points -> Blue Flame Coins, Universal Heroic Spirit Shards, Pet Essence.
const MILESTONES: Milestone[] = ([
  [4000, 10, 1, 10], [20000, 20, 2, 20], [40000, 50, 5, 50], [80000, 100, 10, 100], [120000, 150, 15, 130],
  [200000, 200, 15, 150], [400000, 300, 30, 200], [600000, 500, 50, 300], [1000000, 800, 80, 500]
] as const).map(([points, coins, universal, petEssence]) => ({ points, coins, universal, petEssence }));

export interface CarnivalCategory { name: string; tiers: number[] }
// 5 days x (3 categories x 5 tiers). Task index = day * 15 + category * 5 + tier.
export const DAYS: CarnivalCategory[][] = ([
  [['Total login days', [1, 2, 3, 4, 5]], ['Complete Bounty Quests', [15, 30, 45, 70, 100]], ['Gather minutes in total', [60, 120, 180, 300, 600]]],
  [['Challenge Ranked Match times', [5, 10, 15, 20, 25]], ['Dispatch Carriage times', [4, 8, 12, 16, 20]], ['Attack World Boss times', [3, 6, 9, 12, 15]]],
  [['Use Construction Speed-up minutes', [100, 200, 500, 1000, 3000]], ['Use Research Speed-up minutes', [100, 200, 500, 1000, 3000]], ['Spend Diamonds in total', [500, 1000, 1500, 2000, 2500]]],
  [['Kill Mob times', [10, 20, 30, 40, 50]], ['Initiate rallies and win', [3, 6, 9, 12, 15]], ['Guild Donation times', [20, 40, 60, 80, 100]]],
  [['Recruit Hero times', [10, 20, 30, 40, 50]], ['Train Soldiers in total', [50, 100, 300, 600, 1200]], ['Use Stamina', [100, 200, 300, 400, 500]]]
] as unknown as [string, number[]][][]).map((cats) => cats.map(([name, tiers]) => ({ name, tiers })));

export const CARNIVAL = { coinsPerTask: 1, pointsPerTask: 10, taskCount: 75 };
// carnival points -> reward. coins: 0 means the reward is another item.
export const CHECKPOINTS = [
  { points: 100, coins: 0, item: 'Other item (unknown)' }, { points: 200, coins: 25, item: '' },
  { points: 300, coins: 0, item: 'Other item (box x5)' }, { points: 400, coins: 50, item: '' },
  { points: 500, coins: 0, item: 'Other item (star x10)' }, { points: 600, coins: 100, item: '' }
];
export const GOAL = 1_000_000;

export function defaultSettings(): Settings {
  return { points: { ...POINTS }, milestones: MILESTONES.map((m) => ({ ...m })), coinsPerShard: 10, exchangeCoins: true, universalShardPoints: 500, includeCarnivalCoins: true, eventDays: 5 };
}
function zeroItems(): Record<ItemKey, number> {
  return Object.fromEntries(ITEM_KEYS.map((k) => [k, 0])) as Record<ItemKey, number>;
}
export function defaultInputs(settings?: Pick<Settings, 'eventDays'>): Inputs {
  return {
    inv: { ...zeroItems(), currentCoins: 0, currentTrialPoints: 0 },
    plan: { ...zeroItems(), coins: 0 },
    daily: { daysRemaining: settings?.eventDays ?? 5, heroicSpiritShard: 0, coinsBought: 0 },
    carnival: Array.from({ length: CARNIVAL.taskCount }, () => false)
  };
}
