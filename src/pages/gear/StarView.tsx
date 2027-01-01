import { MAXSTAR, STEPS, stepCost, type GearState } from './engine';
import { Value } from './LevelView';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const ALL = STEPS * MAXSTAR;
const KEYS = ['runes', 'ingots', 'legendary', 'mythic'] as const;
const NAMES = { runes: 'runes', ingots: 'gold ingots', legendary: 'legendary stones', mythic: 'mythic stones' };
const STARS = Array.from({ length: MAXSTAR }, (_, i) => i + 1);

/** Cost of promotion steps from..to-1 (0-based), for n pieces. */
function cost(from: number, to: number, n: number) {
  const t = { runes: 0, ingots: 0, legendary: 0, mythic: 0 };
  for (let i = from; i < to; i++) { const c = stepCost(i); KEYS.forEach((k) => { t[k] += c[k] * n; }); }
  return t;
}

interface Props { s: GearState; set: (f: (g: GearState) => GearState) => void }

export default function StarView({ s, set }: Props) {
  const n = s.pieces, done = s.pr.s * STEPS + s.pr.st;
  const total = cost(done, ALL, n);
  /** Set progress as a count of completed steps, 0..25. */
  const setDone = (v: number) => {
    const d = Math.max(0, Math.min(ALL, v));
    set((g) => ({ ...g, pr: { ...g.pr, s: Math.floor(d / STEPS), st: d % STEPS } }));
  };
  return (
    <div className="lvx promo">
      <div className="main-col">
        <div className="res4" aria-live="polite">
          {KEYS.map((k) => <div key={k}><div className="total">{fmt(total[k])}</div><div className="dim">{NAMES[k]}</div></div>)}
        </div>
        <div className="controls row">
          <div>Stars <Value label="Current stars" value={s.pr.s} onChange={(v) => setDone(Math.min(v, MAXSTAR) * STEPS + s.pr.st)} /></div>
          <div>Steps toward next <Value label="Steps done toward next star" value={s.pr.st} onChange={(v) => setDone(s.pr.s * STEPS + Math.min(v, STEPS - 1))} /></div>
          <div>Gear pieces <Value label="Number of gear pieces" value={n} onChange={(v) => set((g) => ({ ...g, pieces: v }))} /></div>
        </div>
        <div className="chart" role="group" aria-label="Rune cost of each promotion step. Choose a bar to set where you are.">
          {Array.from({ length: ALL }, (_, i) => (
            <button type="button" key={i} className={i < done ? 'done' : 'todo'} onClick={() => setDone(i + 1 === done ? i : i + 1)}
              title={`Star ${Math.floor(i / STEPS) + 1}, step ${(i % STEPS) + 1}: ${fmt(stepCost(i).runes * n)} runes`}
              aria-label={`Set progress to star ${Math.floor(i / STEPS) + 1}, step ${(i % STEPS) + 1}`}>
              <i style={{ height: (stepCost(i).runes / stepCost(ALL - 1).runes) * 100 + '%' }} />
            </button>
          ))}
        </div>
        <div className="axis" aria-hidden="true">{STARS.map((star) => <span key={star}>{star}★</span>)}</div>
        <p className="dim">Click a bar to set where you are. Bar height is the rune cost of that step.</p>
      </div>

      <div className="side-col">
        <div className="startables">
          {STARS.map((star) => {
            const base = (star - 1) * STEPS, end = star * STEPS;
            const left = cost(Math.max(base, done), end, n);
            const stone = (t: ReturnType<typeof cost>) => (t.mythic ? `${fmt(t.mythic)} MS.` : t.legendary ? `${fmt(t.legendary)} LS.` : '–');
            return (
              <div key={star} className="star-box">
              <table className="startable">
                <caption>{star - 1}★ → {star}★</caption>
                <thead><tr><th>Step</th><th>Runes</th><th>Ingots</th><th>Stones</th></tr></thead>
                <tbody>
                  {Array.from({ length: STEPS }, (_, i) => base + i).map((i) => {
                    const c = cost(i, i + 1, n);
                    return <tr key={i} className={i < done ? 'off' : ''}><td>{i - base + 1}{i < done ? ' ✓' : ''}</td><td>{fmt(c.runes)}</td><td>{fmt(c.ingots)}</td><td>{stone(c)}</td></tr>;
                  })}
                  <tr className="sum">
                    <td>Left</td>
                    {done >= end ? <td colSpan={3}>done</td> : <><td>{fmt(left.runes)}</td><td>{fmt(left.ingots)}</td><td>{stone(left)}</td></>}
                  </tr>
                </tbody>
              </table>
              </div>
            );
          })}
        </div>
        <p className="dim">{n > 1 ? `All figures are for ${n} pieces. ` : ''}LS. is legendary stones, MS. is mythic stones.</p>
      </div>
    </div>
  );
}
