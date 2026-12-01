import { useState } from 'react';
import { ChevronLeft, ChevronRight, Printer, Pencil, Check } from 'lucide-react';
import { CHAPTER } from '../config.js';
import { EVENTS, byCode, EXAMS } from '../data/events.js';
import { useStore, setState, today, daysUntil, logActivity } from '../lib/store.js';
import { I, PageHeader, Card, Meter } from '../components/ui.jsx';

const iso = (d) => d.toLocaleDateString('en-CA');
const LINK = { Testing: (e) => `#/test${e.exam ? `?exam=${e.exam}` : ''}`, Flashcards: () => '#/flashcards', Roleplays: (e) => (e.isRoleplay ? `#/roleplays?event=${e.code}` : ['PSE', 'HTPS', 'FCE'].includes(e.code) ? `#/roleplays/sell-${e.code}` : '#/roleplays'), Written: (e) => `#/written?event=${e.code}`, Review: (e) => `#/test?exam=${e.exam || 'core'}` };
const TYPE_LABEL = { Testing: 'Test', Flashcards: 'Cards', Roleplays: 'Role-play', Written: 'Written', Review: 'Review' };

export function generate(event, target, perWeek, minutes) {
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
  const ex = e.exam ? EXAMS[e.exam].short : 'Core';
  const titles = {
    Testing: (n) => (n % 3 === 2 ? `Timed ${ex} exam, 50 questions` : `${ex} practice set, 25 questions`),
    Flashcards: () => 'Flashcards: due cards plus one new deck',
    Roleplays: (n) => (e.isRoleplay ? (n % 2 ? `Timed ${e.code} role-play with a partner judging` : `${e.code} random drill, focus on weak PIs`) : 'Full presentation run with timer and Q&A'),
    Written: (n) => ['Research and data collection', 'Draft one full section', 'Revise a section and add charts', 'Peer review and compliance check'][n % 4],
    Review: () => 'Light review: missed questions and flashcards',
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
  const [ev, setEv] = useState(s.plan?.event || s.profile.events[0] || 'PMK');
  const future = CHAPTER.dates.filter((d) => daysUntil(d.date) > 1);
  const [target, setTarget] = useState(s.plan?.target || (future[0] || CHAPTER.dates[0]).date);
  const [per, setPer] = useState(s.plan?.perWeek || 4);
  const [mins, setMins] = useState(s.plan?.minutes || 45);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });

  if (edit || !s.plan) {
    return (
      <div className="stack-6">
        <PageHeader eyebrow="Overview" title="Study plan" sub="A schedule built backward from competition day, mixing tests, flashcards, role-plays and written work for your event." />
        <div className="grid-12">
          <div className="span-7">
            <Card title={s.plan ? 'Rebuild plan' : 'Build your plan'} className="fill">
              <div className="stack-4">
                <label className="field"><span className="label">Event</span><select className="select" value={ev} onChange={(e) => setEv(e.target.value)}>{EVENTS.map((e) => <option key={e.code} value={e.code}>{e.code} · {e.name}</option>)}</select></label>
                <label className="field"><span className="label">Competition</span><select className="select" value={target} onChange={(e) => setTarget(e.target.value)}>{future.map((d) => <option key={d.id} value={d.date}>{d.label} · {d.date}</option>)}</select></label>
                <div className="grid cols-2 gap-4">
                  <label className="field"><span className="label">Sessions per week</span><select className="select" value={per} onChange={(e) => setPer(+e.target.value)}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                  <label className="field"><span className="label">Minutes per session</span><select className="select" value={mins} onChange={(e) => setMins(+e.target.value)}>{[20, 30, 45, 60, 90].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                </div>
                <div className="row">
                  <button className="btn btn-primary" onClick={() => { setState({ plan: generate(ev, target, per, mins) }); setEdit(false); }}>{s.plan ? 'Rebuild plan' : 'Build my plan'}</button>
                  {s.plan && <button className="btn btn-ghost" onClick={() => setEdit(false)}>Cancel</button>}
                </div>
              </div>
            </Card>
          </div>
          <div className="span-5">
            <Card title="How it works" className="fill">
              <ul className="sm t2">
                <li>Sessions are spread across the week and stop the day before competition.</li>
                <li>The last two days are light review so you show up rested.</li>
                <li>Role-play events rotate tests, flashcards and timed role-plays. Written events focus on drafting and presentation runs.</li>
                <li>Rebuilding replaces your current plan.</li>
              </ul>
            </Card>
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
  while (cells.length % 7) cells.push(null);
  const upcoming = p.sessions.map((x, i) => [x, i]).filter(([x]) => x.date >= today()).slice(0, 6);

  return (
    <div className="stack-6">
      <PageHeader eyebrow={`${e.code} · ${e.name}`} title="Study plan"
        sub={`${p.sessions.length} sessions, about ${hours} hours, through ${new Date(p.target + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.`}
        actions={<><button className="btn" onClick={() => setEdit(true)}><I as={Pencil} size={14} />Edit plan</button><button className="btn btn-ghost" onClick={() => window.print()}><I as={Printer} size={14} />Print</button></>} />

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        <div className="kpi"><div className="top"><span>Completed</span></div><div className="val"><b>{done}</b><span>of {p.sessions.length}</span></div><Meter value={(done / p.sessions.length) * 100} accent /></div>
        <div className="kpi"><div className="top"><span>Days to go</span></div><div className="val"><b>{Math.max(0, daysUntil(p.target))}</b><span>days</span></div></div>
        <div className="kpi hide-m"><div className="top"><span>Session length</span></div><div className="val"><b>{p.minutes}</b><span>min, {p.perWeek}x per week</span></div></div>
      </div>

      <div className="grid-12">
        <div className="span-8">
          <Card body={false} className="fill" title={month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            actions={<><button className="btn btn-sm btn-icon" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><I as={ChevronLeft} /></button><button className="btn btn-sm btn-icon" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><I as={ChevronRight} /></button></>}>
            <div className="cal">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="h">{d}</div>)}
              {cells.map((d, i) => {
                if (!d) return <div key={i} className="d out" />;
                const ds = iso(d);
                const items = p.sessions.map((x, idx) => [x, idx]).filter(([x]) => x.date === ds);
                return (
                  <div key={i} className={`d ${ds === today() ? 'today' : ''} ${ds === p.target ? 'target' : ''}`}>
                    <span className="n">{d.getDate()}</span>
                    {ds === p.target && <div className="xs" style={{ color: 'var(--accent)', marginTop: 4, fontWeight: 500 }}>Competition</div>}
                    {items.map(([x, idx]) => <button key={idx} className={`sess ${x.done ? 'done' : ''}`} title={x.title} onClick={() => toggle(idx)}><span className={`type-dot t-${x.type}`} /><span className="txt">{TYPE_LABEL[x.type]}</span></button>)}
                  </div>
                );
              })}
            </div>
            <div className="card-foot row xs t3" style={{ gap: 14 }}>
              {Object.entries(TYPE_LABEL).map(([k, l]) => <span key={k} className="row nowrap" style={{ gap: 6 }}><span className={`type-dot t-${k}`} />{l}</span>)}
              <span style={{ marginLeft: 'auto' }}>Click a session to mark it done</span>
            </div>
          </Card>
        </div>
        <div className="span-4">
          <Card title="Up next" body={false} className="fill">
            <div className="list">
              {upcoming.map(([x, idx]) => (
                <div key={idx} className="lrow" style={{ alignItems: 'flex-start' }}>
                  <button className={`checkbtn ${x.done ? 'done' : ''}`} style={{ marginTop: 3 }} aria-label="Toggle done" onClick={() => toggle(idx)}>{x.done && <Check size={11} strokeWidth={2.5} color="#09090b" />}</button>
                  <div className="grow">
                    <div className="sm" style={{ fontWeight: 500, textDecoration: x.done ? 'line-through' : 'none' }}>{x.title}</div>
                    <div className="xs t3 mono" style={{ marginTop: 2 }}>{new Date(x.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · {x.minutes}m</div>
                  </div>
                  <a className="btn btn-sm btn-ghost" href={LINK[x.type](e)}>Open</a>
                </div>
              ))}
              {!upcoming.length && <div className="lrow sm t3">All sessions are in the past. Rebuild for your next competition.</div>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
