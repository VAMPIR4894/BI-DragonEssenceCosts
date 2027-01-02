import { useState } from 'react';
import { fmt } from '../../shared/CalcKit';
import { MAX_OWNED, clamp } from '../../shared/CalcKit';
import { HEROES, IRON, N, P_N, ironRange, type UwState } from './engine';

const STARS = [0, 1, 2, 3, 4];

interface Props { s: UwState; setS: (f: (st: UwState) => UwState) => void; setP: (i: number, v: number) => void }

/** Same shape as the Gear star view, for all heroes together or one at a time. */
export default function StarView({ s, setS, setP }: Props) {
  const [all, setAll] = useState(true);
  const [i, setHero] = useState(0);
  const p = s.p[i], open = s.h[i] >= N;
  const left = s.p.reduce((a, v) => a + ironRange(v, P_N), 0), spent = s.p.reduce((a, v) => a + ironRange(0, v), 0);
  const doneBy = (k: number) => s.p.filter((v) => v > k).length; // heroes who have finished prong k

  return (
    <div className="ws uws">
      <div className="uws-views" role="group" aria-label="What to show">
        <button type="button" aria-pressed={all} onClick={() => setAll(true)}>All heroes</button>
        <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>Single hero</button>
        {!all && (
          <div className="uws-pick">
            <label>Hero
              <select value={i} onChange={(e) => setHero(Number(e.target.value))}>
                {s.p.map((v, k) => <option value={k} key={k}>Hero {k + 1} · {s.h[k] < N ? `locked, Lv ${s.h[k]} / ${N}` : v >= P_N ? '5★ maxed' : `${v} / ${P_N} prongs`}</option>)}
              </select>
            </label>
          </div>
        )}
        <div className="uws-actions">
          {all ? (
            <>
              <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map((_, k) => (st.h[k] >= N ? P_N : 0)) }))}>Max all unlocked</button>
              <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => 0) }))}>Clear all</button>
            </>
          ) : (
            <>
              <button className="mx" type="button" disabled={!open || p >= P_N} onClick={() => setP(i, P_N)}>Max Hero {i + 1}</button>
              <button className="mx ghost" type="button" disabled={!open || p <= 0} onClick={() => setP(i, 0)}>Clear Hero {i + 1}</button>
            </>
          )}
        </div>
      </div>

      <div className="uws-top">
        <div className="uws-totals" aria-live="polite">
          <div><b>{fmt(all ? left : ironRange(p, P_N))}</b><span>{all ? `iron left, all ${HEROES} heroes` : `iron left for Hero ${i + 1}`}</span></div>
          <div><b>{fmt(Math.max(0, (all ? left : ironRange(p, P_N)) - s.haveIron))}</b><span>still missing</span></div>
          <div><b>{fmt(all ? spent : ironRange(0, p))}</b><span>iron spent</span></div>
          <div><b>{all ? `${s.h.filter((l) => l >= N).length} / ${HEROES}` : `${p} / ${P_N}`}</b><span>{all ? 'heroes unlocked' : 'prongs done'}</span></div>
        </div>
        <label className="uws-owned">Meteoric Iron owned
          <input type="number" min={0} inputMode="numeric" value={s.haveIron} onChange={(e) => { const v = clamp(Math.floor(Number(e.target.value)) || 0, 0, MAX_OWNED); setS((st) => ({ ...st, haveIron: v })); }} />
        </label>
      </div>

      {all ? (
        <div className="uws-chart" role="img" aria-label={`Iron cost of each prong for all ${HEROES} heroes; the grey part is done`}>
          {IRON.map((cost, k) => (
            <span key={k} title={`${Math.floor(k / 5) + 1}★ prong ${(k % 5) + 1}: ${doneBy(k)} of ${HEROES} heroes done, ${fmt(cost * (HEROES - doneBy(k)))} iron left`}>
              <i style={{ height: (cost / Math.max(...IRON)) * 100 + '%' }}><em style={{ height: (doneBy(k) / HEROES) * 100 + '%' }} /></i>
            </span>
          ))}
        </div>
      ) : (
        <div className="uws-chart" role="group" aria-label={`Iron cost of each prong for Hero ${i + 1}. Choose a bar to set where you are.`}>
          {IRON.slice(0, P_N).map((cost, k) => (
            <button type="button" key={k} className={k < p ? 'done' : ''} disabled={!open} aria-pressed={k < p} title={`${Math.floor(k / 5) + 1}★ prong ${(k % 5) + 1}: ${cost} iron`}
              aria-label={`Hero ${i + 1}, ${Math.floor(k / 5) + 1} star prong ${(k % 5) + 1}, ${cost} iron`} onClick={() => setP(i, p === k + 1 ? k : k + 1)}>
              <i style={{ height: (cost / Math.max(...IRON)) * 100 + '%' }} />
            </button>
          ))}
        </div>
      )}
      <div className="uws-axis" aria-hidden="true">{STARS.map((x) => <span key={x}>{x + 1}★</span>)}</div>
      <p className="note">{all ? `Each bar is the iron cost of that prong; the grey part shows how many of the ${HEROES} heroes have done it.` : open ? 'Click a bar to set where you are (click the last done one to undo). Bar height is the iron cost of that prong.' : `Star upgrades unlock once Hero ${i + 1}'s unique weapon is level ${N}.`}</p>

      <div className="uws-tables">
        {STARS.map((x) => {
          const base = x * 5;
          return (
            <div className="uws-box" key={x}>
              {all ? (
                <table>
                  <caption>{x}★ → {x + 1}★</caption>
                  <thead><tr><th>Prong</th><th>Done</th><th>Iron left</th></tr></thead>
                  <tbody>
                    {STARS.map((k) => (
                      <tr key={k} className={doneBy(base + k) === HEROES ? 'off' : ''}><td>{k + 1}</td><td>{doneBy(base + k)} / {HEROES}</td><td>{fmt(IRON[base + k] * (HEROES - doneBy(base + k)))}</td></tr>
                    ))}
                    <tr className="sum"><td>Left</td><td colSpan={2}>{fmt(s.p.reduce((a, v) => a + (v >= base + 5 ? 0 : ironRange(Math.max(base, v), base + 5)), 0))}</td></tr>
                  </tbody>
                </table>
              ) : (
                <table>
                  <caption>{x}★ → {x + 1}★</caption>
                  <thead><tr><th>Prong</th><th>Iron</th><th>Total</th></tr></thead>
                  <tbody>
                    {STARS.map((k) => (
                      <tr key={k} className={base + k < p ? 'off' : ''}><td>{k + 1}{base + k < p ? ' ✓' : ''}</td><td>{fmt(IRON[base + k])}</td><td>{fmt(ironRange(base, base + k + 1))}</td></tr>
                    ))}
                    <tr className="sum"><td>Left</td><td colSpan={2}>{p >= base + 5 ? 'done' : fmt(ironRange(Math.max(base, p), base + 5))}</td></tr>
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
