import type { ReactNode } from 'react';
import { FactionsIcon, GearIcon, HomeIcon, InstituteIcon, RelicsIcon, SpiritsIcon, TrialIcon, WeaponsIcon } from '../shared/icons';

export interface CalcPage {
  /** React route (ported pages) or a static file under /public (not ported yet) */
  to: string;
  /** true once the page is a React route; false = still a legacy static page */
  ported: boolean;
  label: string;
  /** dock caption on phones */
  short: string;
  title: string;
  description: string;
  icon: ReactNode;
}

export const HOME_ICON = HomeIcon;

// Add a calculator here and it shows up in the dock and on the home page.
export const PAGES: CalcPage[] = [
  { to: '/bi', ported: true, label: 'Brilliance Institute', short: 'Institute', title: 'Brilliance Institute', description: 'Dragon Essence calculator: unlock T11 troops or hit the 70% Tier 2 target. Shows your DE bill and the cheapest next steps.',
    icon: InstituteIcon },
  { to: '/gear', ported: true, label: 'Legendary Gear', short: 'Gear', title: 'Legendary Gear', description: 'Runes to level gear up to 40, plus Gold Ingots, Runes and Stones to promote it to 5★.',
    icon: GearIcon },
  { to: '/factions', ported: true, label: 'Faction Costs', short: 'Factions', title: 'Faction Costs', description: "Track your heroes' stars, awakening and traits and see the hero shards, soul stones and diamonds left to max League, Horde and Nature.",
    icon: FactionsIcon },
  { to: '/uw', ported: true, label: 'Unique Weapons', short: 'Weapons', title: 'Unique Weapons', description: 'Track the unique weapon level of your 6 heroes and see how many UW shards you still need.',
    icon: WeaponsIcon },
  { to: '/relics', ported: true, label: 'Relics', short: 'Relics', title: 'Relics', description: 'Track the star upgrades of your 3 relics through the Gold, Red, Silver and Black tiers.',
    icon: RelicsIcon },
  { to: '/spirits', ported: true, label: 'Heroic Spirits', short: 'Spirits', title: 'Heroic Spirits', description: 'Track the level (0–100) of your heroic spirits and see the spirit shards you still need.',
    icon: SpiritsIcon },
  { to: '/trial', ported: true, label: 'Heroic Trial', short: 'Trial', title: 'Heroic Spirit Trial', description: 'Add up trial points, see the milestones you reach and what you still need for 1,000,000.',
    icon: TrialIcon }
];
