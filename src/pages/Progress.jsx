import { useRef } from 'react';
import { Flame, CalendarCheck, Layers, RotateCcw, Download, Upload, Trash2 } from 'lucide-react';
import { EXAMS } from '../data/events.js';
import { useStore, streak, exportData, importData, resetData } from '../lib/store.js';
import { I, PageHeader, Card, Meter } from '../components/ui.jsx';

export default function Progress() {
  const s = useStore();
  const file = useRef();
  const areaTotals = {};
  s.tests.forEach((t) => Object.entries(t.areas || {}).forEach(([a, [c, n]]) => { areaTotals[a] = areaTotals[a] || [0, 0]; areaTotals[a][0] += c; areaTotals[a][1] += n; }));
  const areas = Object.entries(areaTotals).filter(([, [, n]]) => n >= 2).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const mastered = Object.values(s.cards).filter((c) => c.box >= 3).length;
  const last = s.tests.slice(-24);
  const str = streak(s.activity);
  const Kpi = ({ label, icon, value, unit }) => <div className="kpi"><div className="top"><span>{label}</span><I as={icon} size={15} /></div><div className="val"><b>{value}</b><span>{unit}</span></div></div>;

  return (
    <div className="stack-6">
      <PageHeader eyebrow="Overview" title="My progress" sub="Saved in this browser only. Export a backup to move it to another device."
        actions={<>
          <button className="btn" onClick={exportData}><I as={Download} size={14} />Export</button>
          <button className="btn" onClick={() => file.current.click()}><I as={Upload} size={14} />Import</button>
          <input ref={file} type="file" accept="application/json" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && importData(e.target.files[0]).catch(() => window.alert('That file could not be read.'))} />
        </>} />
      <div className="kpis">
        <Kpi label="Day streak" icon={Flame} value={str} unit={str === 1 ? 'day' : 'days'} />
        <Kpi label="Days studied" icon={CalendarCheck} value={Object.keys(s.activity).length} unit="total" />
        <Kpi label="Cards mastered" icon={Layers} value={mastered} unit="flashcards" />
        <Kpi label="To re-test" icon={RotateCcw} value={Object.keys(s.missed).length} unit="questions" />
      </div>
      <div className="grid-12">
        <div className="span-7">
          <Card title="Test scores" meta={last.length ? `last ${last.length}` : null} className="fill">
            {!last.length ? <p className="sm t3">Take a practice test to start tracking.</p> : (
              <>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 160, borderBottom: '1px solid var(--line-soft)', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: '70%', borderTop: '1px dashed var(--line)' }} />
                  {last.map((t, i) => { const p = Math.round((t.correct / t.total) * 100); return <div key={i} title={`${t.date} · ${EXAMS[t.exam]?.short} · ${p}%`} style={{ flex: 1, maxWidth: 28, height: `${Math.max(3, p)}%`, background: p >= 70 ? 'var(--text-2)' : 'var(--accent)', borderRadius: '3px 3px 0 0' }} />; })}
                </div>
                <div className="row between xs t3" style={{ marginTop: 8 }}><span>Oldest</span><span className="mono">dashed line = 70%</span><span>Newest</span></div>
              </>
            )}
          </Card>
        </div>
        <div className="span-5">
          <Card title="Weakest areas" className="fill" foot={areas.length > 0 && <a className="btn btn-sm" href="#/test">Practice a weak area</a>}>
            {!areas.length ? <p className="sm t3">Not enough data yet.</p> : (
              <div className="stack-3">
                {areas.slice(0, 7).map(([a, [c, n]]) => (
                  <div key={a}>
                    <div className="row between sm" style={{ marginBottom: 6 }}><span>{a}</span><span className="mono xs t3">{Math.round((c / n) * 100)}% · {n}q</span></div>
                    <Meter value={(c / n) * 100} accent={c / n < 0.5} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
      <Card title="Role-play log" meta={s.roleplays.length ? `${s.roleplays.length}` : null} body={false}>
        {!s.roleplays.length ? <div className="card-body sm t3">Scored role-plays show up here.</div> : (
          <table className="table">
            <thead><tr><th>Date</th><th>Event</th><th className="hide-m">Area</th><th className="r">Score</th></tr></thead>
            <tbody>{[...s.roleplays].reverse().slice(0, 15).map((r, i) => <tr key={i}><td className="mono xs t2">{r.date}</td><td><span className="chip">{r.event}</span></td><td className="hide-m">{r.area}</td><td className="r mono">{r.score}<span className="t3">/100</span></td></tr>)}</tbody>
          </table>
        )}
      </Card>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm('Erase all progress on this device? This cannot be undone.')) resetData(); }}><I as={Trash2} size={14} />Reset all progress</button>
      </div>
    </div>
  );
}
