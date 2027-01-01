// One JSON save file for every calculator (no accounts). Add a new calculator's localStorage key to STORES.
export const STORES = ['bi-de-calc-v1', 'gear-calc-v1', 'factions-calc-v1', 'uw-calc-v1', 'relics-calc-v1', 'spirits-calc-v1', 'heroicTrialTracker.v1'];

export function downloadSave(): void {
  const stores: Record<string, unknown> = {};
  STORES.forEach((k) => { try { const raw = localStorage.getItem(k); if (raw) stores[k] = JSON.parse(raw); } catch { /* ignore */ } });
  const payload = { app: 'thcalc', version: 2, savedAt: new Date().toISOString(), stores };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  a.download = 'thcalc-save-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Loads a save file, asking before it replaces anything. Returns how many calculators were restored, 0 for an invalid file, or null if cancelled. */
export async function loadSave(file: File): Promise<number | null> {
  if (file.size > 1e6) return 0;
  try {
    const obj = JSON.parse(await file.text());
    let stores: Record<string, unknown> | null = null;
    if (obj && obj.app === 'thcalc' && obj.stores && typeof obj.stores === 'object') stores = obj.stores;
    else if (obj && obj.app === 'thcalc-bi-de' && obj.data) stores = { 'bi-de-calc-v1': obj.data };   // older BI-only files
    else if (obj && obj.app === 'heroicTrialTracker' && obj.state?.scen) stores = { 'heroicTrialTracker.v1': obj.state };   // older Trial exports
    if (!stores) return 0;
    const found = STORES.filter((k) => { const v = stores![k]; return v && typeof v === 'object' && !Array.isArray(v); });
    if (!found.length) return 0;
    const replaced = found.filter((k) => localStorage.getItem(k) !== null).length;
    if (replaced && !window.confirm(`Loading this file replaces your saved progress in ${replaced} calculator${replaced === 1 ? '' : 's'}. Continue?`)) return null;
    found.forEach((k) => localStorage.setItem(k, JSON.stringify(stores![k])));
    return found.length;
  } catch { return 0; }
}
