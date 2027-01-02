import { useState } from 'react';
import { CalcPage, MAX_OWNED, clamp, fmt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { COST, N, PRONGS_PER_STAR, RELICS, STORAGE_KEY, TIERS, TOTAL, cleanState, range, type RelicsState } from './engine';
import '../uw/uw.css';
import './relics.css';

const STARS = [0, 1, 2, 3, 4];
const PER_TIER = PRONGS_PER_STAR * 5;
const MAX_COST = Math.max(...COST);
/** "Gold star 2, prong 3" for prong index k */
const where = (k: number) => `${TIERS[Math.floor(k / PER_TIER)].name} star ${Math.floor((k % PER_TIER) / PRONGS_PER_STAR) + 1}, prong ${(k % PRONGS_PER_STAR) + 1}`;

export default function RelicsPage() {
  const [s, setS] = usePersistentState<RelicsState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const [all, setAll] = useState(true);
  const [i, setRelic] = useState(0);
  const setP = (r: number, v: number) => setS((st) => ({ ...st, p: st.p.map((x, k) => (k === r ? Math.max(0, Math.min(N, v)) : x)) }));

  const p = s.p[i];
  const left = s.p.reduce((a, v) => a + range(v, N), 0), spent = TOTAL * RELICS - left, maxed = s.p.filter((v) => v >= N).length;
  const shownLeft = all ? left : range(p, N);
  /** Shards still needed for prongs a..b-1, for the relics on show */
  const need = (a: number, b: number) => (all ? s.p : [p]).reduce((x, v) => x + range(Math.max(a, Math.min(v, b)), b), 0);

  return (
    <CalcPage open title="Relics" subtitle="Track the star upgrades of your 3 relics (Gold, Red, Silver and Black tiers) and see the relic shards left."
      state={s} onReset={() => { const prev = s; setS(cleanState(undefined)); return () => setS(prev); }} flash={flash} toast={toast}>
      <div className="ws uws rl">
        <div className="uws-views" role="group" aria-label="What to show">
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>All relics</button>
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>Single relic</button>
          {!all && (
            <div className="uws-pick">
              <label>Relic
                <select value={i} onChange={(e) => setRelic(Number(e.target.value))}>
                  {s.p.map((v, k) => <option value={k} key={k}>Relic {k + 1} · {v >= N ? 'maxed' : `${v} / ${N} prongs`}</option>)}
                </select>
              </label>
            </div>
          )}
          <div className="uws-actions">
            {all ? (
              <>
                <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => N) }))}>Max all</button>
                <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => 0) }))}>Clear all</button>
              </>
            ) : (
              <>
                <button className="mx" type="button" disabled={p >= N} onClick={() => setP(i, N)}>Max Relic {i + 1}</button>
                <button className="mx ghost" type="button" disabled={p <= 0} onClick={() => setP(i, 0)}>Clear Relic {i + 1}</button>
              </>
            )}
          </div>
        </div>

        <div className="uws-top">
          <div className="uws-totals" aria-live="polite">
            <div><b>{fmt(shownLeft)}</b><span>{all ? `relic shards left, all ${RELICS} relics` : `relic shards left for Relic ${i + 1}`}</span></div>
            <div><b>{fmt(Math.max(0, shownLeft - s.have))}</b><span>still missing</span></div>
            <div><b>{fmt(all ? spent : range(0, p))}</b><span>relic shards spent</span></div>
            <div><b>{all ? `${maxed} / ${RELICS}` : `${p} / ${N}`}</b><span>{all ? 'relics maxed' : 'prongs done'}</span></div>
          </div>
          <label className="uws-owned">Relic shards owned
            <input type="number" min={0} inputMode="numeric" value={s.have} onChange={(e) => { const v = clamp(Math.floor(Number(e.target.value)) || 0, 0, MAX_OWNED); setS((st) => ({ ...st, have: v })); }} />
          </label>
        </div>

        <div className="rl-graph">
          {TIERS.map((t, ti) => {
            const from = ti * PER_TIER, to = from + PER_TIER, each = all ? RELICS : 1;
            const rest = need(from, to), pct = Math.round((1 - rest / (range(from, to) * each)) * 100);
            return (
              <div className={'rl-tier t' + ti} key={t.name}>
                <div className="rl-head">
                  <svg viewBox="0 0 86 86" aria-hidden="true">
                    <circle cx="43" cy="43" r="36" className="track" />
                    <circle cx="43" cy="43" r="36" className="fill" strokeDasharray={`${pct * 2.262} 227`} transform="rotate(-90 43 43)" />
                    <text x="43" y="49" textAnchor="middle">{pct}%</text>
                  </svg>
                  <div><b>{t.name}</b><span>{rest ? `${fmt(rest)} left` : 'done'}</span></div>
                </div>
                <div className="rl-bars">
                  {STARS.map((st) => {
                    const base = from + st * PRONGS_PER_STAR, end = base + PRONGS_PER_STAR, cost = range(base, end);
                    const done = 1 - need(base, end) / (cost * each);
                    const label = `${t.name} star ${st + 1}: ${fmt(need(base, end))} of ${fmt(cost * each)} shards left`;
                    const bar = <i style={{ height: (cost / (MAX_COST * PRONGS_PER_STAR)) * 100 + '%' }}><em style={{ height: done * 100 + '%' }} /></i>;
                    return (
                      <div className="rl-col" key={st}>
                        {all
                          ? <div className="rl-bar" title={label}>{bar}</div>
                          : <button type="button" className="rl-bar" title={label} aria-label={`Relic ${i + 1}: set progress to ${t.name} star ${st + 1}. ${label}`} onClick={() => setP(i, p === end ? base : end)}>{bar}</button>}
                        <small>{st + 1}★</small>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <p className="note">{all ? `Each bar is one star; the grey part is done across your ${RELICS} relics.` : 'Grey is done. Click a bar to finish that star (click again to undo it), or set single prongs in the tables.'}</p>

        <div className="uws-tables">
          {TIERS.map((t, ti) => (
            <div className={'uws-box t' + ti} key={t.name}>
              <table>
                <caption>{t.name} stars</caption>
                <thead><tr><th>Star</th>{all ? <th>Done</th> : <th>Prongs</th>}<th>Cost</th><th>Left</th></tr></thead>
                <tbody>
                  {STARS.map((st) => {
                    const base = ti * PER_TIER + st * PRONGS_PER_STAR, end = base + PRONGS_PER_STAR, rest = need(base, end);
                    return (
                      <tr key={st} className={rest === 0 ? 'off' : ''}>
                        <td>{st + 1}★</td>
                        <td>
                          {all ? `${s.p.filter((v) => v >= end).length} / ${RELICS}` : (
                            <span className="rl-pips">
                              {STARS.map((k) => {
                                const idx = base + k;
                                return <button key={k} type="button" className={idx < p ? 'on' : idx === p ? 'next' : ''} aria-pressed={idx < p} aria-label={`Relic ${i + 1}, ${where(idx)}, ${COST[idx]} shards`} onClick={() => setP(i, p === idx + 1 ? idx : idx + 1)} />;
                              })}
                            </span>
                          )}
                        </td>
                        <td>{fmt(range(base, end) * (all ? RELICS : 1))}</td>
                        <td>{rest === 0 ? '✓' : fmt(rest)}</td>
                      </tr>
                    );
                  })}
                  <tr className="sum"><td colSpan={2}>Total</td><td>{fmt(range(ti * PER_TIER, (ti + 1) * PER_TIER) * (all ? RELICS : 1))}</td><td>{fmt(need(ti * PER_TIER, (ti + 1) * PER_TIER))}</td></tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </CalcPage>
  );
}
