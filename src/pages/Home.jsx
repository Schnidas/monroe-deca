import { useMemo, useState } from 'react';
import { Flame, ClipboardCheck, TrendingUp, Users, X, Layers, MessagesSquare, Shuffle, FileText, ListChecks, ArrowRight, ChevronRight, Check } from 'lucide-react';
import { CHAPTER } from '../config.js';
import { EXAMS, byCode } from '../data/events.js';
import { useStore, setState, streak, daysUntil, today, logActivity } from '../lib/store.js';
import { counts } from '../lib/bank.js';
import { I, PageHeader, Card, EventPicker, CodeChip } from '../components/ui.jsx';
import { generate } from './Plan.jsx';

const fmt = (iso, o = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(iso + 'T12:00').toLocaleDateString('en-US', o);

export function Countdown({ d, sub }) {
  const left = Math.max(0, daysUntil(d.date));
  const total = Math.max(1, daysUntil(d.date) - daysUntil(CHAPTER.seasonStart));
  const elapsed = Math.min(100, Math.max(0, ((total - left) / total) * 100));
  return (
    <div className="countdown" title={`${Math.round(elapsed)}% of the season to ${d.label} has passed`}>
      <div className="top"><span>{d.label}</span><span>{fmt(d.date)}</span></div>
      <div className="read"><b>{left}</b><span>{left === 1 ? 'day left' : 'days left'}</span></div>
      <div className="track"><i style={{ width: `${elapsed}%` }} /></div>
      <div className="foot">{d.id === 'area' ? 'Confirm date with advisor' : d.place}</div>
      {sub && (
        <div className="sub-date">
          <span className="label mono">{sub.label}</span>
          <span className="mono">{fmt(sub.date)}</span>
          <b className="mono">{Math.max(0, daysUntil(sub.date))}d</b>
        </div>
      )}
    </div>
  );
}

export default function Home({ params }) {
  const s = useStore();
  const showSetup = params.setup === '1' || (!s.profile.name && !s.profile.skipped);
  const main = CHAPTER.dates.filter((d) => !d.secondary);
  const next = main.find((d) => daysUntil(d.date) >= 0) || main[main.length - 1];
  const sub = CHAPTER.dates.find((d) => d.secondary && daysUntil(d.date) >= 0);
  const str = streak(s.activity);
  const recent = s.tests.slice(-10);
  const avg = recent.length ? Math.round(recent.reduce((a, t) => a + (t.correct / t.total) * 100, 0) / recent.length) : null;
  const my = s.profile.events.map(byCode).filter(Boolean);
  const first = s.profile.name.split(' ')[0];
  const c = counts();

  return (
    <div className="stack-6">
      <PageHeader
        dot eyebrow="2026–27 Bearcat season"
        title={first ? `Welcome back, ${first}` : `Welcome to ${CHAPTER.name}`}
        sub={CHAPTER.tagline}
        actions={<Countdown d={next} sub={sub} />}
      />

      <div className="kpis">
        <Kpi label="Day streak" icon={Flame} value={str} unit={str === 1 ? 'day' : 'days'} />
        <Kpi label="Practice tests" icon={ClipboardCheck} value={s.tests.length} unit="completed" />
        <Kpi label="Avg score (last 10)" icon={TrendingUp} value={avg == null ? '–' : `${avg}%`} unit={avg == null ? 'no scores yet' : `${recent.length} tests`} />
        <Kpi label="Role-plays" icon={Users} value={s.roleplays.length} unit="practiced" />
      </div>

      {showSetup && <ProfileSetup />}

      <div className="grid-12">
        <div className="span-5"><TodayCard /></div>
        <div className="span-7">
          <Card className="fill" title="Quick practice" actions={<span className="xs t3 row nowrap hide-m" style={{ gap: 6 }}>Search anything<span className="kbd">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</span></span>}>
            <div className="grid cols-2 gap-3">
              <Tile href={`#/test${my[0]?.exam ? `?exam=${my[0].exam}` : ''}`} icon={ClipboardCheck} title="Practice Test" desc="Timed or instant-feedback exams" />
              <Tile href="#/flashcards" icon={Layers} title="Flashcards" desc="Terms and question decks" />
              <Tile href={`#/roleplays${my.find((e) => e.isRoleplay) ? `?event=${my.find((e) => e.isRoleplay).code}` : ''}`} icon={MessagesSquare} title="Role-play" desc="Scenarios, timers, judge rubric" />
              <Tile href={`#/roleplays/drill${my.find((e) => e.isRoleplay) ? `?event=${my.find((e) => e.isRoleplay).code}` : ''}`} icon={Shuffle} title="Random Drill" desc="New role-play from real PIs" />
              <Tile href={`#/written${my.find((e) => e.isWritten) ? `?event=${my.find((e) => e.isWritten).code}` : ''}`} icon={FileText} title="Written Coach" desc="Outlines, checklists, penalty check" />
              <Tile href="#/pis" icon={ListChecks} title="PI Lists" desc={`Browse ${c.pis.toLocaleString()} official indicators`} />
            </div>
          </Card>
        </div>
      </div>

      {my.length > 0 && (
        <Card title="My events" meta={`${my.length}`} body={false} actions={<a className="btn btn-sm btn-ghost" href="#/?setup=1">Edit</a>}>
          <div className="list">
            {my.map((e) => (
              <div key={e.code} className="lrow">
                <span className="chip" style={{ width: 58, justifyContent: 'center' }}>{e.code}</span>
                <div className="grow">
                  <div style={{ fontWeight: 500 }}>{e.name}</div>
                  <div className="xs t3">{e.cat}{e.exam ? ` · ${EXAMS[e.exam].short} exam` : ''}</div>
                </div>
                <div className="row nowrap hide-m">
                  <a className="btn btn-sm btn-ghost" href={`#/events/${e.code}`}>Guide</a>
                  {e.exam && <a className="btn btn-sm btn-ghost" href={`#/test?exam=${e.exam}`}>Test</a>}
                  {e.isRoleplay && <a className="btn btn-sm btn-ghost" href={`#/roleplays?event=${e.code}`}>Role-plays</a>}
                  {e.isWritten && <a className="btn btn-sm btn-ghost" href={`#/written?event=${e.code}`}>Written</a>}
                </div>
                <a className="btn btn-sm btn-icon btn-ghost" href={`#/events/${e.code}`} aria-label={`Open ${e.name}`}><I as={ChevronRight} /></a>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function Kpi({ label, icon, value, unit }) {
  return (
    <div className="kpi">
      <div className="top"><span>{label}</span><I as={icon} size={15} /></div>
      <div className="val"><b>{value}</b><span>{unit}</span></div>
    </div>
  );
}

function Tile({ href, icon, title, desc }) {
  return (
    <a className="tile" href={href}>
      <span className="ibox"><I as={icon} /></span>
      <span className="grow"><b>{title}</b><small>{desc}</small></span>
      <I as={ArrowRight} className="go" size={15} />
    </a>
  );
}

function TodayCard() {
  const s = useStore();
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const ev = byCode(s.profile.events[0]) || byCode('PMK');
  const target = (CHAPTER.dates.find((d) => daysUntil(d.date) > 2) || CHAPTER.dates[0]).date;
  const preview = useMemo(() => generate(ev.code, target, 4, 45).sessions.slice(0, 3), [ev.code, target]);

  if (!s.plan) {
    return (
      <Card className="fill" title="Today" meta={date}>
        <div className="preview">
          <div className="ghost">
            {preview.map((x, i) => (
              <div key={i} className="prow"><span className="box" /><span className={`type-dot t-${x.type}`} /><span className="grow">{x.title}</span><span className="m">{x.minutes}m</span></div>
            ))}
          </div>
          <div className="stack-3" style={{ marginTop: 16 }}>
            <p className="sm t2">This is what a plan for {ev.code} would start with. Build a schedule that works backward from your competition date so you peak on time.</p>
            <a className="btn btn-primary" href="#/plan">Build my plan<I as={ArrowRight} size={15} /></a>
          </div>
        </div>
      </Card>
    );
  }
  const todays = s.plan.sessions.map((x, i) => [x, i]).filter(([x]) => x.date === today());
  const upcoming = s.plan.sessions.map((x, i) => [x, i]).filter(([x]) => x.date > today()).slice(0, 3 - Math.min(3, todays.length));
  const toggle = (idx) => {
    const was = s.plan.sessions[idx].done;
    setState((st) => ({ ...st, plan: { ...st.plan, sessions: st.plan.sessions.map((x, i) => (i === idx ? { ...x, done: !x.done } : x)) } }));
    if (!was) logActivity(1);
  };
  return (
    <Card className="fill" title="Today" meta={date} actions={<a className="btn btn-sm btn-ghost" href="#/plan">Open plan</a>}>
      {todays.length === 0 && <p className="sm t2" style={{ marginBottom: 8 }}>Nothing scheduled today. Next up:</p>}
      {[...todays, ...upcoming].map(([x, idx]) => (
        <div key={idx} className="prow">
          <button className={`checkbtn ${x.done ? 'done' : ''}`} aria-label={x.done ? 'Mark not done' : 'Mark done'} onClick={() => toggle(idx)}>{x.done && <Check size={11} strokeWidth={2.5} color="#09090b" />}</button>
          <span className={`type-dot t-${x.type}`} />
          <span className="grow" style={{ textDecoration: x.done ? 'line-through' : 'none', color: x.done ? 'var(--text-3)' : undefined }}>{x.title}</span>
          <span className="m">{x.date === today() ? `${x.minutes}m` : fmt(x.date, { month: 'short', day: 'numeric' })}</span>
        </div>
      ))}
      {todays.length === 0 && upcoming.length === 0 && <p className="sm t3">Your plan has ended. Build one for your next competition.</p>}
    </Card>
  );
}

function ProfileSetup() {
  const s = useStore();
  const [name, setName] = useState(s.profile.name);
  const [events, setEvents] = useState(s.profile.events);
  const close = () => { window.location.hash = '#/'; };
  const save = () => { setState((st) => ({ ...st, profile: { ...st.profile, name: name.trim(), events, skipped: true } })); close(); };
  const skip = () => { setState((st) => ({ ...st, profile: { ...st.profile, skipped: true } })); close(); };
  return (
    <section className="card card-pad">
      <div className="row between nowrap" style={{ alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h2>Set up your profile</h2>
          <p className="sm t2" style={{ marginTop: 4 }}>Pick your events so tests, role-plays and your study plan default to them.</p>
        </div>
        <button className="btn btn-sm btn-ghost" onClick={skip} aria-label="Skip setup"><I as={X} size={14} />Skip</button>
      </div>
      <div className="grid-12" style={{ gap: 16, alignItems: 'end' }}>
        <label className="field span-4"><span className="label">Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last name" /></label>
        <div className="field span-5"><span className="label">Events</span><EventPicker value={events} onChange={setEvents} /></div>
        <div className="span-3"><button className="btn btn-primary" style={{ width: '100%', height: 34 }} onClick={save}>Save profile</button></div>
      </div>
      {events.length > 0 && <div className="row" style={{ marginTop: 12 }}>{events.map((c) => <CodeChip key={c} code={c} onRemove={() => setEvents(events.filter((x) => x !== c))} />)}</div>}
    </section>
  );
}
