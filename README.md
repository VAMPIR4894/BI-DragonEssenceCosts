# THCalc (React)

TopHeroes calculators, rebuilt as a Vite + React + TypeScript app.

- `npm run dev` runs it locally, `npm test` runs the engine tests (Vitest), `npm run build` type-checks and builds to `dist/`.
- Ported to React so far: Home, Heroic Spirit Trial (`src/pages/trial`).
- Not ported yet: Brilliance Institute, Gear, Faction Costs, Unique Weapons, Relics, Heroic Spirits. They still run as the original static pages in `public/*.html` and are linked from the dock and home page, so the whole site works while pages move over one at a time.
- To add or move a page: add it to `src/app/pages.tsx` (dock and home card) and `src/app/App.tsx` (route), set `ported: true`, then delete its `public/*.html`.
- Saved data keeps the same localStorage keys as the old site (`src/shared/saveFile.ts` lists them), so Download/Load save files work in both.
- `vercel.json` rewrites unknown paths to `index.html` for the React routes; files with a dot (the legacy `.html` pages, assets) are served as-is.
