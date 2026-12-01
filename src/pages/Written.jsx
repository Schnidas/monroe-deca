import { useState } from 'react';
import { Play, CalendarDays } from 'lucide-react';
import { WRITTEN, PENALTY } from '../data/written.js';
import { byCode, OFFICIAL } from '../data/events.js';
import { useStore, setState } from '../lib/store.js';
import { I, PageHeader, Card, Ext, Meter } from '../components/ui.jsx';

const groupFor = (code) => Object.entries(WRITTEN).find(([, g]) => g.events.includes(code))?.[0];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
const SELLING = ['PSE', 'HTPS', 'FCE'];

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
  const totalItems = (g.sections ? g.sections.reduce((a, x) => a + x[3].length, 0) : 0) + (outline ? outline.length : 0) + (SELLING.includes(code) ? 0 : pen.length);
  const checks = Object.values(w.checked).filter(Boolean).length;
  const Check = ({ k, children }) => (
    <label className="row nowrap" style={{ alignItems: 'flex-start', gap: 10, padding: '6px 0', cursor: 'pointer' }}>
      <input type="checkbox" checked={!!w.checked[k]} onChange={() => toggle(k)} style={{ marginTop: 2 }} /><span className="sm" style={{ color: w.checked[k] ? 'var(--text-3)' : 'var(--text)' }}>{children}</span>
    </label>
  );

  return (
    <div className="stack-6">
      <PageHeader eyebrow="Practice" title="Written event coach"
        sub="Required outlines, point values, section notes, a working checklist and a penalty-point check. Notes and checks save automatically. You write the entry; this keeps it on track."
        actions={<select className="select" style={{ width: 320 }} value={code} onChange={(ev) => setCode(ev.target.value)}>{allEvents.map((c) => <option key={c} value={c}>{c} · {byCode(c).name}</option>)}</select>} />

      <div className="grid-12">
        <div className="span-8">
          <Card title={e.name} meta={`${e.code} · ${gName}`} className="fill">
            <div className="stack-3">
              <p>{g.format}</p>
              {g.topic && <p className="t2">{g.topic}</p>}
              <div className="row"><Ext href={e.url}>Official guidelines</Ext><Ext href={OFFICIAL.penalty}>Penalty checklist</Ext></div>
            </div>
          </Card>
        </div>
        <div className="span-4">
          <Card title="Progress" className="fill">
            <div className="kpi" style={{ padding: 0 }}>
              <div className="val"><b>{checks}</b><span>of {totalItems} items checked</span></div>
              <Meter value={totalItems ? (checks / totalItems) * 100 : 0} accent />
            </div>
          </Card>
        </div>
      </div>

      {g.sections && (
        <section className="stack-3">
          <span className="label">Written entry sections</span>
          {g.sections.map(([title, pts, coach, items], i) => (
            <Card key={title} title={title} actions={<span className="chip">{pts} pts</span>}>
              <div className="grid-12" style={{ gap: 20 }}>
                <div className="span-6 stack-2">
                  <p className="sm t2">{coach}</p>
                  <div>{items.map((it, k) => <Check key={k} k={`${i}-${k}`}>{it}</Check>)}</div>
                </div>
                <div className="span-6"><textarea className="textarea" style={{ height: '100%', minHeight: 120 }} placeholder="Notes, data points or draft bullets for this section" value={w.notes[title] || ''} onChange={(ev) => note(title, ev.target.value)} /></div>
              </div>
            </Card>
          ))}
        </section>
      )}

      {outline && (
        <Card title="Required outline" meta="follow this order" body={false}>
          <p className="sm t2" style={{ padding: '14px 20px 0' }}>Extra subsections are fine. Skipping a required section costs points.</p>
          <div className="list" style={{ marginTop: 10 }}>
            {outline.map((sec, i) => (
              <div key={sec} className="lrow" style={{ alignItems: 'flex-start' }}>
                <input type="checkbox" checked={!!w.checked[`o-${i}`]} onChange={() => toggle(`o-${i}`)} style={{ marginTop: 3 }} aria-label={`Mark ${sec} done`} />
                <span className="mono xs t3" style={{ width: 34, paddingTop: 2 }}>{ROMAN[i]}</span>
                <div className="grow stack-2">
                  <div className="sm" style={{ fontWeight: 500 }}>{sec}</div>
                  <textarea className="textarea" style={{ minHeight: 56 }} placeholder="Notes for this section" value={w.notes[sec] || ''} onChange={(ev) => note(sec, ev.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {g.tips && (
        <Card title="Coaching tips">
          <ol className="pi-list">{g.tips.map((t) => <li key={t}>{t}</li>)}</ol>
        </Card>
      )}

      {!SELLING.includes(code) && (
        <Card title="Compliance check" meta="before you submit" body={false}>
          <table className="table">
            <thead><tr><th style={{ width: 40 }} /><th>Requirement</th><th className="r">Penalty</th></tr></thead>
            <tbody>
              {pen.map(([txt, p], i) => (
                <tr key={i}>
                  <td><input type="checkbox" checked={!!w.checked[`pen-${i}`]} onChange={() => toggle(`pen-${i}`)} aria-label="Done" /></td>
                  <td style={{ color: w.checked[`pen-${i}`] ? 'var(--text-3)' : undefined }}>{txt}</td>
                  <td className="r mono t2">{p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Card title="Presentation practice">
        <div className="row between">
          <p className="sm t2 grow" style={{ minWidth: 260 }}>Judges score presentation technique. Rehearse the full 15 minutes with a partner asking questions at least three times before competition.</p>
          {SELLING.includes(code)
            ? <a className="btn btn-primary" href={`#/roleplays/sell-${code}`}><I as={Play} size={14} />Practice with timer</a>
            : <a className="btn" href="#/plan"><I as={CalendarDays} size={14} />Schedule practice runs</a>}
        </div>
      </Card>
    </div>
  );
}
