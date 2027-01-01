import { useMemo } from 'react';
import { GOAL, ITEMS, type Inputs, type Settings } from './data';
import { dailyTarget, itemsNeeded, minimalExtraShards, simulate } from './engine';
import { fmt } from './fmt';
import NumField from './NumField';
import { nz, setIn, type Scenario, type TrialState } from './state';

interface Props { state: TrialState; update: (f: (s: TrialState) => TrialState) => void }

function Results({ inputs, settings, part }: { inputs: Inputs; settings: Settings; part: 'main' | 'milestones' }) {
  const r = useMemo(() => simulate(inputs, settings), [inputs, settings]);
  const need = useMemo(() => itemsNeeded(r.gapTo1M, settings), [r, settings]);
  const dt = useMemo(() => dailyTarget(inputs, settings), [inputs, settings]);
  const minH = useMemo(() => minimalExtraShards(inputs, settings, GOAL, settings.points.heroicSpiritShard), [inputs, settings]);
  const min200 = useMemo(() => minimalExtraShards(inputs, settings, GOAL, 200), [inputs, settings]);
  const pct = Math.min(100, (r.totalPoints / GOAL) * 100), b = r.breakdown;
  const sources: [string, number][] = [['Trial points already earned', b.base], ['Inventory', b.inventory], ['Planned additions', b.planned], ['Daily plan (Heroic Spirit Shards)', b.daily], ['Coins exchanged for shards', b.coinsExchanged], ['Milestone Universal shards', b.milestoneUniversal]];
  if (part === 'milestones') {
    return (
      <>
      <div className="sec">Milestones</div>
      <div className="card"><div className="tw"><table>
        <thead><tr><th>Points</th><th>Coins</th><th>Universal shards</th><th>Pet essence</th><th>Status</th><th>Remaining</th></tr></thead>
        <tbody>{r.sortedMilestones.map((m, k) => {
          const st = r.claimedSet[k] ? 'claimed' : r.nextMilestone === m ? 'next' : 'locked';
          return <tr key={m.points} className={st}><td>{fmt(m.points)}</td><td>{fmt(m.coins)}</td><td>{fmt(m.universal)}</td><td>{m.petEssence === null ? '?' : fmt(m.petEssence)}</td><td><span className="tag">{st}</span></td><td>{r.claimedSet[k] ? '—' : fmt(Math.max(0, m.points - r.totalPoints))}</td></tr>;
        })}</tbody>
      </table></div></div>
      </>
    );
  }
  return (
    <>
      <div className="big"><b>{fmt(r.totalPoints)}</b><span>trial points · {r.gapTo1M ? `${fmt(r.gapTo1M)} to 1,000,000` : '1,000,000 reached ✓'}</span></div>
      <div className="bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
      <div className="tiles">
        <div className="tile"><div className="k">Progress</div><div className="v">{pct.toFixed(1)}%</div></div>
        <div className="tile"><div className="k">Next milestone</div><div className="v">{r.nextMilestone ? fmt(r.nextMilestone.points) : '—'}<small>{r.nextMilestone ? ` · ${fmt(r.gapToNext ?? 0)} to go` : ''}</small></div></div>
        <div className="tile"><div className="k">Blue Flame Coins</div><div className="v">{fmt(r.totalCoinsEarned)}<small> earned · {fmt(r.leftoverCoins)} left</small></div></div>
        <div className="tile"><div className="k">Universal shards</div><div className="v">{fmt(r.totalUniversalShards)}</div></div>
      </div>
      <div className="cols">
        <div className="card">
          <h3>What you still need</h3>
          {!r.gapTo1M ? <div className="row"><span>Goal reached</span><span>✓</span></div> : (
            <>
              <div className="row"><span>Heroic Spirit Shards</span><span>{fmt(need.heroicSpiritShard)}</span></div>
              <div className="row"><span>200-point items (UW / Meteoric / Mythic / Legendary)</span><span>{fmt(need.item200)}</span></div>
              <div className="row"><span>Epic hero shards</span><span>{fmt(need.epicHeroShard)}</span></div>
              <div className="row"><span>Diamonds from packs</span><span>{fmt(need.diamondsFromPacks)}</span></div>
              <div className="row"><span>…or Blue Flame Coins (exchange)</span><span>{fmt(need.coins)}</span></div>
              <div className="row total"><span>Fewest extra Heroic Spirit Shards (with cascade)</span><span>{fmt(minH)}</span></div>
              <div className="row total"><span>Fewest extra 200-point items (with cascade)</span><span>{fmt(min200)}</span></div>
              {dt && <div className="row"><span>Daily target ({dt.days} days)</span><span>{fmt(dt.pointsPerDay)} pts ≈ {fmt(dt.shardsPerDay)} shards / day</span></div>}
            </>
          )}
        </div>
        <div className="card">
          <h3>Where the points come from</h3>
          {sources.map(([label, v]) => <div className="row" key={label}><span>{label}</span><span>{fmt(v)}</span></div>)}
          <div className="row total"><span>Total points</span><span>{fmt(r.totalPoints)}</span></div>
          <div className="row"><span>Coins earned (all sources)</span><span>{fmt(r.totalCoinsEarned)}</span></div>
          <div className="row"><span>of which carnival</span><span>{fmt(settings.includeCarnivalCoins ? r.carnival.coins : 0)}</span></div>
          <div className="row"><span>Leftover coins</span><span>{fmt(r.leftoverCoins)}</span></div>
          <div className="row"><span>Universal shards</span><span>{fmt(r.totalUniversalShards)}</span></div>
        </div>
      </div>
    </>
  );
}

export default function TrackerTab({ state, update }: Props) {
  const { settings, whatIf, active } = state, cur = state.scen[active];
  const set = (path: string) => (v: string) => update((s) => ({ ...s, scen: { ...s.scen, [s.active]: setIn(s.scen[s.active], path, nz(v, path === 'daily.daysRemaining' ? 60 : 1e9)) } }));
  const a = useMemo(() => simulate(state.scen.A, settings), [state.scen.A, settings]);
  const b = useMemo(() => simulate(state.scen.B, settings), [state.scen.B, settings]);
  const diff = b.totalPoints - a.totalPoints;
  const pick = (s: Scenario) => update((st) => ({ ...st, active: s }));
  return (
    <>
      <div className="sec">What-if mode
        <button className={'b ' + (whatIf ? 'on' : 'ghost')} type="button" onClick={() => update((s) => ({ ...s, whatIf: !s.whatIf, active: s.whatIf ? 'A' : s.active }))}>{whatIf ? 'On' : 'Off'}</button>
        {whatIf && <>
          <button className={'b ' + (active === 'A' ? 'on' : 'ghost')} type="button" onClick={() => pick('A')}>Edit A</button>
          <button className={'b ' + (active === 'B' ? 'on' : 'ghost')} type="button" onClick={() => pick('B')}>Edit B</button>
          <button className="b ghost" type="button" onClick={() => update((s) => ({ ...s, scen: { ...s.scen, B: JSON.parse(JSON.stringify(s.scen.A)) } }))}>Copy A → B</button>
        </>}
      </div>
      {whatIf && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="cmp">
            <div className="tile"><div className="k">Scenario A</div><div className="v">{fmt(a.totalPoints)}</div></div>
            <div className="tile"><div className="k">Scenario B</div><div className="v">{fmt(b.totalPoints)}</div></div>
            <div className="tile"><div className="k">B minus A</div><div className={'v ' + (diff > 0 ? 'pos' : diff < 0 ? 'neg' : '')}>{diff > 0 ? '+' : ''}{fmt(diff)}</div></div>
          </div>
          <div className="note">Gap to 1,000,000: A {fmt(a.gapTo1M)} · B {fmt(b.gapTo1M)}. Coins left: A {fmt(a.leftoverCoins)} · B {fmt(b.leftoverCoins)}.</div>
        </div>
      )}
      <div className="tlayout">
        <div className="pin" aria-hidden="true">
          <b>{fmt((active === 'A' ? a : b).totalPoints)}</b> points · {(active === 'A' ? a : b).gapTo1M ? `${fmt((active === 'A' ? a : b).gapTo1M)} to go` : 'goal reached'}
        </div>
        <div className="tin">
          <div className="opts"><span>Options</span>
            {([['exchangeCoins', 'Exchange coins for shards'], ['includeCarnivalCoins', 'Include carnival coins']] as const).map(([key, label]) => (
              <label key={key} className={'ck' + (settings[key] ? ' on' : '')}><input type="checkbox" checked={settings[key]} onChange={(e) => update((st) => ({ ...st, settings: { ...st.settings, [key]: e.target.checked } }))} /> {label}</label>
            ))}
          </div>
          <h2 className="sec">Inputs{whatIf ? ` (scenario ${active})` : ''}</h2>
        <div className="stack">
          <div className="card"><h3>Current inventory</h3><div className="fields">
            {ITEMS.map(([k, label]) => <NumField key={k} id={'inv.' + k} label={label} value={cur.inv[k]} onChange={set('inv.' + k)} />)}
            <NumField id="inv.currentCoins" label="Blue Flame Coins now" value={cur.inv.currentCoins} onChange={set('inv.currentCoins')} />
            <NumField id="inv.currentTrialPoints" label="Trial points already earned" value={cur.inv.currentTrialPoints} onChange={set('inv.currentTrialPoints')} />
          </div></div>
          <div className="card"><h3>Planned additions (one-off)</h3><div className="fields">
            {ITEMS.map(([k, label]) => <NumField key={k} id={'plan.' + k} label={label} value={cur.plan[k]} onChange={set('plan.' + k)} />)}
            <NumField id="plan.coins" label="Blue Flame Coins" value={cur.plan.coins} onChange={set('plan.coins')} />
          </div></div>
          <div className="card"><h3>Daily plan</h3><div className="fields">
            <NumField id="daily.daysRemaining" label="Days remaining" value={cur.daily.daysRemaining} onChange={set('daily.daysRemaining')} />
            <NumField id="daily.heroicSpiritShard" label="Heroic Spirit Shards / day" value={cur.daily.heroicSpiritShard} onChange={set('daily.heroicSpiritShard')} />
            <NumField id="daily.coinsBought" label="Coins bought / day" value={cur.daily.coinsBought} onChange={set('daily.coinsBought')} />
          </div><div className="note">Adds {fmt(cur.daily.heroicSpiritShard * cur.daily.daysRemaining)} Heroic Spirit Shards and {fmt(cur.daily.coinsBought * cur.daily.daysRemaining)} coins in total.</div></div>
        </div>
          </div>
        <div className="tout"><Results inputs={cur} settings={settings} part="main" /></div>
      </div>
      <Results inputs={cur} settings={settings} part="milestones" />
    </>
  );
}
