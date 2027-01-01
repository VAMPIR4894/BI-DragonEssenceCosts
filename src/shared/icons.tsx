import type { ReactNode } from 'react';

// One icon family: 24px grid, art inside 3–21, 1.7 round stroke,
// and a soft fill on each icon's main shape so they carry equal weight.
const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
);
const soft = { fill: 'currentColor', fillOpacity: 0.2 } as const;
const solid = { fill: 'currentColor', stroke: 'none' } as const;

export const HomeIcon = icon(<>
  <path {...soft} d="M4 10.5 12 4l8 6.500V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
  <path d="M9.500 20v-4.500a2.500 2.500 0 0 1 5 0V20" />
</>);

export const InstituteIcon = icon(<>
  <path {...soft} d="M12 3.500 20.500 8v1.500h-17V8Z" />
  <path d="M6 12.500v5M10 12.500v5M14 12.500v5M18 12.500v5M3.500 20.500h17" />
</>);

export const GearIcon = icon(<>
  <path {...soft} d="M12 3c2.300 1.700 4.800 2.600 7.500 2.800V12c0 4.500-3 7.400-7.500 9-4.500-1.600-7.500-4.500-7.500-9V5.800C7.200 5.600 9.700 4.700 12 3Z" />
  <path d="m8.800 13 3.200-3 3.200 3" />
</>);

export const FactionsIcon = icon(<>
  <circle {...soft} cx="9" cy="8" r="3.500" />
  <path {...soft} d="M3 20v-.500a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v.500" />
  <path d="M15.500 4.700a3.500 3.500 0 0 1 0 6.600M17.500 14.800a5 5 0 0 1 3.500 4.700v.500" />
</>);

export const WeaponsIcon = icon(<>
  <path {...soft} d="M3.500 3.500H7L17 13.500 13.500 17 3.500 7Z" />
  <path d="m11.500 19 7.500-7.500M15.500 15.500 20 20" />
  <path {...solid} d="M18 2.800 18.900 5.100 21.200 6 18.900 6.900 18 9.200 17.100 6.900 14.800 6 17.100 5.100Z" />
</>);

export const RelicsIcon = icon(<>
  <path {...soft} d="M7 4h10l4 5.500L12 20.500 3 9.500Z" />
  <path d="M3 9.500h18M9.500 4 8 9.500l4 11 4-11L14.500 4" />
</>);

export const SpiritsIcon = icon(<>
  <path {...soft} d="M12 3a7.500 7.500 0 0 1 7.500 7.500V21L17 19.200 14.500 21 12 19.200 9.500 21 7 19.200 4.500 21V10.500A7.500 7.500 0 0 1 12 3Z" />
  <circle {...solid} cx="9.300" cy="11" r="1.400" />
  <circle {...solid} cx="14.700" cy="11" r="1.400" />
</>);

export const TrialIcon = icon(<>
  <path {...soft} d="M12.500 3c.500 3.800 6.500 5.800 6.500 11.500a7 7 0 0 1-14 0c0-3 1.700-4.800 3-6.500.300 1.500 1 2.500 2.200 2.800C9.800 7.800 10.500 5 12.500 3Z" />
  <path d="M12 21c-1.700 0-3-1.200-3-2.900 0-1.900 1.900-2.800 3-4.600 1.100 1.800 3 2.700 3 4.600 0 1.700-1.300 2.900-3 2.900Z" />
</>);

export const ShareIcon = icon(<>
  <circle {...soft} cx="17.500" cy="5.500" r="2.500" />
  <circle {...soft} cx="6.500" cy="12" r="2.500" />
  <circle {...soft} cx="17.500" cy="18.500" r="2.500" />
  <path d="m8.700 10.700 6.600-3.900M8.700 13.300l6.600 3.900" />
</>);

export const DownloadIcon = icon(<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M4 15.500V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.500" />);

export const UploadIcon = icon(<path d="M12 15V4M7.500 8.500 12 4l4.500 4.500M4 15.500V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.500" />);

export const ResetIcon = icon(<path d="M4 12a8 8 0 1 0 2.600-5.900L4 8.500M4 4v4.500h4.500" />);

export const StarIcon = icon(
  <path {...soft} d="m12 3.500 2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800-4.300-4.100 5.900-.900Z" />
);

export const MenuIcon = icon(<path d="m9 5 7 7-7 7" />);
