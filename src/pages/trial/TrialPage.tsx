import { useRef, useState } from 'react';
import { usePersistentState } from '../../shared/usePersistentState';
import CarnivalTab from './CarnivalTab';
import { defaultInputs } from './data';
import HelpModal from './HelpModal';
import SettingsTab from './SettingsTab';
import TrackerTab from './TrackerTab';
import { STORAGE_KEY, cleanState, type Tab, type TrialState } from './state';
import './trial.css';

const TABS: [Tab, string][] = [['tracker', 'Tracker'], ['carnival', 'Carnival'], ['settings', 'Settings']];
const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export default function TrialPage() {
  const [state, setState] = usePersistentState<TrialState>(STORAGE_KEY, cleanState);
  const update = (f: (s: TrialState) => TrialState) => setState(f);
  const file = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState('');
  const [help, setHelp] = useState(false);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2200); };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'heroicTrialTracker', version: 1, state }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'heroic-trial-tracker.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); flash('Exported.');
  };
  const importJson = (f: File) => {
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(String(r.result)); setState(cleanState(j.state ?? j)); flash('Imported.'); } catch { flash('That file could not be read.'); } };
    r.readAsText(f);
  };
  const resetInputs = () => update((s) => ({ ...s, scen: { A: defaultInputs(s.settings), B: defaultInputs(s.settings) }, whatIf: false, active: 'A' }));

  return (
    <div className="page trial">
      <div className="container">
        <button className="help-btn" type="button" onClick={() => setHelp(true)} aria-haspopup="dialog"><span aria-hidden="true">?</span> How to use</button>
        <h1>Heroic Spirit Trial Tracker</h1>
        <p className="small">Add up your trial points, see which milestones you reach and what you still need for 1,000,000.</p>
        <div className="toolbar" role="group" aria-label="Save and share">
          <div className="tb-group">
            <button className="tb-btn" type="button" onClick={exportJson} title="Download this page's data as a JSON file"><svg viewBox="0 0 24 24" {...ICON}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg><span>Export JSON</span></button>
            <button className="tb-btn" type="button" onClick={() => file.current?.click()} title="Load a JSON file exported from this page"><svg viewBox="0 0 24 24" {...ICON}><path d="M12 16V5M7 9l5-5 5 5M5 20h14" /></svg><span>Import JSON</span></button>
            <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importJson(f); }} />
          </div>
          <button className="tb-btn tb-reset" type="button" onClick={resetInputs}><svg viewBox="0 0 24 24" {...ICON}><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg><span>Reset inputs</span></button>
        </div>
        <main>
          <div className="ws">
            <div className="tabs" role="tablist">
              {TABS.map(([id, label]) => <button key={id} className="tab" type="button" role="tab" aria-selected={state.tab === id} onClick={() => update((s) => ({ ...s, tab: id }))}>{label}</button>)}
            </div>
            {state.tab === 'tracker' && <TrackerTab state={state} update={update} />}
            {state.tab === 'carnival' && <CarnivalTab state={state} update={update} />}
            {state.tab === 'settings' && <SettingsTab state={state} update={update} />}
          </div>
        </main>
      </div>
      {help && <HelpModal onClose={() => setHelp(false)} />}
      <div className={'toast' + (toast ? ' show' : '')} role="status">{toast}</div>
    </div>
  );
}
