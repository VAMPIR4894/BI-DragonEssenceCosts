import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAGES } from './pages';
import { downloadSave, loadSave } from '../shared/saveFile';
import '../pages/home.css';

export default function Home() {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };
  return (
    <div className="page home">
      <div className="container">
        <h1>Calculators</h1>
        <p className="small">Pick one to get started.</p>
        <div className="grid">
          {PAGES.map((p) => {
            const inner = <><span className="ic">{p.icon}</span><span className="t">{p.title}</span><span className="d">{p.description}</span></>;
            return p.ported ? <Link key={p.to} className="card" to={p.to}>{inner}</Link> : <a key={p.to} className="card" href={p.to}>{inner}</a>;
          })}
          <div className="card soon"><span className="t">More coming</span><span className="d">Pet food, skillbooks, castle and more.</span></div>
        </div>
        <div className="save-row">
          <button className="secondary" type="button" onClick={() => { downloadSave(); flash('Save file downloaded.'); }}>Download save (all calculators)</button>
          <button className="secondary" type="button" onClick={() => file.current?.click()}>Load save</button>
          <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
            const n = await loadSave(f); if (n !== null) flash(n ? 'Save loaded. Open a calculator to see it.' : "That file isn't a valid save.");
          }} />
        </div>
        {msg && <p className="small" role="status">{msg}</p>}
      </div>
    </div>
  );
}
