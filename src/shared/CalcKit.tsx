import { useRef, useState, type ReactNode } from 'react';
import { downloadSave, loadSave } from './saveFile';
import { makeShareUrl } from './usePersistentState';
import './calc.css';

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const toInt = (v: unknown): number => { const n = parseInt(String(v), 10); return isFinite(n) ? n : 0; };
export const fmt = (n: number): string => n.toLocaleString();
export const MAX_OWNED = 99999999;

export function useToast(): [ReactNode, (m: string, undo?: () => void) => void] {
  const [t, setT] = useState<{ msg: string; undo?: () => void } | null>(null), timer = useRef(0);
  const flash = (msg: string, undo?: () => void) => { setT({ msg, undo }); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setT(null), undo ? 5000 : 2200); };
  return [
    <div key="toast" className={'toast' + (t ? ' show' : '')} role="status">
      {t?.msg}{t?.undo && <button type="button" onClick={() => { t.undo?.(); setT(null); }}>Undo</button>}
    </div>,
    flash
  ];
}

const ICON = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export interface ToolbarLabels { share: string; download: string; load: string; reset: string }
const DEFAULT_LABELS: ToolbarLabels = { share: 'Share link', download: 'Download save', load: 'Load save', reset: 'Reset' };

/** Share link, Download/Load save (one file for every calculator) and Reset. */
export function Toolbar({ state, onReset, flash, labels = DEFAULT_LABELS }: { state: unknown; onReset: () => void; flash: (m: string) => void; labels?: ToolbarLabels }) {
  const file = useRef<HTMLInputElement>(null);
  const share = () => {
    const url = makeShareUrl(state);
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => flash('Share link copied.'), () => window.prompt('Copy this link:', url));
  };
  return (
    <div className="toolbar" role="group" aria-label="Share and save">
      <div className="tb-group">
        <button className="tb-btn" type="button" onClick={share}><svg {...ICON}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4" /></svg><span>{labels.share}</span></button>
        <button className="tb-btn" type="button" title="Download one save file for all calculators" onClick={() => { downloadSave(); flash('Save file downloaded.'); }}><svg {...ICON}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg><span>{labels.download}</span></button>
        <button className="tb-btn" type="button" title="Load a save file you downloaded earlier" onClick={() => file.current?.click()}><svg {...ICON}><path d="M12 16V5M7 9l5-5 5 5M5 20h14" /></svg><span>{labels.load}</span></button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
          if (await loadSave(f)) window.location.reload(); else flash("That file isn't a valid save.");
        }} />
      </div>
      <button className="tb-btn tb-reset" type="button" onClick={onReset}><svg {...ICON}><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg><span>{labels.reset}</span></button>
    </div>
  );
}

/** Page frame: title, subtitle, share/save toolbar, then the calculator. */
export function CalcPage({ title, subtitle, state, onReset, flash, toast, children, tabs }: {
  title: string; subtitle: string; state: unknown; onReset: () => void; flash: (m: string) => void; toast: ReactNode; children: ReactNode; tabs?: ReactNode;
}) {
  return (
    <div className="page calc">
      <div className="container">
        <h1>{title}</h1>
        <p className="small">{subtitle}</p>
        {tabs}
        <Toolbar state={state} flash={flash} onReset={() => { onReset(); flash('Reset.'); }} />
        <main>{children}</main>
      </div>
      {toast}
    </div>
  );
}

export function Tile({ k, v, sub }: { k: string; v: ReactNode; sub?: ReactNode }) {
  return <div className="tile"><div className="k">{k}</div><div className="v">{v}{sub ? <> <small>{sub}</small></> : null}</div></div>;
}

/** "Shards owned" tile: − / number / +. */
export function OwnedTile({ id, label, value, step, onChange }: { id: string; label: string; value: number; step: number; onChange: (v: number) => void }) {
  return (
    <div className="tile own">
      <label className="k" htmlFor={id}>{label}</label>
      <div className="stepper">
        <button className="nb minus" type="button" aria-label={'Lower ' + label} disabled={value <= 0} onClick={() => onChange(clamp(value - step, 0, MAX_OWNED))}>−</button>
        <input id={id} className="w" type="number" min={0} inputMode="numeric" value={value} onChange={(e) => onChange(clamp(toInt(e.target.value), 0, MAX_OWNED))} />
        <button className="nb plus" type="button" aria-label={'Raise ' + label} onClick={() => onChange(clamp(value + step, 0, MAX_OWNED))}>+</button>
      </div>
    </div>
  );
}

export function Bar({ pct }: { pct: number }) {
  return <div className="bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>;
}

/** Compact − / number / + control. */
export function Mini({ label, value, max, onChange, id }: { label: string; value: number; max: number; onChange: (v: number) => void; id?: string }) {
  return (
    <span className="mini">
      <button className="nb minus" type="button" aria-label={'Lower ' + label} disabled={value <= 0} onClick={() => onChange(clamp(value - 1, 0, max))}>−</button>
      <input id={id} type="number" min={0} max={max} inputMode="numeric" value={value} aria-label={label} onChange={(e) => onChange(clamp(toInt(e.target.value), 0, max))} />
      <button className="nb plus" type="button" aria-label={'Raise ' + label} disabled={value >= max} onClick={() => onChange(clamp(value + 1, 0, max))}>+</button>
    </span>
  );
}
