import { Toolbar, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import { DEFAULTS, STORAGE_KEY, normalize, type GearState, type GearTab } from './engine';
import LevelView from './LevelView';
import StarView from './StarView';
import './gear.css';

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
        <div className="topbar">
            <div className="tabs" role="tablist" aria-label="Calculator mode">
              {([['lv', 'Level upgrades'], ['pr', 'Star promotions']] as [GearTab, string][]).map(([id, label], i, arr) => (
                <button key={id} className="tab" role="tab" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
                  onClick={() => set((g) => ({ ...g, tab: id }))}
                  onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { set((g) => ({ ...g, tab: arr[1 - i][0] })); } }}>{label}</button>
              ))}
            </div>
            <Toolbar state={s} flash={flash} onReset={onReset} />
        </div>
        {tab === 'lv' ? <LevelView s={s} set={set} /> : <StarView s={s} set={set} />}
      </div>
      {toast}
    </div>
  );
}
