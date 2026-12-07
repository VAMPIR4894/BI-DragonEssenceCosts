import { ITEMS, defaultSettings } from './data';
import NumField from './NumField';
import { nz, setIn, type TrialState } from './state';

interface Props { state: TrialState; update: (f: (s: TrialState) => TrialState) => void }

export default function SettingsTab({ state, update }: Props) {
  const s = state.settings;
  const set = (path: string, pet = false) => (v: string) => update((st) => ({ ...st, settings: setIn(st.settings, path, pet && v === '' ? null : nz(v)) }));
  const flag = (key: 'exchangeCoins' | 'includeCarnivalCoins', label: string) => (
    <label className={'ck' + (s[key] ? ' on' : '')}><input type="checkbox" checked={s[key]} onChange={(e) => update((st) => ({ ...st, settings: { ...st.settings, [key]: e.target.checked } }))} /> {label}</label>
  );
  return (
    <>
      <div className="cols">
        <div className="card"><h3>Points per item</h3><div className="fields">
          {ITEMS.map(([k, label]) => <NumField key={k} id={'points.' + k} label={label} value={s.points[k]} onChange={set('points.' + k)} />)}
        </div></div>
        <div className="card"><h3>Exchange and options</h3><div className="fields">
          <NumField id="coinsPerShard" label="Coins per Heroic Spirit Shard" value={s.coinsPerShard} onChange={set('coinsPerShard')} />
          <NumField id="universalShardPoints" label="Points per Universal shard" value={s.universalShardPoints} onChange={set('universalShardPoints')} />
          <NumField id="eventDays" label="Event days" value={s.eventDays} onChange={set('eventDays')} />
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>{flag('exchangeCoins', 'Exchange coins for shards')}{flag('includeCarnivalCoins', 'Include carnival coins')}</div>
        <p className="note"><span className="warn">Unverified, check in game:</span> Universal shards counting as Heroic Spirit Shards when consumed, and the 10 coins = 1 shard exchange rate.</p></div>
      </div>
      <div className="sec">Milestones <span className="warn">the two 15s at 120,000 and 200,000 may be a typo in the source, edit if needed</span></div>
      <div className="card tw"><table>
        <thead><tr><th>Points</th><th>Coins</th><th>Universal shards</th><th>Pet essence (optional)</th></tr></thead>
        <tbody>{s.milestones.map((m, k) => (
          <tr key={k}>
            {(['points', 'coins', 'universal', 'petEssence'] as const).map((f) => (
              <td key={f}><input className="f" type="number" min={0} inputMode="numeric" aria-label={`Milestone ${k + 1} ${f}`} placeholder={f === 'petEssence' ? '?' : '0'} value={m[f] ?? ''} onChange={(e) => set(`milestones.${k}.${f}`, f === 'petEssence')(e.target.value)} /></td>
            ))}
          </tr>
        ))}</tbody>
      </table></div>
      <div style={{ marginTop: 14 }}><button className="b ghost" type="button" onClick={() => update((st) => ({ ...st, settings: defaultSettings() }))}>Reset settings to defaults</button></div>
    </>
  );
}
