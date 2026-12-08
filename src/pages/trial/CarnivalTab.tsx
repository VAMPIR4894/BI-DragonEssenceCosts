import { DAYS } from './data';
import { carnival } from './engine';
import { fmt } from './fmt';
import type { TrialState } from './state';

interface Props { state: TrialState; update: (f: (s: TrialState) => TrialState) => void }

export default function CarnivalTab({ state, update }: Props) {
  const done = state.scen[state.active].carnival, c = carnival(done);
  const setTasks = (f: (arr: boolean[]) => boolean[]) => update((s) => ({ ...s, scen: { ...s.scen, [s.active]: { ...s.scen[s.active], carnival: f(s.scen[s.active].carnival) } } }));
  return (
    <>
      <div className="tiles">
        <div className="tile"><div className="k">Tasks done</div><div className="v">{c.tasksDone} / 75</div></div>
        <div className="tile"><div className="k">Carnival points</div><div className="v">{c.points} / 750</div></div>
        <div className="tile"><div className="k">Coins from tasks</div><div className="v">{c.taskCoins}</div></div>
        <div className="tile"><div className="k">Checkpoint coins</div><div className="v">{c.checkpointCoins} / 175</div></div>
        <div className="tile"><div className="k">Total coins</div><div className="v">{c.coins} / 250</div></div>
      </div>
      <div className="sec">Checkpoints <span className="warn">carnival points are separate from trial points</span></div>
      <div className="cpl">{c.checkpoints.map((k) => (
        <div key={k.points} className={'cp' + (k.reached ? ' on' : '')}><b>{k.points} pts {k.reached ? '✓' : ''}</b><small>{k.coins ? `${k.coins} coins` : k.item}</small></div>
      ))}</div>
      <div className="sec">Daily tasks</div>
      <div className="days">
        {DAYS.map((cats, d) => {
          const slice = done.slice(d * 15, d * 15 + 15), all = slice.every(Boolean), n = slice.filter(Boolean).length;
          return (
            <div className="card day" key={d}>
              <div className="dh"><b>Day {d + 1}</b><span className="dn">{n} / 15</span>
                <button className={'b ' + (all ? 'on' : 'ghost')} type="button" onClick={() => setTasks((arr) => arr.map((v, i) => (i >= d * 15 && i < d * 15 + 15 ? !all : v)))}>{all ? 'Unmark all' : 'Mark all'}</button>
              </div>
              {cats.map((cat, ci) => (
                <div className="cat" key={cat.name}><span>{cat.name}</span>
                  <div className="tiers5">
                    {cat.tiers.map((v, t) => {
                      const idx = d * 15 + ci * 5 + t;
                      return <label key={t} className={'ck' + (done[idx] ? ' on' : '')}><input type="checkbox" checked={done[idx]} onChange={(e) => setTasks((arr) => arr.map((x, i) => (i === idx ? e.target.checked : x)))} /> {fmt(v)}</label>;
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="note">Each task gives 1 Blue Flame Coin and 10 carnival points. Coins count toward the trial only while “Include carnival coins” is ticked on the Tracker tab.</p>
    </>
  );
}
