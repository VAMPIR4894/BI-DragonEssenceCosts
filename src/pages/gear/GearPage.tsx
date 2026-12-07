import { Toolbar, useToast } from '../../shared/CalcKit';
import NumStepper from '../../shared/NumStepper';
import { usePersistentState } from '../../shared/usePersistentState';
import { DEFAULTS, MAXLV, MAXSTAR, STEPS, STORAGE_KEY, computeLv, computePr, normalize, stepCost, type GearState, type GearTab } from './engine';
import './gear.css';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

function Bar({ pct }: { pct: number }) {
  return <div className="sum-row"><div className="sum-bar"><div className="fill" style={{ width: pct + '%' }} /></div><div className="sum-pct">{Math.round(pct)}%</div></div>;
}

function LevelSide({ s }: { s: GearState }) {
  const r = computeLv(s), pct = r.full ? (r.done / r.full) * 100 : 0;
  let run = 0;
  return (
    <>
      <div className={'summary' + (r.total === 0 ? ' done' : '')} aria-live="polite">
        <div className="sum-head">{r.total === 0 ? 'Nothing left to upgrade' : <>Runes needed: <b>{fmt(r.total)}</b></>}</div>
        <div className="sum-sub">Level {s.lv.c} → {s.lv.t}{s.pieces > 1 ? ` · ${fmt(r.per)} runes each × ${s.pieces} pieces` : ''}</div>
        <Bar pct={pct} />
        <div className="sum-sub">Bar shows how far through the full 0 → 40 cost you are ({fmt(r.full)} runes).</div>
      </div>
      <details className="breakdown" open><summary>Breakdown</summary>
        <div className="bd-body">
          {r.bands.length ? (
            <>
              <div className="chips">{r.bands.map((b) => { run += b.sub; return (
                <div className="chip" key={b.from}><span className="k">Levels {b.from === b.to ? b.from : `${b.from}–${b.to}`}</span>
                  <b className="big">{fmt(b.sub)} <i>runes</i></b>
                  <div className="line"><span>Per level</span><b>{fmt(b.cost)}</b></div>
                  <div className="line"><span>Levels</span><b>{b.n}</b></div>
                  <div className="line total"><span>Running total</span><b>{fmt(run)}</b></div></div>
              ); })}</div>
              {s.pieces > 1 && <p className="note">Per piece. Total above is × {s.pieces}.</p>}
            </>
          ) : <p className="note">This gear is already at max level.</p>}
        </div>
      </details>
    </>
  );
}

function PromotionSide({ s }: { s: GearState }) {
  const p = computePr(s), t = p.tot, all = STEPS * MAXSTAR;
  const items: [string, number][] = [['Gold Ingots', t.ingots], ['Runes', t.runes], ['Legendary Stones', t.legendary], ['Mythic Stones', t.mythic]];
  const run = { ingots: 0, runes: 0 };
  return (
    <>
      <div className={'summary' + (p.n === 0 ? ' done' : '')} aria-live="polite">
        <div className="sum-head">{p.n === 0 ? 'Nothing left to promote' : 'Promotion cost'}</div>
        <div className="sum-sub">{s.pr.s}★{s.pr.st ? ` + ${s.pr.st}/5` : ''} → {s.pr.t}★{s.pieces > 1 ? ` · × ${s.pieces} pieces` : ''}</div>
        <div className="res-grid">{items.map(([name, v]) => <div className={'res' + (v ? '' : ' zero')} key={name}><span>{name}</span><b>{fmt(v)}</b></div>)}</div>
        <Bar pct={(p.a / all) * 100} />
      </div>
      <details className="breakdown" open><summary>Breakdown</summary>
        <div className="bd-body">
          {p.rows.length ? (
            <>
              <div className="chips">{p.rows.map((x) => {
                run.ingots += x.ingots; run.runes += x.runes;
                const sc = stepCost((x.star - 1) * STEPS);
                return (
                  <div className="chip" key={x.star}><span className="k">{x.star - 1}★ → {x.star}★ <em>{x.steps}{x.steps === STEPS ? '' : ` of ${STEPS}`} steps</em></span>
                    <div className="line"><span>Gold Ingots</span><b>{fmt(x.ingots)}</b></div>
                    <div className="line"><span>Runes</span><b>{fmt(x.runes)}</b></div>
                    {x.legendary > 0 && <div className="line"><span>Legendary Stones</span><b>{x.legendary}</b></div>}
                    {x.mythic > 0 && <div className="line"><span>Mythic Stones</span><b>{x.mythic}</b></div>}
                    <div className="line per"><span>Each step</span><b>{fmt(sc.ingots)} ing · {fmt(sc.runes)} runes</b></div>
                    <div className="line total"><span>Running total</span><b>{fmt(run.ingots)} ing · {fmt(run.runes)} runes</b></div></div>
                );
              })}</div>
              <p className="note">Per piece{s.pieces > 1 ? `; totals above are × ${s.pieces}` : ''}. Stones are paid on the last step of each star.</p>
            </>
          ) : <p className="note">This gear is already at 5★.</p>}
        </div>
      </details>
    </>
  );
}

export default function GearPage() {
  const [s, setS] = usePersistentState<GearState>(STORAGE_KEY, normalize);
  const [toast, flash] = useToast();
  const set = (f: (g: GearState) => GearState) => setS((g) => normalize(f(g)));
  const tab = s.tab;
  const onReset = () => {
    const before = s;
    set((g) => ({ ...g, [g.tab]: JSON.parse(JSON.stringify(DEFAULTS[g.tab])), pieces: 1 }));
    flash('Reset', () => setS(before));
  };

  return (
    <div className="page gear">
      <div className="container">
        <h1>Legendary Gear Calculator</h1>
        <p className="small">Work out what it costs to level up or promote your legendary gear. Enter where your gear is now and it works out what's left to reach max.</p>
        <div className="layout">
          <main className="main">
            <div className="tabs" role="tablist" aria-label="Calculator mode">
              {([['lv', 'Level upgrades'], ['pr', 'Star promotions']] as [GearTab, string][]).map(([id, label], i, arr) => (
                <button key={id} className="tab" role="tab" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
                  onClick={() => set((g) => ({ ...g, tab: id }))}
                  onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { set((g) => ({ ...g, tab: arr[1 - i][0] })); } }}>{label}</button>
              ))}
            </div>
            <Toolbar state={s} flash={flash} onReset={onReset} labels={{ share: 'Share', download: 'Download', load: 'Load', reset: 'Reset' }} />
            <div className="panel">
              <div className="bi-card">
                <div><label>Number of gear pieces</label><div className="hint">Costs below are multiplied by this.</div></div>
                <NumStepper label="Number of gear pieces" value={s.pieces} min={1} max={99} onChange={(v) => set((g) => ({ ...g, pieces: v }))} />
              </div>
              {tab === 'lv' ? (
                <div className="rrow"><div className="rname"><span className="n">Current level</span><span className="meta">Level 0 = brand new. Level-up costs are paid in runes, up to max level 40.</span></div>
                  <NumStepper label="Current level" value={s.lv.c} min={0} max={MAXLV} onChange={(v) => set((g) => ({ ...g, lv: { ...g.lv, c: v } }))} /></div>
              ) : (
                <>
                  <div className="rrow"><div className="rname"><span className="n">Current stars</span><span className="meta">Fully completed stars (0–5). Costs are to reach 5★.</span></div>
                    <NumStepper label="Current stars" value={s.pr.s} min={0} max={MAXSTAR} onChange={(v) => set((g) => ({ ...g, pr: { ...g.pr, s: v } }))} /></div>
                  <div className="rrow"><div className="rname"><span className="n">Steps done toward next star</span><span className="meta">{s.pr.s >= MAXSTAR ? 'Already at max stars' : 'Each star has 5 steps'}</span></div>
                    <NumStepper label="Steps done toward next star" value={s.pr.st} min={0} max={s.pr.s >= MAXSTAR ? 0 : STEPS - 1} onChange={(v) => set((g) => ({ ...g, pr: { ...g.pr, st: v } }))} /></div>
                </>
              )}
            </div>
          </main>
          <aside className="side">{tab === 'lv' ? <LevelSide s={s} /> : <PromotionSide s={s} />}</aside>
        </div>
      </div>
      {toast}
    </div>
  );
}
