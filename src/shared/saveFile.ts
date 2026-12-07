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

/** Writes the saved stores into localStorage. Returns how many were restored (0 = not a valid save). */
export async function loadSave(file: File): Promise<number> {
  if (file.size > 1e6) return 0;
  try {
    const obj = JSON.parse(await file.text());
    let stores: Record<string, unknown> | null = null;
    if (obj && obj.app === 'thcalc' && obj.stores && typeof obj.stores === 'object') stores = obj.stores;
    else if (obj && obj.app === 'thcalc-bi-de' && obj.data) stores = { 'bi-de-calc-v1': obj.data };   // older BI-only files
    if (!stores) return 0;
    let n = 0;
    STORES.forEach((k) => { const v = stores![k]; if (v && typeof v === 'object') { localStorage.setItem(k, JSON.stringify(v)); n++; } });
    return n;
  } catch { return 0; }
}
