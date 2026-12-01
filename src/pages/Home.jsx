import { useState } from 'react';
import { CHAPTER } from '../config.js';
import { EVENTS, CLUSTERS, EXAMS, byCode } from '../data/events.js';
import { ROLEPLAYS } from '../data/roleplays.js';
import { useStore, setState, streak, daysUntil, today } from '../lib/store.js';
import { counts } from '../lib/bank.js';

export default function Home() {
  const s = useStore();
  const [editing, setEditing] = useState(!s.profile.name);
  const next = CHAPTER.dates.find((d) => daysUntil(d.date) >= 0) || CHAPTER.dates[CHAPTER.dates.length - 1];
  const str = streak(s.activity);
  const tests = s.tests;
  const avg = tests.length ? Math.round(tests.slice(-10).reduce((a, t) => a + (t.correct / t.total) * 100, 0) / Math.min(10, tests.length)) : null;
  const my = s.profile.events.map(byCode).filter(Boolean);
  const todays = s.plan?.sessions.filter((x) => x.date === today()) || [];
  const c = counts();

  return (
    <div>
      <div className="hero">
        <div className="row between">
          <div>
            <div className="pill o">{CHAPTER.mascot} · 2026-27 season</div>
            <h1 style={{ marginTop: '.7rem' }}>{s.profile.name ? `Welcome back, ${s.profile.name.split(' ')[0]}.` : `Welcome to ${CHAPTER.name}.`}</h1>
            <p className="muted">{CHAPTER.tagline}</p>
          </div>
          <div className="card" style={{ minWidth: 220 }}>
            <div className="muted small">{next.label}</div>
            <div className="count" style={{ fontSize: '2.4rem', fontWeight: 800 }}>{Math.max(0, daysUntil(next.date))}<span className="muted" style={{ fontSize: '1rem' }}> days</span></div>
            <div className="small muted">{new Date(next.date + 'T12:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} · {next.place}</div>
          </div>
        </div>
      </div>

      <div className="grid g4" style={{ marginBottom: '1rem' }}>
        <div className="card stat"><b>{str}🔥</b><span>day streak</span></div>
        <div className="card stat"><b>{tests.length}</b><span>practice tests taken</span></div>
        <div className="card stat"><b>{avg == null ? '–' : avg + '%'}</b><span>avg score (last 10)</span></div>
        <div className="card stat"><b>{s.roleplays.length}</b><span>role-plays practiced</span></div>
      </div>

      {editing ? <ProfileEdit onDone={() => setEditing(false)} /> : (
        <div className="card">
          <div className="row between">
            <h2>My events</h2>
            <button className="btn sm ghost" onClick={() => setEditing(true)}>Edit</button>
          </div>
          {my.length === 0 && <p className="muted">Pick the events you are competing in to personalize your tests and role-plays.</p>}
          <div className="grid g2" style={{ marginTop: '.5rem' }}>
            {my.map((e) => (
              <div key={e.code} className="card" style={{ background: 'var(--panel2)' }}>
                <div className="row between"><b>{e.name}</b><span className="pill"><span className="dot" style={{ background: CLUSTERS[e.cluster].color }} />{e.code}</span></div>
                <p className="small muted">{e.cat}{e.exam ? ` · ${EXAMS[e.exam].short} exam` : ''}</p>
                <div className="row" style={{ marginTop: '.5rem' }}>
                  <a className="btn sm" href={`#/events/${e.code}`}>Guide</a>
                  {e.exam && <a className="btn sm" href={`#/test?exam=${e.exam}`}>Test</a>}
                  {e.isRoleplay && <a className="btn sm" href={`#/roleplays?event=${e.code}`}>Role-plays</a>}
                  {e.isWritten && <a className="btn sm" href={`#/written?event=${e.code}`}>Written coach</a>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid g2" style={{ marginTop: '1rem' }}>
        <div className="card">
          <h2>Today</h2>
          {s.plan ? (todays.length ? todays.map((t, i) => (
            <div key={i} className="row between" style={{ padding: '.4rem 0' }}>
              <span><span className={`pill tag-${t.type}`}>{t.type}</span> {t.title}</span>
              <a className="btn sm" href="#/plan">{t.done ? 'Done ✓' : 'Open'}</a>
            </div>
          )) : <p className="muted">Nothing scheduled today. Rest up or get ahead.</p>) : (
            <><p className="muted">You do not have a study plan yet. Build one that works backward from your competition date.</p><a className="btn primary" href="#/plan">Build my plan</a></>
          )}
        </div>
        <div className="card">
          <h2>Jump in</h2>
          <div className="grid g2">
            <a className="btn" href="#/test">✎ Practice test</a>
            <a className="btn" href="#/flashcards">❏ Flashcards</a>
            <a className="btn" href="#/roleplays">☺ Role-play</a>
            <a className="btn" href="#/roleplays/drill">⚡ Random drill</a>
            <a className="btn" href="#/written">▤ Written coach</a>
            <a className="btn" href="#/pis">☰ PI lists</a>
          </div>
          <p className="small muted" style={{ marginTop: '.8rem' }}>{EVENTS.length} events · {c.questions} practice questions · {ROLEPLAYS.length} role-plays plus unlimited drills · {c.pis.toLocaleString()} official performance indicators</p>
        </div>
      </div>
    </div>
  );
}

function ProfileEdit({ onDone }) {
  const s = useStore();
  const [name, setName] = useState(s.profile.name);
  const [events, setEvents] = useState(s.profile.events);
  const toggle = (c) => setEvents((ev) => (ev.includes(c) ? ev.filter((x) => x !== c) : [...ev, c]));
  return (
    <div className="card stack">
      <h2>Set up your profile</h2>
      <div><label>Your name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last name" /></div>
      <div>
        <label>Events you are competing in (pick any)</label>
        <div className="row">
          {EVENTS.filter((e) => !e.code.startsWith('VBC')).map((e) => (
            <button key={e.code} className={`btn sm ${events.includes(e.code) ? 'primary' : ''}`} onClick={() => toggle(e.code)} title={e.name}>{e.code}</button>
          ))}
        </div>
      </div>
      <div className="row"><button className="btn primary" onClick={() => { setState((st) => ({ ...st, profile: { name: name.trim(), events } })); onDone(); }}>Save</button><button className="btn ghost" onClick={onDone}>Skip</button></div>
    </div>
  );
}
