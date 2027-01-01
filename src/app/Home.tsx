import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { PAGES } from './pages';
import { DownloadIcon, UploadIcon } from '../shared/icons';
import { downloadSave, loadSave } from '../shared/saveFile';
import '../pages/home.css';

// Bento order, biggest first. Anything new in PAGES needs adding here.
const ORDER = ['/factions', '/bi', '/trial', '/gear', '/uw', '/relics', '/spirits'];

// Soft light that follows the mouse across a tile
const glow = (e: PointerEvent) => {
  const t = (e.target as Element).closest<HTMLElement>('.tile');
  if (!t) return;
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', e.clientX - r.left + 'px');
  t.style.setProperty('--my', e.clientY - r.top + 'px');
};

export default function Home() {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };
  return (
    <div className="page home">
      <div className="container">
        <h1>Calculators</h1>
        <div className="save-row">
          <p>Pick one to get started.</p>
          <button type="button" title="One save file for all calculators" onClick={() => { downloadSave(); flash('Save file downloaded.'); }}>{DownloadIcon}<span>Download save (all calculators)</span></button>
          <button type="button" onClick={() => file.current?.click()}>{UploadIcon}<span>Load save</span></button>
          <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
            const n = await loadSave(f); if (n !== null) flash(n ? 'Save loaded. Open a calculator to see it.' : "That file isn't a valid save.");
          }} />
        </div>
        {msg && <p className="small" role="status">{msg}</p>}
        <div className="bento" onPointerMove={glow}>
          {ORDER.map((to) => {
            const p = PAGES.find((x) => x.to === to)!;
            const inner = <><span className="art" aria-hidden="true">{p.icon}</span><span className="ic">{p.icon}</span><span className="txt"><span className="t">{p.title}</span><span className="d">{p.description}</span></span></>;
            return p.ported ? <Link key={to} className={'tile t-' + to.slice(1)} to={to}>{inner}</Link> : <a key={to} className={'tile t-' + to.slice(1)} href={to}>{inner}</a>;
          })}
          <div className="tile soon"><span className="txt"><span className="t">More coming</span><span className="d">Pet food, skillbooks, castle and more.</span></span></div>
        </div>
      </div>
    </div>
  );
}
