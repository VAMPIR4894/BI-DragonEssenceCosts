import { useState } from 'react';
import { Toolbar, useToast } from '../../shared/CalcKit';
import { usePersistentState } from '../../shared/usePersistentState';
import CarnivalTab from './CarnivalTab';
import { defaultInputs } from './data';
import HelpModal from './HelpModal';
import TrackerTab from './TrackerTab';
import { STORAGE_KEY, cleanState, type Tab, type TrialState } from './state';
import './trial.css';

const TABS: [Tab, string][] = [['tracker', 'Tracker'], ['carnival', 'Carnival']];

export default function TrialPage() {
  const [state, setState] = usePersistentState<TrialState>(STORAGE_KEY, cleanState);
  const update = (f: (s: TrialState) => TrialState) => setState(f);
  const [toast, flash] = useToast();
  const [help, setHelp] = useState(false);

  const resetInputs = () => update((s) => ({ ...s, scen: { A: defaultInputs(s.settings), B: defaultInputs(s.settings) }, whatIf: false, active: 'A' }));

  const onReset = () => { const prev = state; resetInputs(); flash('Inputs reset.', () => setState(prev)); };

  return (
    <div className="page trial">
      <div className="container">
        <button className="help-btn" type="button" onClick={() => setHelp(true)} aria-haspopup="dialog"><span aria-hidden="true">?</span> How to use</button>
        <h1>Heroic Spirit Trial Tracker</h1>
        <p className="small">Add up your trial points, see which milestones you reach and what you still need for 1,000,000.</p>
        <Toolbar state={state} flash={flash} onReset={onReset} />
        <main>
          <div className="ws">
            <div className="tabs" role="tablist">
              {TABS.map(([id, label]) => <button key={id} className="tab" type="button" role="tab" aria-selected={state.tab === id} onClick={() => update((s) => ({ ...s, tab: id }))}>{label}</button>)}
            </div>
            {state.tab === 'tracker' && <TrackerTab state={state} update={update} />}
            {state.tab === 'carnival' && <CarnivalTab state={state} update={update} />}
          </div>
        </main>
      </div>
      {help && <HelpModal onClose={() => setHelp(false)} />}
      {toast}
    </div>
  );
}
