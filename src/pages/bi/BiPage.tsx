import { useState, type KeyboardEvent } from 'react';
import { Toolbar, useToast } from '../../shared/CalcKit';
import NumStepper from '../../shared/NumStepper';
import { usePersistentState } from '../../shared/usePersistentState';
import {
  BI_MAX, FACTIONS, RESEARCHES, STORAGE_KEY, T2_REQUIRED_PCT, cleanState, clamp, computeT1, computeT2, getLevel, groups, setLevel, shareData,
  type BiState, type BiTab, type Research, type Scope
} from './engine';
import './bi.css';
import './open.css';

const fmt = (n: number) => n.toLocaleString();
const pct = (n: number, d: number) => (d ? Math.min(100, Math.max(0, (n / d) * 100)) : 100);
const INTRO: Record<BiTab, string> = {
  t1: 'Enter your Brilliance Institute level and each research level to see the Dragon Essence needed to unlock T11 troops.',
  t2: 'Enter research levels for League, Horde and Nature to see your progress toward the 70% needed to unlock Tier 2 research.'
};
const ABOUT: Record<BiTab, string> = {
  t1: 'Calculator will compute Dragon Essence needed to reach the T11-required research levels, the Brilliance Institute upgrade cost if your building level is too low, and the Dragon Essence to max the entire tree.',
  t2: 'Progress is the DE already spent on completed levels across all three factions, divided by the DE to max all three trees. DE can be spent in any faction, so it is the combined figure that matters. This unlocks Tier 2 research; it is not Tier 2 research itself.'
};

interface RowsProps { scope: Scope; s: BiState; set: (f: (s: BiState) => BiState) => void; twoCols?: boolean }

function ResearchRow({ r, scope, s, set }: { r: Research } & RowsProps) {
  const lv = getLevel(s, scope, r.id), max = r.costs.length, locked = scope === 't1' && r.biReq > s.bi;
  let text = '', cls = 'meta';
  if (locked) { text = 'Needs Brilliance Institute level ' + r.biReq; cls += ' warn'; }
  else if (scope === 't1' && r.t11TargetLevel > 0) {
    if (lv >= r.t11TargetLevel) { text = `✓ T11 target met (level ${r.t11TargetLevel})`; cls += ' ok'; } else text = 'T11 target: level ' + r.t11TargetLevel;
  }
  const change = (v: number) => set((st) => setLevel(st, scope, r.id, v));
  return (
    <div className={'rrow' + (locked ? ' locked' : '')}>
      <div className="rname"><span className="n">{r.name}</span><span className={cls}>{text}</span></div>
      <NumStepper label={r.name} value={lv} min={0} max={max} disabled={locked} of={'/ ' + max} onChange={change} />
      <button className="max-btn" type="button" aria-label={`Set ${r.name} to max`} disabled={locked || lv >= max} onClick={() => change(max)}>Max</button>
    </div>
  );
}

function Rows({ scope, s, set, twoCols }: RowsProps) {
  const gs = groups();
  const onEnter = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
    const list = Array.from(e.currentTarget.querySelectorAll<HTMLInputElement>('input:not(:disabled)')), next = list[list.indexOf(e.target) + 1];
    next?.focus();
  };
  const groupEl = (g: (typeof gs)[number], i: number) => {
    const have = g.items.reduce((a, r) => a + getLevel(s, scope, r.id), 0), tot = g.items.reduce((a, r) => a + r.costs.length, 0);
    return (
      <div className="grp-wrap" key={g.req} style={twoCols ? { order: i } : undefined}>
        <div className="grp"><span>Brilliance Institute level {g.req}</span><span className={'grp-prog' + (have >= tot ? ' full' : '')}>{have} / {tot} levels</span></div>
        {g.items.map((r) => <ResearchRow key={r.id} r={r} scope={scope} s={s} set={set} />)}
      </div>
    );
  };
  return (
    <div className="rows" onKeyDown={onEnter}>
      {twoCols ? [0, 1].map((c) => <div className="rcol" key={c}>{gs.map((g, i) => (i % 2 === c ? groupEl(g, i) : null))}</div>) : gs.map(groupEl)}
    </div>
  );
}

function Summary({ s }: { s: BiState }) {
  if (s.tab === 't1') {
    const c = computeT1(s), done = c.t11Sum === 0, p = pct(c.t11Total - c.t11Sum, c.t11Total);
    return (
      <div className={'summary' + (done && c.biCost === 0 ? ' done' : '')} aria-live="polite">
        <div className="sum-head">{done ? <b>T11 research requirements met ✓</b> : <><b>{fmt(c.t11Sum)} DE</b> to unlock T11</>}</div>
        <div className="sum-sub">{c.biCost > 0 ? `+ ${fmt(c.biCost)} DE to raise Brilliance Institute to level ${c.neededBI}` : 'No Brilliance Institute upgrade needed'} · {fmt(c.maxTreeSum)} DE to max all research</div>
        <div className="sum-row"><div className="sum-bar"><div className="fill" style={{ width: p.toFixed(1) + '%' }} /></div><div className="sum-pct">{Math.floor(p)}%</div></div>
      </div>
    );
  }
  const c = computeT2(s), p = pct(c.grandSpent, c.grandTotal), met = c.left === 0;
  return (
    <div className={'summary' + (met ? ' done' : '')} aria-live="polite">
      <div className="sum-head">{met ? <b>Tier 2 requirement met ✓</b> : <><b>{fmt(c.left)} DE</b> left to reach 70%</>}</div>
      <div className="sum-sub">Combined progress {p.toFixed(2)}% — {fmt(c.grandSpent)} / {fmt(c.grandTotal)} DE (need {fmt(c.needed)} DE)</div>
      <div className="sum-row"><div className="sum-bar"><div className="fill" style={{ width: p.toFixed(1) + '%' }} /><div className="mark" style={{ left: T2_REQUIRED_PCT * 100 + '%' }}><span>70%</span></div></div><div className="sum-pct">{p.toFixed(1)}%</div></div>
      <div className="sum-metrics"><div><b>{fmt(c.grandTotal)}</b><span>Total DE</span></div><div><b>{fmt(c.grandSpent)}</b><span>Spent</span></div><div><b>{fmt(c.left)}</b><span>To reach 70%</span></div></div>
    </div>
  );
}

function T1Breakdown({ s, open }: { s: BiState; open: boolean }) {
  const c = computeT1(s);
  // Same columns as the Tier 2 research breakdown: progress bar, level, DE spent, DE left.
  const table = (title: string, rows: typeof c.t11Rows) => {
    const full = rows.map((r) => {
      const costs = RESEARCHES.find((x) => x.name === r.name)?.costs ?? [];
      return { ...r, spent: costs.slice(0, Math.min(r.current, r.target)).reduce((a, n) => a + n, 0) };
    });
    const sum = (k: 'current' | 'target' | 'spent' | 'add') => full.reduce((a, r) => a + (k === 'current' ? Math.min(r.current, r.target) : r[k]), 0);
    return (
      <>
        <h4>{title}</h4>
        <div className="bdl">
          <div className="bdr head"><span className="bdn">Research</span><span className="bdb"><span style={{ width: (sum('target') ? (sum('current') / sum('target')) * 100 : 100).toFixed(1) + '%' }} /></span><span className="bdlv">Lv</span><span className="bdsp">Spent</span><span className="bdre">Left</span></div>
          {full.map((r) => (
            <div className={'bdr' + (r.add === 0 ? ' done' : '')} key={r.name}>
              <span className="bdn">{r.name}</span>
              <span className="bdb"><span style={{ width: (r.target ? Math.min(100, (r.current / r.target) * 100) : 100).toFixed(0) + '%' }} /></span>
              <span className="bdlv">{r.current}/{r.target}</span><span className="bdsp">{fmt(r.spent)}</span><span className="bdre">{r.add === 0 ? '✓' : fmt(r.add)}</span>
            </div>
          ))}
          <div className="bdr bdtot"><span className="bdn">Total</span><span className="bdb"><span style={{ width: (sum('target') ? (sum('current') / sum('target')) * 100 : 100).toFixed(1) + '%' }} /></span><span className="bdlv">{sum('current')}/{sum('target')}</span><span className="bdsp">{fmt(sum('spent'))}</span><span className="bdre">{fmt(sum('add'))}</span></div>
        </div>
      </>
    );
  };
  return (
    <details className="breakdown" open={open}>
      <summary>Per-research breakdown &amp; cheapest next steps</summary>
      <div className="bd-body">
        {table('T11-required research', c.t11Rows)}
        {table('Full research maxing', c.maxRows)}
        <div className="totals-section">
          <div><strong>Total DE for T11-required research:</strong> {fmt(c.t11Sum)} DE</div>
          <div><strong>Total DE to max all research:</strong> {fmt(c.maxTreeSum)} DE</div>
          <div style={{ marginTop: 6 }}><strong>Brilliance Institute level required for those T11 researches:</strong> {c.neededBI} (yours: {c.currentBI})</div>
          <div><strong>Brilliance Institute upgrade cost (if needed):</strong> {c.biCost > 0 ? fmt(c.biCost) + ' DE' : 'Not needed'}</div>
        </div>
        <h4>Cheapest next steps toward T11</h4>
        {c.steps.length ? (
          <>
            <ol className="steps">{c.steps.slice(0, 8).map((x) => <li key={x.name + x.lvl}>{x.name} → level {x.lvl} ({fmt(x.cost)} DE)</li>)}</ol>
            {c.steps.length > 8 && <div className="note">…and {c.steps.length - 8} more steps. Levels in one research still have to be done in order.</div>}
          </>
        ) : <div className="note">Nothing left: all T11-required levels are done.</div>}
      </div>
    </details>
  );
}

export default function BiPage() {
  const [s, setS] = usePersistentState<BiState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const [faction, setFaction] = useState(() => clamp(parseInt(sessionStorage.getItem('bi-faction') || '0', 10) || 0, 0, 2));
  const [wide] = useState(() => window.matchMedia('(min-width: 1100px)').matches);
  const set = (f: (st: BiState) => BiState) => setS(f);
  const tab = s.tab;
  const pickFaction = (i: number) => { setFaction(i); try { sessionStorage.setItem('bi-faction', String(i)); } catch { /* ignore */ } };
  const onReset = () => {
    const before = s;
    set((st) => (st.tab === 't1' ? { ...st, t1: {}, bi: BI_MAX } : { ...st, f: [{}, {}, {}] }));
    flash('Inputs cleared.', () => setS(before));
  };
  const t2 = tab === 't2' ? computeT2(s) : null;

  return (
    <div className="page bi">
      <div className="container">
        <h1>Brilliance Institute — DE Calculator</h1>
        <p className="small">{INTRO[tab]}</p>
        <details className="about"><summary>What's this?</summary><p>{ABOUT[tab]}</p></details>
        <div className="topbar">
        <div className="tabs" role="tablist" aria-label="Calculator mode"
          onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') set((st) => ({ ...st, tab: st.tab === 't1' ? 't2' : 't1' })); }}>
          {([['t1', 'Unlock T11 Troops'], ['t2', 'Tier 2 Unlock (70%)']] as [BiTab, string][]).map(([id, label]) => (
            <button key={id} className="tab" role="tab" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => set((st) => ({ ...st, tab: id }))}>{label}</button>
          ))}
        </div>
        <Toolbar state={shareData(s)} flash={flash} onReset={onReset} />
        </div>
        <div className={'layout' + (tab === 't2' ? ' t2' : '')}>
          <main className="main">
            <div className="panel">
              {tab === 't1' ? (
                <>
                  <div className="bi-card">
                    <div><label htmlFor="biLevel">Your Brilliance Institute level</label><div className="hint">Research that needs a higher level is greyed out.</div></div>
                    <NumStepper id="biLevel" label="Brilliance Institute level" value={s.bi} min={1} max={BI_MAX} onChange={(v) => set((st) => ({ ...st, bi: clamp(Math.trunc(v) || 1, 1, BI_MAX) }))} />
                  </div>
                  <Rows scope="t1" s={s} set={set} />
                </>
              ) : (
                <>
                  <div className="fnav" role="tablist" aria-label="Faction">
                    {FACTIONS.map((def, i) => {
                      const f = t2!.factions[i], fp = pct(f.spent, f.total);
                      return (
                        <button key={def.name} type="button" className={'fnav-card ' + def.cls} role="tab" aria-selected={faction === i} tabIndex={faction === i ? 0 : -1} onClick={() => pickFaction(i)}>
                          <span className="fico"><img src={`/img/${def.cls}.png`} alt="" width={96} height={96} /></span>
                          <span className="fn-txt"><span className="fn-name">{def.name}</span><span className="fn-sub">{fmt(f.total - f.spent)} DE left</span></span>
                          <span className="fn-pct">{Math.floor(fp)}%</span><span className="fn-bar"><span style={{ width: fp.toFixed(1) + '%' }} /></span>
                        </button>
                      );
                    })}
                  </div>
                  <div>
                    {FACTIONS.map((def, i) => {
                      if (i !== faction) return null;
                      const f = t2!.factions[i], fp = pct(f.spent, f.total), scope = ('f' + i) as Scope;
                      const tl = f.rows.reduce((a, r) => a + r.lv, 0), tm = f.rows.reduce((a, r) => a + r.max, 0);
                      return (
                        <div className={'faction-card enter ' + def.cls} key={def.name}>
                          <div className="faction-head fov">
                            <div className="fov-id"><span className="fico"><img src={`/img/${def.cls}.png`} alt="" width={96} height={96} /></span><div><h2 className="fname">{def.name}</h2><div className="fsub">Faction workspace</div></div></div>
                            <div className="fmetrics">
                              <div className="fm"><b>{fp.toFixed(1)}%</b><span>Progress</span></div>
                              <div className="fm"><b>{fmt(f.spent)} / {fmt(f.total)}</b><span>DE spent</span></div>
                              <div className="fm"><b>{fmt(f.total - f.spent)}</b><span>DE remaining</span></div>
                            </div>
                            <div className="mini"><div style={{ width: fp.toFixed(1) + '%' }} /></div>
                          </div>
                          <div className="faction-body">
                            <div className="faction-actions">
                              <button type="button" className="secondary" onClick={() => set((st) => { const n = { ...st, f: [...st.f] as BiState['f'] }; n.f[i] = Object.fromEntries(RESEARCHES.map((r) => [r.id, r.costs.length])); return n; })}>Max {def.name}</button>
                              <button type="button" className="secondary" onClick={() => set((st) => { const n = { ...st, f: [...st.f] as BiState['f'] }; n.f[i] = {}; return n; })}>Clear {def.name}</button>
                              <button type="button" className="secondary" onClick={() => { set((st) => { const n = { ...st, f: [...st.f] as BiState['f'] }; [0, 1, 2].filter((j) => j !== i).forEach((j) => { n.f[j] = { ...st.f[i] }; }); return n; }); flash(def.name + ' levels copied to the other factions.'); }}>Copy {def.name} to the other factions</button>
                            </div>
                            <Rows scope={scope} s={s} set={set} twoCols />
                            <section className="faction-bd">
                              <h3>Research breakdown</h3>
                              <div className="bdl bdhead"><div className="bdr head"><span className="bdn">Research</span><span className="bdb"><span style={{ width: (tm ? (tl / tm) * 100 : 100).toFixed(1) + '%' }} /></span><span className="bdlv">Lv</span><span className="bdsp">Spent</span><span className="bdre">Left</span></div></div>
                              <div className="bd-body bd-scroll"><div className="bdl">
                                {f.rows.map((r) => (
                                  <div className={'bdr' + (r.left === 0 ? ' done' : '')} key={r.name}><span className="bdn">{r.name}</span>
                                    <span className="bdb"><span style={{ width: (r.max ? (r.lv / r.max) * 100 : 100).toFixed(0) + '%' }} /></span>
                                    <span className="bdlv">{r.lv}/{r.max}</span><span className="bdsp">{fmt(r.spent)}</span><span className="bdre">{r.left === 0 ? '✓' : fmt(r.left)}</span></div>
                                ))}
                                <div className="bdr bdtot"><span className="bdn">Total</span><span className="bdb"><span style={{ width: (tm ? (tl / tm) * 100 : 100).toFixed(1) + '%' }} /></span><span className="bdlv">{tl}/{tm}</span><span className="bdsp">{fmt(f.spent)}</span><span className="bdre">{fmt(f.total - f.spent)}</span></div>
                              </div></div>
                            </section>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </main>
          <aside className="side">
            <Summary s={s} />
            {tab === 't1' && <T1Breakdown s={s} open={wide} />}
          </aside>
        </div>
        <div className="footer">
          <p style={{ margin: 0, opacity: 0.8 }}>
            <strong>Data Attribution:</strong> Research cost data sourced from Discord Server's pinned messages.<br />
            Special thanks to <strong>Nomlette</strong> for compiling and sharing the accurate cost information.
          </p>
        </div>
      </div>
      {toast}
    </div>
  );
}
