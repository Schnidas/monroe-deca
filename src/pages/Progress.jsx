import { useRef } from 'react';
import { EXAMS } from '../data/events.js';
import { useStore, streak, exportData, importData, resetData } from '../lib/store.js';

export default function Progress() {
  const s = useStore();
  const file = useRef();
  const areaTotals = {};
  s.tests.forEach((t) => Object.entries(t.areas || {}).forEach(([a, [c, n]]) => { areaTotals[a] = areaTotals[a] || [0, 0]; areaTotals[a][0] += c; areaTotals[a][1] += n; }));
  const areas = Object.entries(areaTotals).filter(([, [, n]]) => n >= 2).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const mastered = Object.values(s.cards).filter((c) => c.box >= 3).length;
  const last = s.tests.slice(-20);
  return (
    <div>
      <h1>My progress</h1>
      <p className="muted">Saved in this browser only. Export a backup to move it to another device.</p>
      <div className="grid g4" style={{ margin: '1rem 0' }}>
        <div className="card stat"><b>{streak(s.activity)}🔥</b><span>day streak</span></div>
        <div className="card stat"><b>{Object.keys(s.activity).length}</b><span>days studied</span></div>
        <div className="card stat"><b>{mastered}</b><span>flashcards mastered</span></div>
        <div className="card stat"><b>{Object.keys(s.missed).length}</b><span>questions to re-test</span></div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>Test scores</h2>
          {!last.length && <p className="muted">Take a practice test to start tracking.</p>}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 140, marginTop: '.5rem' }}>
            {last.map((t, i) => { const p = Math.round((t.correct / t.total) * 100); return <div key={i} title={`${t.date} · ${EXAMS[t.exam]?.short} · ${p}%`} style={{ flex: 1, height: `${Math.max(4, p)}%`, background: p >= 70 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)', borderRadius: 4 }} />; })}
          </div>
          {last.length > 0 && <p className="tiny muted">Last {last.length} tests, oldest to newest.</p>}
        </div>
        <div className="card">
          <h2>Weakest areas</h2>
          {!areas.length && <p className="muted">Not enough data yet.</p>}
          {areas.slice(0, 8).map(([a, [c, n]]) => (
            <div key={a} style={{ margin: '.45rem 0' }}>
              <div className="row between small"><span>{a}</span><span className="muted">{Math.round((c / n) * 100)}% · {n} Qs</span></div>
              <div className="bar"><i style={{ width: `${(c / n) * 100}%` }} /></div>
            </div>
          ))}
          {areas.length > 0 && <a className="btn sm" style={{ marginTop: '.6rem' }} href="#/test">Practice a weak area</a>}
        </div>
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>Role-play log</h2>
        {!s.roleplays.length && <p className="muted">Scored role-plays show up here.</p>}
        <table><tbody>{[...s.roleplays].reverse().slice(0, 15).map((r, i) => <tr key={i}><td className="small">{r.date}</td><td className="small">{r.event}</td><td className="small">{r.area}</td><td className="small"><b>{r.score}</b>/100</td><td className="small muted">{r.notes?.slice(0, 80)}</td></tr>)}</tbody></table>
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>Backup</h2>
        <div className="row">
          <button className="btn" onClick={exportData}>Export progress</button>
          <button className="btn" onClick={() => file.current.click()}>Import progress</button>
          <input ref={file} type="file" accept="application/json" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && importData(e.target.files[0]).catch(() => alert('That file could not be read.'))} />
          <button className="btn ghost" onClick={() => { if (confirm('Erase all progress on this device?')) resetData(); }}>Reset</button>
        </div>
      </div>
    </div>
  );
}
