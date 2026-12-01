import { useState } from 'react';
import { Plus, Check, ClipboardCheck, Shuffle, FileText, Search, ArrowRight, Play } from 'lucide-react';
import { EVENTS, CLUSTERS, EXAMS, CATEGORIES, OFFICIAL, byCode, BLUEPRINT } from '../data/events.js';
import { ROLEPLAYS, SELLING } from '../data/roleplays.js';
import { useStore, setState } from '../lib/store.js';
import { I, PageHeader, Card, Ext, Cluster, Meter } from '../components/ui.jsx';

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
  const list = EVENTS.filter((e) => (cat === 'All' || e.cat === cat) && (cl === 'All' || e.cluster === cl) && (q === '' || (e.name + ' ' + e.code + ' ' + e.blurb).toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="stack-6">
      <PageHeader eyebrow="Chapter" title="Events" sub={`All ${EVENTS.length} official 2026–27 high school events, with format, scoring and practice tools for each.`} />
      <div className="row" style={{ gap: 12 }}>
        <div className="grow" style={{ position: 'relative', minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: 9 }}><I as={Search} size={15} /></span>
          <input className="input" style={{ paddingLeft: 32 }} placeholder="Search by name or code" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 240 }} value={cat} onChange={(e) => setCat(e.target.value)}><option value="All">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="select" style={{ width: 260 }} value={cl} onChange={(e) => setCl(e.target.value)}><option value="All">All career clusters</option>{Object.entries(CLUSTERS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select>
        <span className="xs t3 mono">{list.length} shown</span>
      </div>
      <div className="grid cols-3 gap-4">
        {list.map((e) => (
          <a key={e.code} href={`#/events/${e.code}`} className="ecard">
            <div className="row between nowrap"><span className="chip">{e.code}</span>{s.profile.events.includes(e.code) && <span className="chip accent">My event</span>}</div>
            <div className="name">{e.name}</div>
            <div className="desc">{e.blurb}</div>
            <div className="foot"><Cluster k={e.cluster} /><span className="mono">{e.people === '1' ? 'Solo' : e.people + ' ppl'}</span></div>
          </a>
        ))}
      </div>
      {list.length === 0 && <p className="t2">No events match those filters.</p>}
    </div>
  );
}

export function EventDetail({ code }) {
  const s = useStore();
  const e = byCode(code);
  if (!e) return <p className="t2">Event not found. <a className="link-inline" href="#/events">Back to events</a></p>;
  const pb = PLAYBOOK[e.cat] || PLAYBOOK.Principles;
  const mine = s.profile.events.includes(e.code);
  const rps = ROLEPLAYS.filter((r) => r.events.includes(e.code));
  const sell = SELLING.find((x) => x.code === e.code);
  const bp = e.exam ? BLUEPRINT[e.exam] : null;
  const toggle = () => setState((st) => ({ ...st, profile: { ...st.profile, events: mine ? st.profile.events.filter((x) => x !== e.code) : [...st.profile.events, e.code] } }));
  const max = bp ? Math.max(...Object.values(bp)) : 1;
  return (
    <div className="stack-6">
      <PageHeader back={['#/events', 'All events']} eyebrow={`${e.code} · ${e.cat}`} title={e.name} sub={e.blurb}
        actions={<>
          <button className={`btn ${mine ? '' : 'btn-primary'}`} onClick={toggle}><I as={mine ? Check : Plus} size={15} />{mine ? 'In my events' : 'Add to my events'}</button>
          {e.exam && <a className="btn" href={`#/test?exam=${e.exam}`}><I as={ClipboardCheck} size={15} />{EXAMS[e.exam].short} test</a>}
          {e.isRoleplay && <a className="btn" href={`#/roleplays/drill?event=${e.code}`}><I as={Shuffle} size={15} />Random drill</a>}
          {e.isWritten && <a className="btn" href={`#/written?event=${e.code}`}><I as={FileText} size={15} />Written coach</a>}
        </>} />

      <div className="grid-12">
        <div className="span-5">
          <Card title="Format" body={false} className="fill">
            <table className="table"><tbody>
              <tr><td className="k">Career cluster</td><td><Cluster k={e.cluster} /></td></tr>
              <tr><td className="k">Participants</td><td className="mono">{e.people}</td></tr>
              <tr><td className="k">Exam</td><td>{e.exam ? EXAMS[e.exam].name : 'None'}</td></tr>
              <tr><td className="k">Judge</td><td>{e.judge}</td></tr>
              {e.prep && <tr><td className="k">Prep time</td><td className="mono">{e.prep}</td></tr>}
              {e.time && <tr><td className="k">Presentation</td><td className="mono">{e.time}</td></tr>}
              {e.limit && <tr><td className="k">Entry limit</td><td className="mono">{e.limit}</td></tr>}
            </tbody></table>
          </Card>
        </div>
        <div className="span-7">
          <Card title="How it works" className="fill">
            <p>{pb.how}</p>
            <p className="sm t2" style={{ marginTop: 10 }}>{pb.score}</p>
          </Card>
        </div>
      </div>

      <Card title="Playbook">
        <ol className="pi-list">{pb.tips.map((t) => <li key={t}>{t}</li>)}</ol>
      </Card>

      {sell && (
        <Card title="2026–27 practice brief" meta={sell.code} actions={<a className="btn btn-sm btn-primary" href={`#/roleplays/sell-${sell.code}`}><I as={Play} size={14} />Practice</a>}>
          <div className="stack-3">
            <p><b style={{ fontWeight: 600 }}>{sell.title}.</b> <span className="t2">Buyer: {sell.buyer}.</span></p>
            <p className="t2">{sell.brief}</p>
            <div><span className="label">Practice objections</span><ul className="sm t2" style={{ marginTop: 6 }}>{sell.prompts.map((p) => <li key={p}>{p}</li>)}</ul></div>
          </div>
        </Card>
      )}

      {rps.length > 0 && (
        <Card title="Practice role-plays" meta={`${rps.length}`} body={false} actions={<a className="btn btn-sm" href={`#/roleplays/drill?event=${e.code}`}><I as={Shuffle} size={14} />New drill</a>}>
          <div className="list">
            {rps.map((r) => (
              <a key={r.id} className="lrow" href={`#/roleplays/${r.id}?event=${e.code}`}>
                <div className="grow"><div style={{ fontWeight: 500 }}>{r.area}</div><div className="xs t3">You are the {r.role}. Judge: {r.judge}.</div></div>
                <I as={ArrowRight} className="go" size={15} />
              </a>
            ))}
          </div>
        </Card>
      )}

      {bp && (
        <Card title="Exam blueprint" meta="district level" body={false}>
          <p className="sm t2" style={{ padding: '14px 20px 4px' }}>How many of the 100 exam questions come from each instructional area. Study the largest areas first.</p>
          <div className="list" style={{ paddingBottom: 6 }}>
            {Object.entries(bp).sort((a, b) => b[1] - a[1]).map(([a, n]) => (
              <a key={a} className="lrow" href={`#/pis?list=${EXAMS[e.exam].pis || 'core'}&area=${encodeURIComponent(a)}`} style={{ paddingTop: 9, paddingBottom: 9 }}>
                <span className="sm" style={{ width: 230, flex: 'none' }}>{a}</span>
                <div className="grow"><Meter value={(n / max) * 100} /></div>
                <span className="mono sm t2" style={{ width: 28, textAlign: 'right' }}>{n}</span>
              </a>
            ))}
          </div>
        </Card>
      )}

      <Card title="Official DECA resources">
        <div className="row">
          <Ext href={e.url}>Event page</Ext>
          {e.exam && OFFICIAL.piPdf[e.exam] && <Ext href={OFFICIAL.piPdf[e.exam]}>PI list</Ext>}
          {e.exam && OFFICIAL.sampleExam[e.exam] && <Ext href={OFFICIAL.sampleExam[e.exam]}>Sample exam</Ext>}
          {e.exam && <Ext href={OFFICIAL.blueprint}>Exam blueprint</Ext>}
          {e.limit && <Ext href={OFFICIAL.penalty}>Penalty checklist</Ext>}
        </div>
      </Card>
    </div>
  );
}
