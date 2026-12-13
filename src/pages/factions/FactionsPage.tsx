import { type ReactNode } from 'react';
import { Toolbar, clamp, fmt, toInt, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import {
  AW_N, GEAR, HERO, MAXH, STAR_TOTAL, STARS, STEP, STEPS, STORAGE_KEY, TRAIT_MAXN, awakeLeft, awakeName, cleanState, cost, countR, freshFaction,
  nextTrait, setCount, starsLeft, total, traitN, traitsFromN, type FactionsState, type Hero, type Rarity, type Tab
} from './engine';
import { RELICS, PRONGS_PER_STAR, TIERS, TOTAL as RELIC_TOTAL } from '../relics/engine';
import { IRON } from '../uw/engine';
import './factions.css';

const FACTIONS = [
  { name: 'League', cls: 'league', icon: '/img/league.png' },
  { name: 'Horde', cls: 'horde', icon: '/img/horde.png' },
  { name: 'Nature', cls: 'nature', icon: '/img/nature.png' }
];
const RES: [keyof ReturnType<typeof total>, string][] = [['shards', 'Hero Shards'], ['soul', 'Soul Stones'], ['diamonds', 'Diamonds']];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const TN = ['Gold', 'Red', 'Silver'];

function Tiles({ c }: { c: ReturnType<typeof total> }) {
  return <div className="tiles">{RES.map(([k, l]) => <div className="tile" key={k}><div className="k">{l}</div><div className="v">{fmt(c[k])}</div></div>)}</div>;
}
function Rows({ list }: { list: [string, string, boolean?][] }) {
  return <>{list.map((x, i) => <div className={'row' + (x[2] ? ' total' : '')} key={i}><span>{x[0]}</span><span>{x[1]}</span></div>)}</>;
}
function Stepper({ id, label, val, max, onSet, mini }: { id: string; label: string; val: number; max: number; onSet: (v: number) => void; mini?: boolean }) {
  const body = (
    <>
      <button className="nb minus" type="button" aria-label={'Lower ' + label} disabled={val <= 0} onClick={() => onSet(val - 1)}>−</button>
      <input id={id} type="number" min={0} max={max} inputMode="numeric" value={val} aria-label={label} onChange={(e) => onSet(toInt(e.target.value))} />
      <button className="nb plus" type="button" aria-label={'Raise ' + label} disabled={val >= max} onClick={() => onSet(val + 1)}>+</button>
    </>
  );
  return mini ? <span className="mini">{body}</span> : <div className="stepper">{body}</div>;
}

function StarTiers({ h, idx, onPip }: { h: Hero; idx: number; onPip: (p: number) => void }) {
  const P = h[1] * STEPS + h[2];
  return (
    <div className="tiers">
      {[0, 1, 2].map((t) => {
        const doneIn = clamp(Math.floor(P / STEPS) - t * 5, 0, 5);
        return (
          <div className={'tier t' + t} key={t}>
            <div className="tl"><b>{TN[t]} stars</b><span>{doneIn} / 5 · {fmt(sum(STEP[h[0]].slice(t * 5, t * 5 + 5)) * STEPS)} shards</span></div>
            <div className="sgrid">
              {[0, 1, 2, 3, 4].map((o) => {
                const st = t * 5 + o, n = o + 1, full = P >= (st + 1) * STEPS, c = STEP[h[0]][st];
                return (
                  <div className={'sb' + (full ? ' full' : '')} key={st}>
                    <div className="sbh"><span className="sg" aria-hidden="true">{'★'.repeat(n)}</span><small>{full ? 'done ✓' : fmt(c * STEPS) + ' shards'}</small></div>
                    <div className="pips">
                      {[0, 1, 2, 3, 4].map((k) => {
                        const i = st * STEPS + k;
                        return <button key={k} className={'pip' + (i < P ? ' done' : i === P ? ' next' : '')} type="button" aria-pressed={i < P}
                          aria-label={`Hero ${idx + 1}, ${TN[t].toLowerCase()} star ${n}, step ${k + 1}, ${c} shards`} onClick={() => onPip(i)}>{k + 1}</button>;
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
  );
}

function HeroRow({ h, k, set }: { h: Hero; k: number; set: (fn: (h: Hero) => void) => void }) {
  const name = 'Hero ' + (k + 1), left = starsLeft(h[0], h[1], h[2]), aw = h[4] || 0, nx = nextTrait(h[3]);
  return (
    <div className={'hrow ' + (h[0] === 'm' ? 'mythic' : 'legend')}>
      <div className="hn"><b>{name}</b><span>{left === 0 ? 'Stars maxed ✓' : fmt(left) + ' shards left'}</span></div>
      <button className="mx" type="button" disabled={left === 0} onClick={() => set((x) => { x[1] = STARS; x[2] = 0; })}>Max stars</button>
      <button className="mx ghost" type="button" disabled={h[1] === 0 && h[2] === 0} onClick={() => set((x) => { x[1] = 0; x[2] = 0; x[3] = [0, 0, 0, 0]; })}>Clear</button>
      <StarTiers h={h} idx={k} onPip={(i) => set((x) => {
        const cur = x[1] * STEPS + x[2], np = cur === i + 1 ? i : i + 1;
        x[1] = Math.floor(np / STEPS); x[2] = x[1] >= STARS ? 0 : np % STEPS; if (x[1] < STARS) x[3] = [0, 0, 0, 0];
      })} />
      {h[0] === 'l' && (
        <div className="htr aw"><label>Awakening</label>
          <Stepper mini id={`aw-${k}`} label={`${name} awakening rows done`} val={aw} max={AW_N} onSet={(v) => set((x) => { x[4] = clamp(v, 0, AW_N); })} />
          <span className="of">/ {AW_N} rows</span>
          <span className="of nx">{awakeName(aw)}{aw >= AW_N ? '' : ` · ${fmt(awakeLeft(aw, 0))} shards, ${awakeLeft(aw, 1)} soul stones left`}</span>
          <button className="mx" type="button" disabled={aw >= AW_N} onClick={() => set((x) => { x[4] = AW_N; })}>Max</button>
        </div>
      )}
      <div className={'htr' + (h[1] < STARS ? ' off' : '')}><label>Traits</label>
        {h[1] < STARS ? <span className="of">Max the stars first to unlock traits</span> : (
          <>
            <Stepper mini id={`tr-${k}`} label={`${name} trait levels done`} val={traitN(h[3])} max={TRAIT_MAXN} onSet={(v) => set((x) => { x[3] = traitsFromN(v); })} />
            <span className="of">/ {TRAIT_MAXN} levels</span>
            {h[3].map((lv, i) => <span className="tc" key={i}><em>T{i + 1}</em><b>{lv === 0 ? '🔒' : lv}</b></span>)}
            <span className="of nx">{nx ? `Next: T${nx.k + 1}${h[3][nx.k] === 0 ? ' unlock' : ' → ' + nx.to}` : 'All traits maxed ✓'}</span>
            <button className="mx" type="button" disabled={traitN(h[3]) >= TRAIT_MAXN} onClick={() => set((x) => { x[3] = traitsFromN(TRAIT_MAXN); })}>Max</button>
          </>
        )}
      </div>
    </div>
  );
}

const tierText = (r: Rarity): [string, string][] => [0, 5, 10].map((o, i) => [TN[i] + ' stars 1–5', fmt(sum(STEP[r].slice(o, o + 5)) * STEPS) + ' shards']);
const Card = ({ title, children }: { title: ReactNode; children: ReactNode }) => <div className="card"><h3>{title}</h3>{children}</div>;

export default function FactionsPage() {
  const [s, setS] = usePersistentState<FactionsState>(STORAGE_KEY, cleanState);
  const [toast, flash] = useToast();
  const tab = s.tab, fi = tab === 'all' ? -1 : Number(tab[1]);
  const clone = (st: FactionsState): FactionsState => ({ ...st, f: st.f.map((f) => f.map((h) => [h[0], h[1], h[2], [...h[3]], h[4]] as Hero)) });
  const edit = (fn: (f: Hero[]) => void) => setS((st) => { const n = clone(st); fn(n.f[fi]); return n; });
  const reset = () => {
    const prev = s;
    setS((st) => { const n = clone(st); if (st.tab === 'all') n.f = [0, 1, 2].map(freshFaction); else n.f[Number(st.tab[1])] = freshFaction(Number(st.tab[1])); return n; });
    flash('Reset to the standard heroes.', () => setS(prev));
  };

  const nav = (
    <div className="fnav" role="tablist" aria-label="Faction">
      {FACTIONS.map((fa, i) => {
        const f = s.f[i];
        return (
          <button key={fa.name} type="button" role="tab" className={'fn ' + fa.cls} aria-selected={tab === 'f' + i} onClick={() => setS((st) => ({ ...st, tab: ('f' + i) as Tab }))}>
            <img src={fa.icon} alt="" /><span><b>{fa.name}</b><span className="s">{countR(f, 'm')} Mythic · {countR(f, 'l')} Legendary</span></span>
          </button>
        );
      })}
      <button type="button" role="tab" className="fn" aria-selected={tab === 'all'} onClick={() => setS((st) => ({ ...st, tab: 'all' }))}>
        <span className="allico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.5 5.5L20 9.5l-4 4 1 6L12 16.8 7 19.5l1-6-4-4 5.5-1z" /></svg></span>
        <span><b>All factions</b><span className="s">{sum(s.f.map((f) => f.length))} heroes</span></span>
      </button>
    </div>
  );

  let body: ReactNode;
  if (tab === 'all') {
    const nm = sum(s.f.map((f) => countR(f, 'm'))), nl = sum(s.f.map((f) => countR(f, 'l')));
    body = (
      <div className="ws">
        <div className="ws-head"><div><h2>All factions</h2><div className="sub">Grand total of what is still needed</div></div></div>
        <div className="sec">Per faction</div>
        <div className="fsum">{FACTIONS.map((fa, i) => {
          const f = s.f[i], c = cost(f);
          return <div className={'card ' + fa.cls} key={fa.name}><h3><img src={fa.icon} alt="" />{fa.name}</h3>
            <Rows list={[['Heroes', `${f.length} (${countR(f, 'm')} Mythic, ${countR(f, 'l')} Legendary)`], ['Hero Shards', fmt(c.shards)], ['Soul Stones', fmt(c.soul)], ['Diamonds', fmt(c.diamonds)]]} /></div>;
        })}</div>
        <div className="sec">Grand total — {nm} Mythic + {nl} Legendary</div>
        <Tiles c={total(s)} />
        <p className="note">Set each hero's rarity and stars on its faction tab.</p>
      </div>
    );
  } else {
    const fa = FACTIONS[fi], f = s.f[fi], c = cost(f), n = f.length;
    const traitsAll = (fn: (h: Hero) => void) => edit((l) => l.forEach(fn));
    body = (
      <div className={'ws ' + fa.cls}>
        <div className="ws-head"><img src={fa.icon} alt="" /><div><h2>{fa.name}</h2><div className="sub">{n} heroes · {n * GEAR.count} gear pieces</div></div>
          <div className="heroes">
            {([['m', 'Mythic heroes'], ['l', 'Legendary heroes']] as [Rarity, string][]).map(([r, label]) => (
              <div className="hbox" key={r}><label htmlFor={'cnt-' + r}>{label}</label>
                <Stepper id={'cnt-' + r} label={label} val={countR(f, r)} max={MAXH} onSet={(v) => setS((st) => { const m = clone(st); m.f[fi] = setCount(m.f[fi], r, v); return m; })} /></div>
            ))}
          </div>
        </div>
        <div className="sec">Still needed</div>
        <Tiles c={c} />
        <div className="sec head2">Heroes
          <button className="mx" type="button" onClick={() => traitsAll((h) => { h[1] = STARS; h[2] = 0; })}>Max all stars</button>
          <button className="mx ghost" type="button" onClick={() => traitsAll((h) => { h[1] = 0; h[2] = 0; h[3] = [0, 0, 0, 0]; })}>Clear stars</button>
          <button className="mx" type="button" title="Only heroes with maxed stars" onClick={() => traitsAll((h) => { if (h[1] >= STARS) h[3] = traitsFromN(TRAIT_MAXN); })}>Max all traits</button>
          <button className="mx ghost" type="button" onClick={() => traitsAll((h) => { h[3] = [0, 0, 0, 0]; })}>Clear traits</button>
        </div>
        <div className="hlist">{f.map((h, k) => <HeroRow key={k} h={h} k={k} set={(fn) => edit((l) => fn(l[k]))} />)}</div>
        <p className="note">Stars go in 3 tiers of 5: gold, then red, then silver. Each star is 5 steps. Tap a step to mark everything up to it as done (tap the last done step to undo). Traits open once the stars of a hero are maxed, then go in a fixed order: T1 to level 5, then T2, T3 and T4 to 5, then back to T1 up to 10, and so on to 30. Just enter how many trait levels are done. Legendary heroes also have an Awakening counter (19 rows: Tier 0, then Tier 1–3 levels 0–5). Shards include stars, awakening and trait upgrades.</p>
        <div className="sec">Cost per hero</div>
        <div className="cards">
          <Card title="⭐ Mythic stars"><Rows list={[...tierText('m'), ['Total', fmt(STAR_TOTAL.m) + ' shards', true]]} /></Card>
          <Card title="🌟 Legendary stars"><Rows list={[...tierText('l'), ['Total', fmt(STAR_TOTAL.l) + ' shards', true]]} /></Card>
          <Card title="🔁 Legendary → Mythic"><Rows list={[['Tier 0', '5 shards + 1 Soul Stone'], ['Tier 1 (Lv 0–5)', '65 shards + 2 Soul Stones'], ['Tier 2 (Lv 0–5)', '105 shards + 2 Soul Stones'], ['Tier 3 (Lv 0–5)', '170 shards + 4 Soul Stones'], ['Total', `${fmt(awakeLeft(0, 0))} shards + ${awakeLeft(0, 1)} Soul Stones`, true]]} /></Card>
          <Card title="🛡️ Gear (4 per hero)"><Rows list={[['Upgrade', '750 Gold Ingots + 195,000 Runes'], ['Promotion', '6,000 Gold Ingots + 500,000 Runes'], ['Promotion stones', '50 Legendary + 10 Mythical'], ['Total per gear', '6,750 Gold + 695,000 Runes', true]]} /></Card>
          <Card title="📚 Skills"><Rows list={[['Skills per hero', '5'], ['Cost per skill', '25,000 Skill Books'], ['Total per hero', fmt(HERO.books) + ' Skill Books', true]]} /></Card>
          <Card title="💎 Trait unlock"><Rows list={[['Trait 1', '200 diamonds'], ['Trait 2', '500 diamonds'], ['Trait 3', '1,000 diamonds'], ['Trait 4', '2,000 diamonds'], ['Total per hero', '3,700 diamonds', true]]} /></Card>
          <Card title="🧬 Trait levels"><Rows list={[['Each trait: 29 upgrades × 10', '290 shards', true]]} /></Card>
          <Card title="⚔️ Unique weapon"><Rows list={[['UW max level', fmt(HERO.uw) + ' UW shards'], ['Star upgrades (5★ × 5 prongs)', fmt(sum(IRON)) + ' Meteoric Iron'], ['Total per hero', `${fmt(HERO.uw)} UW shards + ${fmt(sum(IRON))} Meteoric Iron`, true]]} /></Card>
          <Card title="🏺 Relics (3 per account)"><Rows list={[...TIERS.map((t): [string, string] => [t.name + ' stars', fmt(sum(t.c) * PRONGS_PER_STAR) + ' relic shards']), ['Total per relic', fmt(RELIC_TOTAL) + ' relic shards', true], [`All ${RELICS} relics`, fmt(RELIC_TOTAL * RELICS) + ' relic shards', true]]} /></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="page fac">
      <div className="container">
        <h1>Faction Costs</h1>
        <p className="small">Track your heroes' stars, awakening and traits and see the hero shards, soul stones and diamonds you still need.</p>
        {nav}
        <Toolbar state={s} flash={flash} onReset={reset} />
        <main>{body}</main>
      </div>
      {toast}
    </div>
  );
}

