import { useState } from 'react';
import { WRITTEN, PENALTY } from '../data/written.js';
import { byCode, OFFICIAL } from '../data/events.js';
import { useStore, setState } from '../lib/store.js';

const groupFor = (code) => Object.entries(WRITTEN).find(([, g]) => g.events.includes(code))?.[0];

export default function Written({ params }) {
  const s = useStore();
  const firstMine = s.profile.events.find((c) => groupFor(c));
  const [code, setCode] = useState(params.event && groupFor(params.event) ? params.event : firstMine || 'BOR');
  const gName = groupFor(code);
  const g = WRITTEN[gName];
  const e = byCode(code);
  const w = s.written[code] || { checked: {}, notes: {} };
  const upd = (fn) => setState((st) => ({ ...st, written: { ...st.written, [code]: fn(st.written[code] || { checked: {}, notes: {} }) } }));
  const toggle = (k) => upd((x) => ({ ...x, checked: { ...x.checked, [k]: !x.checked[k] } }));
  const note = (k, v) => upd((x) => ({ ...x, notes: { ...x.notes, [k]: v } }));
  const outline = g.outlines ? (g.outlines[code] || g.outlines.IMC) : null;
  const isDeck = ['EIP', 'ESB', 'IMCE', 'IMCP', 'IMCS', 'SMG'].includes(code);
  const pen = isDeck ? PENALTY.deck : PENALTY.written;
  const allEvents = Object.values(WRITTEN).flatMap((x) => x.events);
  const checks = Object.values(w.checked).filter(Boolean).length;

  return (
    <div>
      <h1>Written & prepared event coach</h1>
      <p className="muted">Section-by-section coaching notes, point values, a working checklist and a penalty-point compliance check. Your notes and checks save automatically. You write it; this keeps you on track.</p>
      <div className="row" style={{ margin: '1rem 0' }}>
        <select style={{ maxWidth: 420 }} value={code} onChange={(ev) => setCode(ev.target.value)}>
          {allEvents.map((c) => <option key={c} value={c}>{c} · {byCode(c).name}</option>)}
        </select>
        <a className="btn" href={e.url} target="_blank" rel="noreferrer">Official guidelines ↗</a>
        <a className="btn" href={OFFICIAL.penalty} target="_blank" rel="noreferrer">Penalty checklist ↗</a>
      </div>

      <div className="hero">
        <div className="row"><span className="pill o">{e.code}</span><span className="pill">{gName}</span><span className="pill">{checks} items checked</span></div>
        <h2 style={{ marginTop: '.6rem' }}>{e.name}</h2>
        <p>{g.format}</p>
        {g.topic && <p className="muted">{g.topic}</p>}
      </div>

      {g.sections && g.sections.map(([title, pts, coach, items], i) => (
        <div key={title} className="card">
          <div className="row between"><h3>{title}</h3><span className="pill o">{pts} pts</span></div>
          <p className="small">{coach}</p>
          {items.map((it, k) => (
            <label key={k} className="check"><input type="checkbox" checked={!!w.checked[`${i}-${k}`]} onChange={() => toggle(`${i}-${k}`)} /><span className="small" style={{ color: 'var(--text)' }}>{it}</span></label>
          ))}
          <textarea placeholder="Your notes, data points or draft bullets for this section…" value={w.notes[title] || ''} onChange={(ev) => note(title, ev.target.value)} style={{ marginTop: '.4rem' }} />
        </div>
      ))}

      {outline && (
        <div className="card">
          <h2>Required outline</h2>
          <p className="small muted">Follow this order exactly. Extra subsections are fine, skipped sections cost points.</p>
          {outline.map((sec, i) => (
            <div key={sec} style={{ borderBottom: '1px solid var(--line)', padding: '.5rem 0' }}>
              <label className="check"><input type="checkbox" checked={!!w.checked[`o-${i}`]} onChange={() => toggle(`o-${i}`)} /><b className="small" style={{ color: 'var(--text)' }}>{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'][i]}. {sec}</b></label>
              <textarea placeholder="Notes for this section…" value={w.notes[sec] || ''} onChange={(ev) => note(sec, ev.target.value)} style={{ minHeight: 60 }} />
            </div>
          ))}
        </div>
      )}

      {g.tips && (
        <div className="card">
          <h2>Coaching tips</h2>
          <ul>{g.tips.map((t) => <li key={t} style={{ marginBottom: '.35rem' }}>{t}</li>)}</ul>
        </div>
      )}

      {code !== 'PSE' && code !== 'HTPS' && code !== 'FCE' && (
        <div className="card">
          <h2>Compliance check before you submit</h2>
          <p className="small muted">Each miss costs penalty points. Check every box before submission.</p>
          <table><thead><tr><th></th><th>Requirement</th><th>Penalty</th></tr></thead><tbody>
            {pen.map(([txt, p], i) => (
              <tr key={i}><td><input type="checkbox" style={{ width: 'auto' }} checked={!!w.checked[`pen-${i}`]} onChange={() => toggle(`pen-${i}`)} /></td><td className="small">{txt}</td><td className="small">{p}</td></tr>
            ))}
          </tbody></table>
        </div>
      )}

      <div className="card">
        <h2>Presentation practice</h2>
        <p className="small">Run your presentation with a timer and a partner asking questions. Judges score presentation technique, so rehearse the full 15 minutes at least three times before competition.</p>
        <a className="btn primary" href={['PSE', 'HTPS', 'FCE'].includes(code) ? `#/roleplays/sell-${code}` : '#/plan'}>{['PSE', 'HTPS', 'FCE'].includes(code) ? 'Practice with timer + score sheet' : 'Schedule practice runs in my plan'}</a>
      </div>
    </div>
  );
}
