import { useState } from 'react';
import { CHAPTER } from '../config.js';
import { EVENTS, byCode, EXAMS } from '../data/events.js';
import { useStore, setState, today, daysUntil, logActivity } from '../lib/store.js';

const iso = (d) => d.toLocaleDateString('en-CA');
const LINK = { Testing: (e) => `#/test${e.exam ? `?exam=${e.exam}` : ''}`, Flashcards: () => '#/flashcards', Roleplays: (e) => (e.isRoleplay ? `#/roleplays?event=${e.code}` : ['PSE', 'HTPS', 'FCE'].includes(e.code) ? `#/roleplays/sell-${e.code}` : '#/roleplays'), Written: (e) => `#/written?event=${e.code}`, Review: (e) => `#/test?exam=${e.exam || 'core'}` };

function generate(event, target, perWeek, minutes) {
  const e = byCode(event);
  const end = new Date(target + 'T12:00'); end.setDate(end.getDate() - 1);
  const start = new Date(); start.setHours(12, 0, 0, 0);
  const days = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) days.push(new Date(d));
  const weekdayPref = perWeek >= 6 ? [0, 1, 2, 3, 4, 5, 6] : perWeek === 5 ? [1, 2, 3, 4, 6] : perWeek === 4 ? [1, 2, 4, 6] : perWeek === 3 ? [1, 3, 6] : [2, 6];
  let rot;
  if (e.isRoleplay) rot = ['Testing', 'Roleplays', 'Flashcards', 'Roleplays', 'Testing', 'Flashcards'];
  else if (e.isWritten) rot = e.exam ? ['Written', 'Testing', 'Written', 'Roleplays', 'Flashcards'] : ['Written', 'Written', 'Roleplays', 'Written'];
  else rot = ['Testing', 'Flashcards'];
  const titles = {
    Testing: (n) => (n % 3 === 2 ? `Timed ${e.exam ? EXAMS[e.exam].short : ''} exam, 50 questions` : `${e.exam ? EXAMS[e.exam].short : 'Core'} practice set, 25 questions`),
    Flashcards: () => 'Flashcards: due cards + one new deck',
    Roleplays: (n) => (e.isRoleplay ? (n % 2 ? `Timed ${e.code} role-play with a partner judging` : `${e.code} random drill, focus on weak PIs`) : 'Full presentation run with timer and Q&A'),
    Written: (n) => ['Research and data collection', 'Draft one full section', 'Revise a section and add charts', 'Peer review and compliance check'][n % 4],
    Review: () => 'Light review: missed questions + flashcards',
  };
  const counts = {};
  const sessions = [];
  let k = 0;
  days.forEach((d, idx) => {
    const last = idx >= days.length - 2;
    if (!last && !weekdayPref.includes(d.getDay())) return;
    const type = last ? 'Review' : rot[k++ % rot.length];
    counts[type] = (counts[type] || 0) + 1;
    sessions.push({ date: iso(d), type, title: titles[type](counts[type]), minutes: last ? Math.min(30, minutes) : minutes, done: false });
  });
  return { event, target, perWeek, minutes, created: today(), sessions };
}

export default function Plan() {
  const s = useStore();
  const [edit, setEdit] = useState(!s.plan);
  const [ev, setEv] = useState(s.plan?.event || s.profile.events[0] || 'MCS');
  const [target, setTarget] = useState(s.plan?.target || (CHAPTER.dates.find((d) => daysUntil(d.date) > 2) || CHAPTER.dates[0]).date);
  const [per, setPer] = useState(s.plan?.perWeek || 4);
  const [mins, setMins] = useState(s.plan?.minutes || 45);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });

  if (edit || !s.plan) {
    return (
      <div>
        <h1>Study plan</h1>
        <p className="muted">A schedule built backward from competition day so you peak on time instead of cramming. Mixes tests, flashcards, role-plays and written work based on your event.</p>
        <div className="card stack" style={{ maxWidth: 620, marginTop: '1rem' }}>
          <div><label>Event</label><select value={ev} onChange={(e) => setEv(e.target.value)}>{EVENTS.map((e) => <option key={e.code} value={e.code}>{e.code} · {e.name}</option>)}</select></div>
          <div><label>Competition</label><select value={target} onChange={(e) => setTarget(e.target.value)}>{CHAPTER.dates.filter((d) => daysUntil(d.date) > 1).map((d) => <option key={d.id} value={d.date}>{d.label} ({d.date})</option>)}</select></div>
          <div className="row">
            <div style={{ flex: 1 }}><label>Sessions per week</label><select value={per} onChange={(e) => setPer(+e.target.value)}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
            <div style={{ flex: 1 }}><label>Minutes per session</label><select value={mins} onChange={(e) => setMins(+e.target.value)}>{[20, 30, 45, 60, 90].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
          </div>
          <div className="row">
            <button className="btn primary" onClick={() => { setState({ plan: generate(ev, target, per, mins) }); setEdit(false); }}>{s.plan ? 'Rebuild plan' : 'Build my plan'}</button>
            {s.plan && <button className="btn ghost" onClick={() => setEdit(false)}>Cancel</button>}
          </div>
        </div>
      </div>
    );
  }

  const p = s.plan;
  const e = byCode(p.event);
  const done = p.sessions.filter((x) => x.done).length;
  const hours = Math.round(p.sessions.reduce((a, x) => a + x.minutes, 0) / 6) / 10;
  const toggle = (idx) => {
    const was = p.sessions[idx].done;
    setState((st) => ({ ...st, plan: { ...st.plan, sessions: st.plan.sessions.map((x, i) => (i === idx ? { ...x, done: !x.done } : x)) } }));
    if (!was) logActivity(1);
  };
  const first = new Date(month);
  const startPad = first.getDay();
  const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: dim }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1))];
  const upcoming = p.sessions.map((x, i) => [x, i]).filter(([x]) => x.date >= today()).slice(0, 6);

  return (
    <div>
      <div className="row between">
        <div><h1>Study plan</h1><p className="muted">{e.name} · {p.sessions.length} sessions · about {hours} hours · ends {p.target}</p></div>
        <div className="row"><button className="btn" onClick={() => setEdit(true)}>Edit plan</button><button className="btn ghost" onClick={() => window.print()}>Print</button></div>
      </div>
      <div className="card" style={{ marginTop: '.8rem' }}>
        <div className="row between small"><span>{done} of {p.sessions.length} sessions done</span><span className="muted">{Math.max(0, daysUntil(p.target))} days to go</span></div>
        <div className="bar" style={{ marginTop: '.4rem' }}><i style={{ width: `${(done / p.sessions.length) * 100}%` }} /></div>
      </div>

      <div className="grid g2" style={{ marginTop: '1rem', gridTemplateColumns: 'minmax(0,2fr) minmax(260px,1fr)' }}>
        <div className="card">
          <div className="row between" style={{ marginBottom: '.6rem' }}>
            <button className="btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</button>
            <b>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
            <button className="btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</button>
          </div>
          <div className="cal" style={{ marginBottom: 6 }}>{'SMTWTFS'.split('').map((d, i) => <div key={i} className="tiny muted" style={{ textAlign: 'center' }}>{d}</div>)}</div>
          <div className="cal">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const ds = iso(d);
              const items = p.sessions.map((x, idx) => [x, idx]).filter(([x]) => x.date === ds);
              const isTarget = ds === p.target;
              return (
                <div key={i} className={`d ${ds === today() ? 'today' : ''}`} style={isTarget ? { borderColor: 'var(--orange)', background: 'rgba(249,115,22,.15)' } : null}>
                  <div className="n">{d.getDate()}</div>
                  {isTarget && <span className="s tag-Roleplays">Competition</span>}
                  {items.map(([x, idx]) => <span key={idx} className={`s tag-${x.type} ${x.done ? 'done' : ''}`} title={x.title} onClick={() => toggle(idx)}>{x.type}</span>)}
                </div>
              );
            })}
          </div>
          <p className="tiny muted" style={{ marginTop: '.6rem' }}>Tap a session to mark it done.</p>
        </div>
        <div className="card">
          <h2>Up next</h2>
          {upcoming.map(([x, idx]) => (
            <div key={idx} style={{ padding: '.5rem 0', borderBottom: '1px solid var(--line)' }}>
              <div className="row between"><span className={`pill tag-${x.type}`}>{x.type}</span><span className="tiny muted">{new Date(x.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {x.minutes} min</span></div>
              <p className="small" style={{ textDecoration: x.done ? 'line-through' : 'none' }}>{x.title}</p>
              <div className="row"><a className="btn sm" href={LINK[x.type](e)}>Open</a><button className="btn sm ghost" onClick={() => toggle(idx)}>{x.done ? 'Undo' : 'Mark done'}</button></div>
            </div>
          ))}
          {!upcoming.length && <p className="muted">All sessions are in the past. Rebuild for your next competition.</p>}
        </div>
      </div>
    </div>
  );
}
