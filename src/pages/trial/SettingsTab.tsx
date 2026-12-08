import type { TrialState } from './state';

interface Props { state: TrialState; update: (f: (s: TrialState) => TrialState) => void }

export default function SettingsTab({ state, update }: Props) {
  const s = state.settings;
  const flag = (key: 'exchangeCoins' | 'includeCarnivalCoins', label: string) => (
    <label className={'ck' + (s[key] ? ' on' : '')}><input type="checkbox" checked={s[key]} onChange={(e) => update((st) => ({ ...st, settings: { ...st.settings, [key]: e.target.checked } }))} /> {label}</label>
  );
  return (
    <div className="card"><h3>Exchange and options</h3>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>{flag('exchangeCoins', 'Exchange coins for shards')}{flag('includeCarnivalCoins', 'Include carnival coins')}</div>
    </div>
  );
}
