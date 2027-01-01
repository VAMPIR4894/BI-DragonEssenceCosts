import { Bar, CalcPage, OwnedTile, Tile, clamp, fmt, toInt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { COST, MAX_LEVEL, MAX_SPIRITS, STORAGE_KEY, TOTAL, cleanState, range, type SpiritsState } from './engine';

export default function SpiritsPage() {
  const [s, setS] = usePersistentState<SpiritsState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const setL = (i: number, v: number) => setS((st) => ({ ...st, l: st.l.map((x, k) => (k === i ? clamp(v, 0, MAX_LEVEL) : x)) }));
  const setN = (n: number) => setS((st) => ({ ...st, n: clamp(n, 0, MAX_SPIRITS) }));
  const levels = s.l.slice(0, s.n), n = s.n, all = TOTAL * n;
  const left = levels.reduce((a, l) => a + range(l, MAX_LEVEL), 0), spent = all - left, missing = Math.max(0, left - s.have);
  const pct = all ? Math.round((spent / all) * 100) : 0, maxed = levels.filter((l) => l >= MAX_LEVEL).length;
  const plural = n === 1 ? '' : 's';

  return (
    <CalcPage title="Heroic Spirits" subtitle="Track the level (0–100) of your heroic spirits and see the spirit shards you still need."
      state={s} onReset={() => { const prev = s; setS(cleanState(undefined)); return () => setS(prev); }} flash={flash} toast={toast}>
      <div className="ws">
        <div className="ws-head">
          <div><h2>Spirit levels</h2><div className="sub">{n} spirit{plural} · {maxed} maxed · {pct}% of the spirit shards spent</div></div>
          <div className="heroes"><div className="hbox"><label htmlFor="ns">How many spirits</label>
            <div className="stepper">
              <button className="nb minus" type="button" aria-label="Fewer spirits" disabled={n <= 0} onClick={() => setN(n - 1)}>−</button>
              <input id="ns" className="w" type="number" min={0} max={MAX_SPIRITS} inputMode="numeric" value={n} onChange={(e) => setN(toInt(e.target.value))} />
              <button className="nb plus" type="button" aria-label="More spirits" disabled={n >= MAX_SPIRITS} onClick={() => setN(n + 1)}>+</button>
            </div></div></div>
        </div>
        <Bar pct={pct} />
        <div className="sec">Still needed</div>
        <div className="tiles4">
          <Tile k="Spirit shards left" v={fmt(left)} sub={s.have ? `${fmt(missing)} missing after your ${fmt(s.have)}` : `for ${n} spirit${plural}`} />
          <Tile k="Spirit shards spent" v={fmt(spent)} sub={`${pct}% of ${fmt(all)}`} />
          <Tile k="Spirits maxed" v={`${maxed} / ${n}`} />
          <OwnedTile id="have" label="Spirit shards owned" value={s.have} step={10} onChange={(v) => setS((st) => ({ ...st, have: v }))} />
        </div>
        <div className="costbar"><span className="cl">Cost per spirit</span>
          {[0, 25, 50, 75].map((lo) => <span className="chip" key={lo}><i>Lv {lo + 1}–{lo + 25}</i><b>{fmt(range(lo, lo + 25))}</b></span>)}
          <span className="chip tot"><i>Level 0 → 100</i><b>{fmt(TOTAL)} spirit shards</b></span>
        </div>
        {n > 0 && (
          <div className="sec head2">Heroic spirits
            <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, l: st.l.map((x, i) => (i < st.n ? MAX_LEVEL : x)) }))}>Max all</button>
            <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, l: st.l.map((x, i) => (i < st.n ? 0 : x)) }))}>Clear all</button>
          </div>
        )}
        <div className="rlist">
          {n === 0 && <p className="note">No spirits yet. Raise “How many spirits” above.</p>}
          {levels.map((lv, i) => (
            <div className="rcard" key={i}>
              <div className="rch">
                <div className="hn"><b>Spirit {i + 1}</b><span>Level {lv} / {MAX_LEVEL}{lv >= MAX_LEVEL ? ' · Maxed ✓' : ''}</span></div>
                <button className="mx" type="button" disabled={lv >= MAX_LEVEL} onClick={() => setL(i, MAX_LEVEL)}>Max</button>
                <button className="mx ghost" type="button" disabled={lv <= 0} onClick={() => setL(i, 0)}>Clear</button>
              </div>
              <div className="sstats">
                <div className="ss"><i>Shards spent</i><b>{fmt(range(0, lv))}</b></div>
                <div className="ss"><i>Shards left to max</i><b>{fmt(range(lv, MAX_LEVEL))}</b></div>
                <div className="ss"><i>{lv >= MAX_LEVEL ? 'Next level' : `Upgrade to level ${lv + 1}`}</i><b>{lv >= MAX_LEVEL ? '—' : fmt(COST[lv + 1])}</b></div>
              </div>
              <div className="srow">
                <button className="nb" type="button" aria-label="Lower level" onClick={() => setL(i, lv - 1)}>−</button>
                <input className="slider" type="range" min={0} max={MAX_LEVEL} value={lv} aria-label={`Spirit ${i + 1} level slider`} onChange={(e) => setL(i, toInt(e.target.value))} />
                <button className="nb plus" type="button" aria-label="Raise level" onClick={() => setL(i, lv + 1)}>+</button>
                <input className="lvin" type="number" min={0} max={MAX_LEVEL} inputMode="numeric" value={lv} aria-label={`Spirit ${i + 1} level`} onChange={(e) => setL(i, toInt(e.target.value))} />
              </div>
            </div>
          ))}
        </div>
        <p className="note">Drag the slider to set each spirit's level (it updates live) and use − / + for single levels. Upgrades cost Spirit Shards.</p>
      </div>
    </CalcPage>
  );
}
