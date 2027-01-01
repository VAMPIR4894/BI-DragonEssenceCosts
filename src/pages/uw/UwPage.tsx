import { Bar, CalcPage, Mini, OwnedTile, Tile, clamp, fmt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { HEROES, IRON, N, P_N, STORAGE_KEY, UW, cleanState, ironRange, prongName, range, type UwState, type UwTab } from './engine';

export default function UwPage() {
  const [s, setS] = usePersistentState<UwState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const setLv = (i: number, v: number) => setS((st) => { const h = st.h.slice(), p = st.p.slice(); h[i] = clamp(v, 0, N); if (h[i] < N) p[i] = 0; return { ...st, h, p }; });
  const setP = (i: number, v: number) => setS((st) => (st.h[i] >= N ? { ...st, p: st.p.map((x, k) => (k === i ? clamp(v, 0, P_N) : x)) } : st));

  const left = s.h.map((l) => range(l, N)), all = left.reduce((a, b) => a + b, 0), missing = Math.max(0, all - s.have);
  const spent = s.h.reduce((a, l) => a + range(0, l), 0), pct = Math.round((spent / (range(0, N) * HEROES)) * 100), maxed = s.h.filter((l) => l >= N).length;
  const ironLeft = s.p.reduce((a, p) => a + ironRange(p, P_N), 0), ironMissing = Math.max(0, ironLeft - s.haveIron);
  const ironSpent = s.p.reduce((a, p) => a + ironRange(0, p), 0), ironPct = Math.round((ironSpent / (ironRange(0, P_N) * HEROES)) * 100);
  const tab = s.tab;
  const tabs = (
    <div className="tabs" role="tablist" aria-label="Unique weapon sections">
      {([['lv', 'Weapon levels'], ['st', 'Star upgrades']] as [UwTab, string][]).map(([id, label]) => (
        <button key={id} className="tab" role="tab" type="button" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setS((st) => ({ ...st, tab: id }))}>{label}</button>
      ))}
    </div>
  );

  return (
    <CalcPage title="Unique Weapons" subtitle="Track the unique weapon level (0–20) and star upgrades of your 6 heroes, and see the UW shards and Meteoric Iron left."
      state={s} onReset={() => { const prev = s; setS(cleanState(undefined)); return () => setS(prev); }} flash={flash} toast={toast} tabs={tabs}>
      {tab === 'lv' ? (
        <div className="ws">
          <div className="ws-head"><div><h2>Weapon levels</h2><div className="sub">{HEROES} heroes · {maxed} maxed · {pct}% of the shards spent</div></div></div>
          <Bar pct={pct} />
          <div className="sec">Still needed</div>
          <div className="tiles4">
            <Tile k="Shards left" v={fmt(all)} sub={s.have ? `${fmt(missing)} missing after your ${fmt(s.have)}` : `for ${HEROES} heroes`} />
            <Tile k="Shards spent" v={fmt(spent)} sub={`${pct}% of ${fmt(range(0, N) * HEROES)}`} />
            <Tile k="Heroes maxed" v={`${maxed} / ${HEROES}`} />
            <OwnedTile id="have" label="UW shards owned" value={s.have} step={100} onChange={(v) => setS((st) => ({ ...st, have: v }))} />
          </div>
          <div className="costbar"><span className="cl">Cost per weapon</span>
            {[[0, 5], [5, 10], [10, 15], [15, 20]].map(([a, b]) => <span className="chip" key={a}><i>Lv {a + 1}–{b}</i><b>{fmt(range(a, b))}</b></span>)}
            <span className="chip tot"><i>Total to max</i><b>{fmt(range(0, N))} shards</b></span>
          </div>
          <div className="sec head2">Heroes
            <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, h: st.h.map(() => N) }))}>Max all</button>
            <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, h: st.h.map(() => 0), p: st.p.map(() => 0) }))}>Clear all</button>
          </div>
          <div className="hlist">
            {s.h.map((l, i) => (
              <div className="hrow" key={i}>
                <div className="hn"><b>Hero {i + 1}</b><span>{l >= N ? 'Maxed ✓' : `${fmt(left[i])} shards left`}</span></div>
                <div className="hc"><label>Level</label><Mini label={`Hero ${i + 1} unique weapon level`} value={l} max={N} onChange={(v) => setLv(i, v)} /><span className="of">/ {N}</span></div>
                <span className="of nx">{l >= N ? '' : `Next: Lv ${l + 1} (${UW[l]})`}</span>
                <button className="mx" type="button" disabled={l >= N} onClick={() => setLv(i, N)}>Max</button>
              </div>
            ))}
          </div>
          <p className="note">Costs rise a lot after level 15. Level 0 means the weapon is not upgraded yet. Star upgrades unlock at level 20.</p>
        </div>
      ) : (
        <div className="ws">
          <div className="ws-head"><div><h2>Star upgrades</h2><div className="sub">Meteoric Iron · 5 stars of 5 prongs · {ironPct}% of the iron spent</div></div></div>
          <Bar pct={ironPct} />
          <div className="sec">Still needed</div>
          <div className="tiles4">
            <Tile k="Meteoric Iron left" v={fmt(ironLeft)} sub={s.haveIron ? `${fmt(ironMissing)} missing after your ${fmt(s.haveIron)}` : `for ${HEROES} heroes`} />
            <Tile k="Iron spent" v={fmt(ironSpent)} sub={`${ironPct}% of ${fmt(ironRange(0, P_N) * HEROES)}`} />
            <Tile k="Unlocked" v={`${maxed} / ${HEROES}`} sub={`heroes at level ${N}`} />
            <OwnedTile id="haveIron" label="Meteoric Iron owned" value={s.haveIron} step={10} onChange={(v) => setS((st) => ({ ...st, haveIron: v }))} />
          </div>
          <div className="costbar"><span className="cl">Cost per weapon</span>
            {[0, 1, 2, 3, 4].map((x) => <span className="chip" key={x}><i>{x + 1}★</i><b>{fmt(ironRange(x * 5, x * 5 + 5))}</b></span>)}
            <span className="chip tot"><i>All stars</i><b>{fmt(ironRange(0, P_N))} iron</b></span>
          </div>
          <div className="sec head2">Heroes
            <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map((_, i) => (st.h[i] >= N ? P_N : 0)) }))}>Max all unlocked</button>
            <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => 0) }))}>Clear all</button>
          </div>
          <div className="slist">
            {s.h.map((l, i) => {
              const p = s.p[i], open = l >= N;
              return (
                <div className={'scard' + (open ? '' : ' locked')} key={i}>
                  <div className="sch">
                    <div className="hn"><b>Hero {i + 1}</b><span>{!open ? `🔒 Locked · weapon level ${l} / ${N}` : p >= P_N ? '5★ maxed ✓' : `${p} / ${P_N} prongs · ${fmt(ironRange(p, P_N))} iron left · next ${prongName(p)} (${IRON[p]})`}</span></div>
                    {open && <><button className="mx" type="button" disabled={p >= P_N} onClick={() => setP(i, P_N)}>Max</button><button className="mx ghost" type="button" disabled={p <= 0} onClick={() => setP(i, 0)}>Clear</button></>}
                  </div>
                  <div className="stars">
                    {Array.from({ length: 5 }, (_, st) => {
                      const doneStar = p >= (st + 1) * 5;
                      return (
                        <div className={'sb' + (doneStar ? ' full' : '')} key={st}>
                          <div className="sbh"><b>{st + 1}★</b><span>{doneStar ? 'done ✓' : `${fmt(ironRange(st * 5, st * 5 + 5))} iron`}</span></div>
                          <div className="pips">
                            {Array.from({ length: 5 }, (_, k) => {
                              const idx = st * 5 + k;
                              return <button key={k} className={'pip' + (idx < p ? ' done' : idx === p ? ' next' : '')} type="button" disabled={!open} aria-pressed={idx < p}
                                aria-label={`Hero ${i + 1}, ${st + 1} star prong ${k + 1}, ${IRON[idx]} iron`} onClick={() => setP(i, p === idx + 1 ? idx : idx + 1)}>{IRON[idx]}</button>;
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="note">Star upgrades unlock once a hero's unique weapon is level {N}. Tap a prong to mark everything up to it as done (tap the last done one to undo). Each prong shows its Meteoric Iron cost.</p>
        </div>
      )}
    </CalcPage>
  );
}
