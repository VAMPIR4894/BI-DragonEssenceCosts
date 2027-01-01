import { Bar, CalcPage, OwnedTile, Tile, fmt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { COST, N, PRONGS_PER_STAR, RELICS, STORAGE_KEY, TIERS, TOTAL, cleanState, range, type RelicsState } from './engine';

export default function RelicsPage() {
  const [s, setS] = usePersistentState<RelicsState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const setP = (i: number, v: number) => setS((st) => ({ ...st, p: st.p.map((x, k) => (k === i ? Math.max(0, Math.min(N, v)) : x)) }));
  const left = s.p.reduce((a, p) => a + range(p, N), 0), spent = TOTAL * RELICS - left, missing = Math.max(0, left - s.have);
  const pct = Math.round((spent / (TOTAL * RELICS)) * 100), maxed = s.p.filter((p) => p >= N).length;

  return (
    <CalcPage title="Relics" subtitle="Track the star upgrades of your 3 relics (Gold, Red, Silver and Black tiers) and see the relic shards left."
      state={s} onReset={() => { const prev = s; setS(cleanState(undefined)); return () => setS(prev); }} flash={flash} toast={toast}>
      <div className="ws">
        <div className="ws-head"><div><h2>Relic stars</h2><div className="sub">{RELICS} relics · {maxed} maxed · {pct}% of the relic shards spent</div></div></div>
        <Bar pct={pct} />
        <div className="sec">Still needed</div>
        <div className="tiles4">
          <Tile k="Relic shards left" v={fmt(left)} sub={s.have ? `${fmt(missing)} missing after your ${fmt(s.have)}` : `for ${RELICS} relics`} />
          <Tile k="Relic shards spent" v={fmt(spent)} sub={`${pct}% of ${fmt(TOTAL * RELICS)}`} />
          <Tile k="Relics maxed" v={`${maxed} / ${RELICS}`} />
          <OwnedTile id="have" label="Relic shards owned" value={s.have} step={10} onChange={(v) => setS((st) => ({ ...st, have: v }))} />
        </div>
        <div className="costbar"><span className="cl">Cost per relic</span>
          {TIERS.map((t, ti) => <span className="chip" key={t.name}><i>{t.name}</i><b>{fmt(range(ti * 25, ti * 25 + 25))}</b></span>)}
          <span className="chip tot"><i>All tiers</i><b>{fmt(TOTAL)} relic shards</b></span>
        </div>
        <div className="sec head2">Relics
          <button className="mx" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => N) }))}>Max all</button>
          <button className="mx ghost" type="button" onClick={() => setS((st) => ({ ...st, p: st.p.map(() => 0) }))}>Clear all</button>
        </div>
        <div className="rlist">
          {s.p.map((p, i) => (
            <div className="rcard" key={i}>
              <div className="rch">
                <div className="hn"><b>Relic {i + 1}</b><span>{p >= N ? 'Maxed ✓' : `${p} / ${N} prongs · ${fmt(range(p, N))} shards left`}</span></div>
                <button className="mx" type="button" disabled={p >= N} onClick={() => setP(i, N)}>Max</button>
                <button className="mx ghost" type="button" disabled={p <= 0} onClick={() => setP(i, 0)}>Clear</button>
              </div>
              <div className="tiers">
                {TIERS.map((t, ti) => {
                  const base = ti * 5, doneStars = Math.max(0, Math.min(5, Math.floor(p / PRONGS_PER_STAR) - base));
                  return (
                    <div className={'tier t' + ti} key={t.name}>
                      <div className="tl"><b>{t.name} stars</b><span>{doneStars} / 5 · {fmt(range(base * PRONGS_PER_STAR, (base + 5) * PRONGS_PER_STAR))} shards</span></div>
                      <div className="sgrid">
                        {Array.from({ length: 5 }, (_, st) => {
                          const star = base + st, full = p >= (star + 1) * PRONGS_PER_STAR;
                          return (
                            <div className={'sb' + (full ? ' full' : '')} key={st}>
                              <div className="sbh"><span className="sg" aria-hidden="true">{'★'.repeat(st + 1)}</span><small>{full ? 'done ✓' : fmt(COST[star * PRONGS_PER_STAR] * PRONGS_PER_STAR) + ' shards'}</small></div>
                              <div className="pips">
                                {Array.from({ length: PRONGS_PER_STAR }, (_, k) => {
                                  const idx = star * PRONGS_PER_STAR + k;
                                  return <button key={k} className={'pip' + (idx < p ? ' done' : idx === p ? ' next' : '')} type="button" aria-pressed={idx < p}
                                    aria-label={`Relic ${i + 1}, ${t.name.toLowerCase()} star ${st + 1}, prong ${k + 1}, ${COST[idx]} shards`}
                                    onClick={() => setP(i, p === idx + 1 ? idx : idx + 1)}>{k + 1}</button>;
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
            </div>
          ))}
        </div>
        <p className="note">Four tiers (Gold, Red, Silver, Black) of five stars, five prongs per star. Upgrades cost Relic Shards. Tap a prong to mark everything up to it as done (tap the last done prong to undo).</p>
      </div>
    </CalcPage>
  );
}
