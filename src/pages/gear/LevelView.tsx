import { Fragment, useState } from 'react';
import { MAXLV, lvCost, type GearState } from './engine';
import './level.css';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
/** Runes for one piece to go from level a to level b. */
const span = (a: number, b: number) => { let t = 0; for (let l = a + 1; l <= b; l++) t += lvCost(l); return t; };
const STAGES = Array.from({ length: MAXLV / 4 }, (_, i) => ({ from: i * 4 + 1, to: i * 4 + 4 }));
const LEVELS = Array.from({ length: MAXLV }, (_, i) => i + 1);

/** An underlined number you can type into. */
export function Value({ label, value, onChange, wide }: { label: string; value: number; onChange: (v: number) => void; wide?: boolean }) {
  const [txt, setTxt] = useState<string | null>(null);
  return (
    <input className={'v' + (wide ? ' wide' : '')} type="text" inputMode="numeric" aria-label={label} value={txt ?? value}
      onFocus={(e) => e.target.select()} onBlur={() => setTxt(null)}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
        if (d) { e.preventDefault(); setTxt(null); onChange(value + d); }
      }}
      onChange={(e) => { const t = e.target.value.replace(/\D/g, '').slice(0, 8); setTxt(t); if (t) onChange(parseInt(t, 10)); }} />
  );
}

interface Props { s: GearState; set: (f: (g: GearState) => GearState) => void }

export default function LevelView({ s, set }: Props) {
  const { c, t, have = 0 } = s.lv, n = s.pieces;
  const [open, setOpen] = useState<number | null>(null);
  const lv = (k: 'c' | 't' | 'have', v: number) => set((g) => ({ ...g, lv: { ...g.lv, [k]: v } }));
  const total = span(c, t) * n;
  let reach = c;
  while (reach < t && span(c, reach + 1) * n <= have) reach++;

  return (
    <div className="lvx">
      <div className="main-col">
      <div className="head">
        <div aria-live="polite">
          <div className="total">{fmt(total)}</div>
          <div className="dim">{total ? 'runes to reach level ' + t : 'Nothing left to upgrade'}</div>
        </div>
        <div className="controls">
          <div>From level <button type="button" aria-label="Lower current level" disabled={c <= 0} onClick={() => lv('c', c - 1)}>−</button>
            <Value label="Current level" value={c} onChange={(v) => lv('c', v)} />
            <button type="button" aria-label="Raise current level" disabled={c >= MAXLV} onClick={() => lv('c', c + 1)}>+</button>
            {' '}to <Value label="Goal level" value={t} onChange={(v) => lv('t', v)} /></div>
          <div>Gear pieces <Value label="Number of gear pieces" value={n} onChange={(v) => set((g) => ({ ...g, pieces: v }))} /></div>
        </div>
      </div>

      <div className="chart" role="group" aria-label="Cost of each level. Choose a bar to set your current level.">
        {LEVELS.map((l) => (
          <button type="button" key={l} className={l <= c ? 'done' : l <= reach ? 'can' : l <= t ? 'todo' : 'past'}
            title={`Level ${l}: ${fmt(lvCost(l) * n)} runes`} aria-label={`Set current level to ${l}`} onClick={() => lv('c', l)}>
            <i style={{ height: (lvCost(l) / lvCost(MAXLV)) * 100 + '%' }} />
          </button>
        ))}
      </div>
      <div className="axis" aria-hidden="true"><span>Level 1</span><span>10</span><span>20</span><span>30</span><span>40</span></div>

      <p className="budget">With <Value wide label="Runes you have" value={have} onChange={(v) => lv('have', v)} /> runes you can reach <b>level {reach}</b>
        {reach < t ? <>, with {fmt(have - span(c, reach) * n)} left over. Level {reach + 1} needs {fmt(span(c, reach + 1) * n - have)} more.</> : '.'}</p>

      </div>

      <div className="side-col">
      <table>
        <thead><tr><th>Levels</th><th>Per level</th><th>Left in stage</th><th>Total from now</th></tr></thead>
        <tbody>
          {STAGES.map(({ from, to }) => {
            const end = Math.min(to, t), left = end > c ? span(Math.max(c, from - 1), end) * n : 0, isOpen = open === from;
            return (
              <Fragment key={from}>
                <tr className={left ? '' : 'off'}>
                  <td><button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : from)}>{from}–{to}</button></td>
                  <td>{fmt(lvCost(from) * n)}</td>
                  <td>{left ? fmt(left) : to <= c ? 'done' : 'past goal'}</td>
                  <td>{left ? fmt(span(c, end) * n) : ''}</td>
                </tr>
                {isOpen && LEVELS.slice(from - 1, to).map((l) => (
                  <tr key={l} className={'one' + (l <= c || l > t ? ' off' : '')}>
                    <td>Level {l}</td><td>{fmt(lvCost(l) * n)}</td><td>{l <= c ? 'done' : l > t ? 'past goal' : ''}</td><td>{l > c && l <= t ? fmt(span(c, l) * n) : ''}</td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {n > 1 && <p className="dim">All figures are for {n} pieces.</p>}
      <p className="dim">Open a stage to see each level.</p>
      </div>
    </div>
  );
}
