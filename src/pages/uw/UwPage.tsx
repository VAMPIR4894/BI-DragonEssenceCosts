import { Bar, CalcPage, Mini, OwnedTile, clamp, fmt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { HEROES, N, P_N, STORAGE_KEY, UW, cleanState, range, type UwState, type UwTab } from './engine';
import StarView from './StarView';
import './uw.css';

export default function UwPage() {
  const [s, setS] = usePersistentState<UwState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const setLv = (i: number, v: number) => setS((st) => { const h = st.h.slice(), p = st.p.slice(); h[i] = clamp(v, 0, N); if (h[i] < N) p[i] = 0; return { ...st, h, p }; });
  const setP = (i: number, v: number) => setS((st) => (st.h[i] >= N ? { ...st, p: st.p.map((x, k) => (k === i ? clamp(v, 0, P_N) : x)) } : st));

  const left = s.h.map((l) => range(l, N)), all = left.reduce((a, b) => a + b, 0), missing = Math.max(0, all - s.have);
  const spent = s.h.reduce((a, l) => a + range(0, l), 0), pct = Math.round((spent / (range(0, N) * HEROES)) * 100), maxed = s.h.filter((l) => l >= N).length;
  const tab = s.tab;
  const tabs = (
    <div className="tabs" role="tablist" aria-label="Unique weapon sections">
      {([['lv', 'Weapon levels'], ['st', 'Star upgrades']] as [UwTab, string][]).map(([id, label]) => (
        <button key={id} className="tab" role="tab" type="button" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setS((st) => ({ ...st, tab: id }))}>{label}</button>
      ))}
    </div>
  );

  return (
    <CalcPage open title="Unique Weapons" subtitle="Track the unique weapon level (0–20) and star upgrades of your 6 heroes, and see the UW shards and Meteoric Iron left."
      state={s} onReset={() => { const prev = s; setS(cleanState(undefined)); return () => setS(prev); }} flash={flash} toast={toast} tabs={tabs}>
      {tab === 'lv' ? (
        <div className="ws uwl">
          <section className="uw-main" aria-label="Heroes">
            <div className="sec head2">Heroes
              <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, h: st.h.map(() => N) }))}>Max all</button>
              <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, h: st.h.map(() => 0), p: st.p.map(() => 0) }))}>Clear all</button>
            </div>
            <div className="uw-rows">
              {s.h.map((l, i) => (
                <div className="uw-row" key={i}>
                  <div className="hn"><b>Hero {i + 1}</b><span>{l >= N ? 'Maxed ✓' : `${fmt(left[i])} shards left`}</span></div>
                  <div className="uw-meter">
                    <div className="uw-steps" aria-hidden="true">{Array.from({ length: N }, (_, k) => <i className={k < l ? 'on' : ''} key={k} />)}</div>
                    <span>{l >= N ? 'All 20 levels done' : `Next: Lv ${l + 1} (${UW[l]})`}</span>
                  </div>
                  <div className="hc"><Mini label={`Hero ${i + 1} unique weapon level`} value={l} max={N} onChange={(v) => setLv(i, v)} /><span className="of">/ {N}</span></div>
                  <button className="mx" type="button" disabled={l >= N} onClick={() => setLv(i, N)}>Max</button>
                </div>
              ))}
            </div>
            <p className="note">Costs rise a lot after level 15. Level 0 means the weapon is not upgraded yet. Star upgrades unlock at level 20.</p>
          </section>
          <aside className="uw-side" aria-label="Shards still needed">
            <div className="uw-total"><b>{fmt(all)}</b> shards left</div>
            <div className="uw-sub">{s.have ? `${fmt(missing)} missing after your ${fmt(s.have)}` : `for ${HEROES} heroes`}</div>
            <Bar pct={pct} />
            <OwnedTile id="have" label="UW shards owned" value={s.have} step={100} onChange={(v) => setS((st) => ({ ...st, have: v }))} />
            <dl className="uw-facts">
              <div><dt>Shards spent</dt><dd>{fmt(spent)} <small>{pct}% of {fmt(range(0, N) * HEROES)}</small></dd></div>
              <div><dt>Heroes maxed</dt><dd>{maxed} / {HEROES}</dd></div>
            </dl>
            <table className="uw-cost">
              <caption>Cost per weapon</caption>
              <tbody>
                {[[0, 5], [5, 10], [10, 15], [15, 20]].map(([a, b]) => <tr key={a}><th scope="row">Lv {a + 1}–{b}</th><td>{fmt(range(a, b))}</td></tr>)}
                <tr className="tot"><th scope="row">Total to max</th><td>{fmt(range(0, N))} shards</td></tr>
              </tbody>
            </table>
          </aside>
        </div>
      ) : (
        <StarView s={s} setS={setS} setP={setP} />
      )}
    </CalcPage>
  );
}
