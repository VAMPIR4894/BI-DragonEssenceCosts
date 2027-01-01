import type { ReactNode } from 'react';

const svg = (p: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>
);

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

export const HOME_ICON = svg(<><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>);

// Add a calculator here and it shows up in the dock and on the home page.
export const PAGES: CalcPage[] = [
  { to: '/bi', ported: true, label: 'Brilliance Institute', short: 'Institute', title: 'Brilliance Institute', description: 'Dragon Essence calculator: unlock T11 troops or hit the 70% Tier 2 target. Shows your DE bill and the cheapest next steps.',
    icon: svg(<><line x1="3" x2="21" y1="22" y2="22" /><line x1="6" x2="6" y1="18" y2="11" /><line x1="10" x2="10" y1="18" y2="11" /><line x1="14" x2="14" y1="18" y2="11" /><line x1="18" x2="18" y1="18" y2="11" /><polygon points="12 2 20 7 4 7" /></>) },
  { to: '/gear', ported: true, label: 'Legendary Gear', short: 'Gear', title: 'Legendary Gear', description: 'Runes to level gear up to 40, plus Gold Ingots, Runes and Stones to promote it to 5★.',
    icon: svg(<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />) },
  { to: '/factions', ported: true, label: 'Faction Costs', short: 'Factions', title: 'Faction Costs', description: "Track your heroes' stars, awakening and traits and see the hero shards, soul stones and diamonds left to max League, Horde and Nature.",
    icon: svg(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750" /></>) },
  { to: '/uw', ported: true, label: 'Unique Weapons', short: 'Weapons', title: 'Unique Weapons', description: 'Track the unique weapon level of your 6 heroes and see how many UW shards you still need.',
    icon: svg(<><path d="M14.5 17.5 3 6V3h3l11.5 11.5" /><path d="m13 19 6-6" /><path d="M16 16l4 4" /><path d="M19 21l2-2" /><path d="M20 4l.5 1.5L22 6l-1.5.5L20 8l-.5-1.5L18 6l1.5-.5z" /></>) },
  { to: '/relics', ported: true, label: 'Relics', short: 'Relics', title: 'Relics', description: 'Track the star upgrades of your 3 relics through the Gold, Red, Silver and Black tiers.',
    icon: svg(<><path d="M6 3h12l4 6-10 13L2 9Z" /><path d="M11 3 8 9l4 13 4-13-3-6" /><path d="M2 9h20" /></>) },
  { to: '/spirits', ported: true, label: 'Heroic Spirits', short: 'Spirits', title: 'Heroic Spirits', description: 'Track the level (0–100) of your heroic spirits and see the spirit shards you still need.',
    icon: svg(<><path d="M12 2c4 0 7 3 7 7v11l-3-2-2 2-2-2-2 2-2-2-3 2V9c0-4 3-7 7-7Z" /><circle cx="9.5" cy="10" r="1" /><circle cx="14.5" cy="10" r="1" /></>) },
  { to: '/trial', ported: true, label: 'Heroic Trial', short: 'Trial', title: 'Heroic Spirit Trial', description: 'Add up trial points, see the milestones you reach and what you still need for 1,000,000.',
    icon: svg(<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 2 2 0-3-1-5 1-8Z" />) }
];
