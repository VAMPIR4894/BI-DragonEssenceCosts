import { useEffect } from 'react';

export default function HelpModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="help-back" onClick={onClose}>
      <div className="help-box" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}>
        <div className="help-head"><h2 id="help-title">How to use the tracker</h2>
          <button className="help-x" type="button" aria-label="Close" onClick={onClose}>×</button></div>
        <div className="help-body">
          <h3>1. Enter what you have</h3>
          <p>On the <b>Tracker</b> tab, fill in <b>Current inventory</b> (items, Blue Flame Coins and the trial points you already have), <b>Planned additions</b> (one-off items or coins you expect to get) and the <b>Daily plan</b> (days left, Heroic Spirit Shards and coins you will get each day). Leave a field empty for 0.</p>
          <h3>2. Read the results</h3>
          <ul>
            <li><b>Total points</b> and the bar show how close you are to 1,000,000.</li>
            <li><b>What you still need</b> shows the Heroic Spirit Shards, 200-point items, Epic hero shards, diamonds from packs or coins that would close the gap, and the fewest extra shards or items once milestone rewards are counted.</li>
            <li><b>Where the points come from</b> splits the total by source.</li>
            <li>The <b>Milestones</b> table shows which rewards are claimed, which is next and how far away it is.</li>
          </ul>
          <h3>3. Compare plans with What-if mode</h3>
          <p>Turn <b>What-if mode</b> on to keep two scenarios, A and B. Use <b>Edit A</b> / <b>Edit B</b> to switch which one you are changing, <b>Copy A → B</b> to start B from A, and read the difference in the comparison box.</p>
          <h3>4. Carnival tab</h3>
          <p>Tick the carnival tasks you have done (75 across 5 days). It adds up your carnival points, checkpoints and Blue Flame Coins. Carnival points are separate from trial points; only the coins feed the tracker, and only while <b>Include carnival coins</b> is ticked on the Tracker tab.</p>
          <h3>5. Options</h3>
          <p>Points per item, milestone rewards and the exchange rate are fixed. Above the inputs on the Tracker tab you choose whether to <b>exchange coins for shards</b> and whether to <b>include carnival coins</b>.</p>
          <h3>Saving</h3>
          <p>Everything is saved in this browser automatically. <b>Download save</b> keeps a file of all your calculators and <b>Load save</b> restores it, for example on another device. <b>Reset</b> clears your inputs but keeps your options.</p>
        </div>
      </div>
    </div>
  );
}
