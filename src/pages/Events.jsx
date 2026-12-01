import { useState } from 'react';
import { EVENTS, CLUSTERS, EXAMS, CATEGORIES, OFFICIAL, byCode, BLUEPRINT } from '../data/events.js';
import { ROLEPLAYS, SELLING } from '../data/roleplays.js';
import { useStore, setState } from '../lib/store.js';

export const PLAYBOOK = {
  Principles: {
    how: 'For first-year members. You take the 100-question Business Administration Core exam and do one role-play (a second if you make finals). You get 10 minutes to prep and up to 10 minutes with the judge.',
    score: 'Exam and role-play are combined. The role-play judge scores the 5 performance indicators (50 pts), your solution (24 pts), career competencies (18 pts) and overall impression (8 pts).',
    tips: ['Spend your first 2 prep minutes reading the PIs. Every PI is 10 points.', 'Structure: greet, restate the problem, hit each PI in order, recommend, ask for questions.', 'Say the PI out loud: “Let me explain the role of promotion…” Judges score what they hear.', 'Use the business name from the scenario at least 3 times.', 'Close with a clear recommendation and thank the judge by title.'],
  },
  'Individual Series': {
    how: 'A 100-question cluster exam plus two role-plays (a third for finalists). 10 minutes of prep, up to 10 minutes with the judge. The exam and each role-play are worth one-third of your score.',
    score: 'Each role-play is out of 100: 5 PIs at 10 pts each, solution (unique, practical, effective) at 8 pts each, career competencies (critical thinking, communication, decision making) at 6 pts each, and overall impression at 8 pts.',
    tips: ['You do not know the PIs ahead of time, so study the instructional areas in your cluster list.', 'Write a 5-line outline in prep: one line per PI with a concrete idea for THIS business.', 'Bring a handout you made during prep. A simple visual helps judges remember you.', 'Leave 2 minutes for the judge’s questions. They are designed to push past the PIs.', 'Use numbers: costs, timelines, targets. They make a solution feel practical.'],
  },
  'Team Decision Making': {
    how: 'Two-person team. Each partner takes the cluster exam. Together you get 30 minutes to prep a case study and up to 15 minutes to present to the judge (a second case for finalists).',
    score: 'Case studies now include 5 performance indicators. The evaluation follows the same structure as role-plays: PIs, solution, career competencies and overall impression.',
    tips: ['Split the PIs evenly so both partners talk about the same amount.', 'Decide in the first 5 minutes who opens, who closes and who takes which PI.', 'Hand off smoothly: “Now my partner will walk you through the budget.”', 'Answer judge questions as a team. Do not both talk at once.', 'Practice with a partner weekly. Chemistry shows.'],
  },
  'Personal Financial Literacy': {
    how: 'A personal finance exam plus one role-play (a second for finalists). 10 minutes to prep and 10 minutes with the judge.',
    score: 'The exam covers earning income, spending, saving, investing, managing credit and managing risk. The role-play uses the same 100-point structure as other role-plays.',
    tips: ['Know the core numbers: emergency fund 3-6 months, the Rule of 72, credit score factors.', 'Give the judge a step-by-step plan: what to do this month, this year and in 5 years.', 'Personalize advice to the scenario’s age, income and goals.'],
  },
  'Professional Selling & Consulting': {
    how: 'Individual event with a cluster exam. You prepare a sales presentation or consultation based on the year’s topic and present for 15 minutes. The presentation is weighted twice the exam.',
    score: 'Judges score discovery, product knowledge, handling objections, closing and presentation technique.',
    tips: ['Open with rapport and discovery questions before you pitch.', 'Turn every feature into a benefit for this buyer.', 'Prepare for the 3 most likely objections.', 'Close with a concrete next step.'],
  },
  'Operations Research': {
    how: 'Teams of 1-3 research a real local business, write a strategic plan (20 pages max) and present it for 15 minutes. Written entry 100 pts, presentation 100 pts.',
    score: 'The strategic plan section carries the most points. Research methods and findings must clearly connect to the plan.',
    tips: ['Pick a business early and get the owner’s commitment.', 'Survey real customers. Aim for 100+ responses.', 'Every recommendation needs data behind it and a KPI to measure it.'],
  },
  'Project Management': {
    how: 'Teams of 1-3 plan and run a real project, write it up (20 pages max) and present as project managers for 15 minutes. Written 100 pts, presentation 100 pts.',
    score: 'Planning, execution and closing are worth 20 pts each in the written entry. Judges look for real data and lessons learned.',
    tips: ['Start now. The project has to actually happen before the write-up.', 'Track everything: budgets, schedules, meeting notes, photos.', 'Show at least one moment where something went wrong and how you adapted.'],
  },
  Entrepreneurship: {
    how: 'Teams of 1-3 write a business plan (20 pages) or a pitch deck (20 slides) and present for 15 minutes.',
    score: 'Written or deck plus presentation. Financials and evidence of real customer demand separate top entries.',
    tips: ['Talk to at least 20 potential customers before you write.', 'Build real financial projections from researched costs.', 'Make a specific ask: amount, use of funds, what the investor gets.'],
  },
  'Integrated Marketing Campaign': {
    how: 'Teams of 1-3 create a campaign (20 slides max), take the marketing exam, and present for 15 minutes.',
    score: 'Presentation evaluation out of 100 following the campaign outline.',
    tips: ['Objectives must be measurable.', 'Show mockups of real creative.', 'Tie every channel to the same core message.'],
  },
  Online: {
    how: 'Online simulations and the Stock Market Game. Virtual Business Challenge rounds run online. SMG teams present their portfolio results.',
    score: 'VBC is ranked by simulation results. SMG presentations are scored on analysis and rationale.',
    tips: ['Check the VBC round dates with your advisor.', 'Keep a decision log so you can explain your strategy.'],
  },
};

export default function Events() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [cl, setCl] = useState('All');
  const list = EVENTS.filter((e) => (cat === 'All' || e.cat === cat) && (cl === 'All' || e.cluster === cl) && (q === '' || (e.name + e.code + e.blurb).toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <h1>Every DECA event</h1>
      <p className="muted">All {EVENTS.length} official 2026-27 high school events. Tap any event for its guide, format, scoring and practice tools.</p>
      <div className="row" style={{ margin: '1rem 0' }}>
        <input style={{ maxWidth: 320 }} placeholder="Search events or codes…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select style={{ maxWidth: 260 }} value={cl} onChange={(e) => setCl(e.target.value)}>
          <option value="All">All career clusters</option>
          {Object.entries(CLUSTERS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
        </select>
      </div>
      <div className="tabs">{['All', ...CATEGORIES].map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
      <div className="grid g3">
        {list.map((e) => (
          <a key={e.code} href={`#/events/${e.code}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="row between">
              <span className="pill"><span className="dot" style={{ background: CLUSTERS[e.cluster].color }} />{e.code}</span>
              {s.profile.events.includes(e.code) && <span className="pill o">My event</span>}
            </div>
            <h3 style={{ marginTop: '.6rem' }}>{e.name}</h3>
            <p className="small muted">{e.blurb}</p>
            <p className="tiny muted" style={{ marginTop: '.6rem' }}>{e.cat} · {e.people} {e.people === '1' ? 'participant' : 'participants'}</p>
          </a>
        ))}
      </div>
      {list.length === 0 && <p className="muted">No events match.</p>}
    </div>
  );
}

export function EventDetail({ code }) {
  const s = useStore();
  const e = byCode(code);
  if (!e) return <p>Event not found. <a href="#/events">Back to events</a></p>;
  const pb = PLAYBOOK[e.cat] || PLAYBOOK.Principles;
  const mine = s.profile.events.includes(e.code);
  const rps = ROLEPLAYS.filter((r) => r.events.includes(e.code));
  const sell = SELLING.find((x) => x.code === e.code);
  const bp = e.exam ? BLUEPRINT[e.exam] : null;
  const toggle = () => setState((st) => ({ ...st, profile: { ...st.profile, events: mine ? st.profile.events.filter((x) => x !== e.code) : [...st.profile.events, e.code] } }));
  return (
    <div>
      <a href="#/events" className="small">← All events</a>
      <div className="hero" style={{ marginTop: '.6rem' }}>
        <div className="row">
          <span className="pill"><span className="dot" style={{ background: CLUSTERS[e.cluster].color }} />{CLUSTERS[e.cluster].name}</span>
          <span className="pill">{e.cat}</span>
        </div>
        <h1 style={{ marginTop: '.6rem' }}>{e.name} <span className="muted">({e.code})</span></h1>
        <p>{e.blurb}</p>
        <div className="row" style={{ marginTop: '.8rem' }}>
          <button className={`btn ${mine ? '' : 'primary'}`} onClick={toggle}>{mine ? '✓ In my events' : '+ Add to my events'}</button>
          {e.exam && <a className="btn" href={`#/test?exam=${e.exam}`}>Take a {EXAMS[e.exam].short} test</a>}
          {e.isRoleplay && <a className="btn" href={`#/roleplays/drill?event=${e.code}`}>Random role-play drill</a>}
          {e.isWritten && <a className="btn" href={`#/written?event=${e.code}`}>Written coach</a>}
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2>Format</h2>
          <table><tbody>
            <tr><th>Participants</th><td>{e.people}</td></tr>
            <tr><th>Exam</th><td>{e.exam ? EXAMS[e.exam].name : 'None'}</td></tr>
            <tr><th>Judge</th><td>{e.judge}</td></tr>
            {e.prep && <tr><th>Prep time</th><td>{e.prep}</td></tr>}
            {e.time && <tr><th>Presentation</th><td>{e.time}</td></tr>}
            {e.limit && <tr><th>Entry limit</th><td>{e.limit}</td></tr>}
          </tbody></table>
        </div>
        <div className="card">
          <h2>How it works</h2>
          <p>{pb.how}</p>
          <p className="muted small">{pb.score}</p>
        </div>
      </div>

      <div className="card">
        <h2>Playbook</h2>
        <ul>{pb.tips.map((t, i) => <li key={i} style={{ marginBottom: '.35rem' }}>{t}</li>)}</ul>
      </div>

      {sell && (
        <div className="card">
          <h2>2026-27 practice brief</h2>
          <p><b>{sell.title}.</b> Buyer: {sell.buyer}.</p>
          <p>{sell.brief}</p>
          <p className="small muted">Practice objections:</p>
          <ul>{sell.prompts.map((p) => <li key={p}>“{p}”</li>)}</ul>
          <a className="btn primary" href={`#/roleplays/sell-${sell.code}`}>Practice with timer and score sheet</a>
        </div>
      )}

      {rps.length > 0 && (
        <div className="card">
          <h2>Practice role-plays for {e.code}</h2>
          {rps.map((r) => (
            <div key={r.id} className="row between" style={{ padding: '.5rem 0', borderBottom: '1px solid var(--line)' }}>
              <div><b>{r.area}</b><div className="small muted">You are the {r.role}. Judge: {r.judge}.</div></div>
              <a className="btn sm primary" href={`#/roleplays/${r.id}?event=${e.code}`}>Start</a>
            </div>
          ))}
          <a className="btn" style={{ marginTop: '.8rem' }} href={`#/roleplays/drill?event=${e.code}`}>⚡ Generate a new drill</a>
        </div>
      )}

      {bp && (
        <div className="card">
          <h2>Exam blueprint (district level)</h2>
          <p className="small muted">How many of the 100 exam questions come from each instructional area. Study the big ones first.</p>
          {Object.entries(bp).sort((a, b) => b[1] - a[1]).map(([a, n]) => (
            <div key={a} style={{ margin: '.45rem 0' }}>
              <div className="row between small"><a href={`#/pis?list=${EXAMS[e.exam].pis || 'core'}&area=${encodeURIComponent(a)}`}>{a}</a><span className="muted">{n}</span></div>
              <div className="bar"><i style={{ width: `${(n / 25) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2>Official DECA resources</h2>
        <p className="small muted">Guidelines, performance indicators, sample exams and sample events from DECA Inc.</p>
        <div className="row">
          <a className="btn" href={e.url} target="_blank" rel="noreferrer">Event page on deca.org ↗</a>
          {e.exam && OFFICIAL.piPdf[e.exam] && <a className="btn" href={OFFICIAL.piPdf[e.exam]} target="_blank" rel="noreferrer">PI list PDF ↗</a>}
          {e.exam && OFFICIAL.sampleExam[e.exam] && <a className="btn" href={OFFICIAL.sampleExam[e.exam]} target="_blank" rel="noreferrer">Sample exam ↗</a>}
          {e.exam && <a className="btn" href={OFFICIAL.blueprint} target="_blank" rel="noreferrer">Exam blueprint ↗</a>}
          {e.limit && <a className="btn" href={OFFICIAL.penalty} target="_blank" rel="noreferrer">Penalty checklist ↗</a>}
        </div>
      </div>
    </div>
  );
}
