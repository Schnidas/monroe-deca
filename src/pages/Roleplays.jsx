import { useEffect, useMemo, useState } from 'react';
import { ROLEPLAYS, SELLING, DRILL } from '../data/roleplays.js';
import { EVENTS, byCode, CLUSTERS, BLUEPRINT } from '../data/events.js';
import { PI_LIST } from '../lib/bank.js';
import { useStore, setState, logActivity, today, shuffle } from '../lib/store.js';

const RP_EVENTS = EVENTS.filter((e) => e.isRoleplay);
const SOLUTION = [['Unique', 'Original thinking, fresh perspective, insightful approach'], ['Practical', 'Actionable, realistic solution in a real-world context'], ['Effective', 'Solution achieves relevant outcomes']];
const COMPETENCIES = [['Critical Thinking', 'Thinks critically to understand and solve problems'], ['Communication', 'Communicates clearly, effectively and with reason'], ['Decision Making', 'Considers the impacts of decisions']];
const SELL_SHEET = [['Rapport and discovery questions', 20], ['Product knowledge: features turned into benefits', 25], ['Handling objections', 20], ['Closing and next steps', 15], ['Presentation technique: poise, clarity, time', 20]];

export default function Roleplays({ params }) {
  const s = useStore();
  const [ev, setEv] = useState(params.event || (s.profile.events.find((c) => byCode(c)?.isRoleplay) ?? 'All'));
  const list = ROLEPLAYS.filter((r) => ev === 'All' || r.events.includes(ev));
  const done = new Set(s.roleplays.map((r) => r.id));
  return (
    <div>
      <h1>Role-plays & case studies</h1>
      <p className="muted">Original practice scenarios built on real 2026-27 performance indicators, with real prep and presentation timers. Practice with a partner as the judge and score yourself on the official rubric structure. No AI, no cost.</p>
      <div className="row" style={{ margin: '1rem 0' }}>
        <select style={{ maxWidth: 380 }} value={ev} onChange={(e) => setEv(e.target.value)}>
          <option value="All">All role-play events</option>
          {RP_EVENTS.map((e) => <option key={e.code} value={e.code}>{e.code} · {e.name}</option>)}
        </select>
        <a className="btn primary" href={`#/roleplays/drill${ev !== 'All' ? `?event=${ev}` : ''}`}>⚡ Generate random drill</a>
      </div>
      <div className="grid g2">
        {list.map((r) => (
          <div key={r.id} className="card">
            <div className="row between">
              <div className="row">{r.events.map((c) => <span key={c} className="pill"><span className="dot" style={{ background: CLUSTERS[byCode(c).cluster].color }} />{c}</span>)}</div>
              {done.has(r.id) && <span className="pill o">Practiced</span>}
            </div>
            <h3 style={{ marginTop: '.6rem' }}>{r.area}</h3>
            <p className="small muted">{r.situation.slice(0, 150)}…</p>
            <a className="btn sm primary" style={{ marginTop: '.5rem' }} href={`#/roleplays/${r.id}${ev !== 'All' ? `?event=${ev}` : ''}`}>Start</a>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: '2rem' }}>Professional Selling & Consulting</h2>
      <div className="grid g3">
        {SELLING.map((x) => (
          <div key={x.code} className="card">
            <span className="pill">{x.code}</span>
            <h3 style={{ marginTop: '.5rem' }}>{x.title}</h3>
            <p className="small muted">{x.buyer}</p>
            <a className="btn sm primary" href={`#/roleplays/sell-${x.code}`}>Practice</a>
          </div>
        ))}
      </div>
    </div>
  );
}

function makeDrill(code) {
  const e = byCode(code) || shuffle(RP_EVENTS)[0];
  const listKey = e.exam === 'core' || e.exam === 'pfl' ? null : e.exam;
  const pool = listKey ? [...PI_LIST[listKey], ...PI_LIST.core] : PI_LIST.core;
  const bp = BLUEPRINT[listKey || 'core'] || {};
  const areas = Object.keys(bp).filter((a) => pool.some((p) => p.area === a));
  const weighted = areas.flatMap((a) => Array(Math.max(1, bp[a])).fill(a));
  const area = shuffle(weighted)[0];
  const inArea = shuffle(pool.filter((p) => p.area === area));
  const extra = shuffle(pool.filter((p) => p.area !== area && ['Communication Skills', 'Emotional Intelligence', 'Customer Relations', 'Economics'].includes(p.area)));
  const pis = [...inArea.slice(0, 3), ...extra.slice(0, 2)].slice(0, 5).map((p) => p.pi);
  const company = shuffle(DRILL.companies)[0];
  const judge = shuffle(DRILL.judges)[0];
  const task = shuffle(DRILL.tasks)[0];
  const team = e.cat === 'Team Decision Making';
  return {
    id: 'drill', events: [e.code], area, role: team ? 'consulting team' : 'consultant', judge,
    situation: `You ${team ? 'and your partner are consultants' : 'are a consultant'} working with ${company}. The ${judge} (judge) ${task}.\n\nUse the five performance indicators below to shape your recommendation. Make up reasonable details about ${company} where needed, and state your assumptions out loud.`,
    pis, questions: ['What is the biggest risk in your recommendation?', 'How will we know if your plan is working in 90 days?'], drill: true,
  };
}

export function RoleplayRun({ id, params }) {
  const sell = id.startsWith('sell-') ? SELLING.find((x) => `sell-${x.code}` === id) : null;
  const [rp, setRp] = useState(() => (id === 'drill' ? makeDrill(params.event) : ROLEPLAYS.find((r) => r.id === id)));
  if (!rp && !sell) return <p>Role-play not found. <a href="#/roleplays">Back</a></p>;
  if (sell) return <Runner key={id} sell={sell} event={byCode(sell.code)} />;
  const event = byCode(params.event && rp.events.includes(params.event) ? params.event : rp.events[0]);
  return <Runner key={rp.pis.join()} rp={rp} event={event} onNew={rp.drill ? () => setRp(makeDrill(params.event)) : null} />;
}

function Timer({ seconds, label, onDone }) {
  const [left, setLeft] = useState(seconds);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(t); setOn(false); onDone?.(); return 0; } return x - 1; }), 1000);
    return () => clearInterval(t);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = Math.floor(left / 60), s = String(left % 60).padStart(2, '0');
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="muted small">{label}</div>
      <div className="timer" style={{ color: left <= 60 ? 'var(--bad)' : left <= 120 ? 'var(--warn)' : 'var(--text)' }}>{m}:{s}</div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn primary sm" onClick={() => setOn(!on)}>{on ? 'Pause' : left === seconds ? 'Start' : 'Resume'}</button>
        <button className="btn sm" onClick={() => { setOn(false); setLeft(seconds); }}>Reset</button>
      </div>
    </div>
  );
}

function Scale({ max, bands, value, onChange }) {
  return (
    <div className="scale">
      {Array.from({ length: max + 1 }, (_, n) => (
        <button key={n} className={value === n ? 'on' : ''} title={bands.find(([, lo, hi]) => n >= lo && n <= hi)?.[0]} onClick={() => onChange(n)}>{n}</button>
      ))}
    </div>
  );
}
const bandsFor = (max) => (max === 10 ? [['Novice', 0, 3], ['Developing', 4, 6], ['Proficient', 7, 9], ['Exemplary', 10, 10]] : max === 8 ? [['Novice', 0, 2], ['Developing', 3, 5], ['Proficient', 6, 7], ['Exemplary', 8, 8]] : [['Novice', 0, 1], ['Developing', 2, 3], ['Proficient', 4, 5], ['Exemplary', 6, 6]]);

function Runner({ rp, sell, event, onNew }) {
  const team = event.cat === 'Team Decision Making';
  const prep = sell ? 0 : team ? 30 * 60 : 10 * 60;
  const talk = sell || team ? 15 * 60 : 10 * 60;
  const [phase, setPhase] = useState('read');
  const [notes, setNotes] = useState('');
  const [judgeView, setJudgeView] = useState(false);
  const [sc, setSc] = useState({});
  const [saved, setSaved] = useState(false);
  const rows = useMemo(() => (sell
    ? SELL_SHEET.map(([l, m], i) => ({ k: `s${i}`, l, m, group: 'Selling (practice sheet)' }))
    : [
      ...rp.pis.map((p, i) => ({ k: `p${i}`, l: p, m: 10, group: 'Performance indicators' })),
      ...SOLUTION.map(([l, d], i) => ({ k: `u${i}`, l: `${l}: ${d}`, m: 8, group: 'Solution' })),
      ...COMPETENCIES.map(([l, d], i) => ({ k: `c${i}`, l: `${l}: ${d}`, m: 6, group: 'Career competencies' })),
      { k: 'o', l: 'Overall career readiness: professionalism, poise and confidence', m: 8, group: 'Overall impression' },
    ]), [rp, sell]);
  const total = rows.reduce((a, r) => a + (sc[r.k] || 0), 0);
  const groups = [...new Set(rows.map((r) => r.group))];

  const save = () => {
    setState((s) => ({ ...s, roleplays: [...s.roleplays, { date: today(), id: sell ? `sell-${sell.code}` : rp.id, event: event.code, area: sell ? sell.title : rp.area, score: total, notes }] }));
    logActivity(1);
    setSaved(true);
  };

  return (
    <div>
      <div className="row between noprint">
        <a href="#/roleplays" className="small">← All role-plays</a>
        <div className="row">
          {onNew && <button className="btn sm" onClick={onNew}>⚡ New drill</button>}
          <button className={`btn sm ${judgeView ? 'primary' : ''}`} onClick={() => setJudgeView(!judgeView)}>{judgeView ? 'Judge view on' : 'Partner is judging? Judge view'}</button>
          <button className="btn sm" onClick={() => window.print()}>Print</button>
        </div>
      </div>
      <div className="hero" style={{ marginTop: '.6rem' }}>
        <div className="row"><span className="pill o">{event.code}</span><span className="pill">{event.name}</span>{!sell && <span className="pill">Instructional area: {rp.area}</span>}</div>
        <h1 style={{ marginTop: '.6rem' }}>{sell ? sell.title : rp.drill ? 'Random drill' : `${event.name} practice`}</h1>
        <div className="tabs" style={{ marginTop: '.8rem' }}>
          {[['read', '1. Read'], ['prep', '2. Prep'], ['present', '3. Present'], ['score', '4. Score']].map(([k, l]) => <button key={k} className={phase === k ? 'on' : ''} onClick={() => setPhase(k)}>{l}</button>)}
        </div>
      </div>

      <div className="grid g2">
        <div className="stack">
          {sell ? (
            <div className="card">
              <h2>Your brief</h2>
              <p><b>Buyer:</b> {sell.buyer}</p>
              <p className="situation">{sell.brief}</p>
            </div>
          ) : (
            <>
              <div className="card">
                <h2>{judgeView ? 'Judge characterization' : 'Event situation'}</h2>
                <p className="situation">{judgeView ? rp.situation.replace(/^You are/, 'The participant is').replace(/\(judge\)/g, '(you)') : rp.situation}</p>
                {!judgeView && <p className="small muted">You are the {rp.role}. The judge plays the {rp.judge}. The judge will greet you and ask to hear your ideas, then ask questions before thanking you.</p>}
              </div>
              <div className="card">
                <h3>Performance indicators</h3>
                <ol>{rp.pis.map((p) => <li key={p} style={{ marginBottom: '.3rem' }}>{p}</li>)}</ol>
                <h3>Solution</h3>
                <ul className="small">{SOLUTION.map(([l, d]) => <li key={l}><b>{l}</b>: {d}</li>)}</ul>
                <h3>Career competencies</h3>
                <ul className="small">{COMPETENCIES.map(([l, d]) => <li key={l}><b>{l}</b>: {d}</li>)}</ul>
              </div>
            </>
          )}
          {(judgeView || phase === 'score') && (
            <div className="card" style={{ borderColor: 'rgba(249,115,22,.4)' }}>
              <h3>{sell ? 'Objections for the judge to raise' : 'Judge questions'}</h3>
              <ol>{(sell ? sell.prompts : rp.questions).map((q) => <li key={q}>{q}</li>)}</ol>
              {!judgeView && <p className="tiny muted">Hidden until scoring so you can practice answering cold.</p>}
            </div>
          )}
        </div>

        <div className="stack">
          {phase === 'read' && (
            <div className="card">
              <h2>Before you start</h2>
              <ul className="small">
                <li>Prep time: <b>{prep ? `${prep / 60} minutes` : 'prepared in advance'}</b>. Presentation: <b>up to {talk / 60} minutes</b>.</li>
                <li>Read the PIs first. Each one is worth 10 points.</li>
                <li>{team ? 'Split the PIs with your partner now.' : 'Plan one concrete idea per PI.'}</li>
                <li>Want a real judge? Hand a partner this screen with <b>Judge view</b> on.</li>
              </ul>
              <button className="btn primary" onClick={() => setPhase(prep ? 'prep' : 'present')}>{prep ? 'Start prep →' : 'Go to presentation →'}</button>
            </div>
          )}
          {phase === 'prep' && (
            <>
              <Timer seconds={prep} label="Prep time" onDone={() => setPhase('present')} />
              <div className="card">
                <label>Prep notes (you can use these while presenting)</label>
                <textarea style={{ minHeight: 220 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={'Opening:\nPI 1:\nPI 2:\nPI 3:\nPI 4:\nPI 5:\nRecommendation:\nClose:'} />
                <button className="btn primary" style={{ marginTop: '.6rem' }} onClick={() => setPhase('present')}>Ready to present →</button>
              </div>
            </>
          )}
          {phase === 'present' && (
            <>
              <Timer seconds={talk} label="Presentation (including judge questions)" onDone={() => setPhase('score')} />
              {notes && <div className="card"><h3>Your notes</h3><p className="situation small">{notes}</p></div>}
              <div className="card small muted">Tip: record yourself on your phone. Watching it back once is worth three more practice runs.</div>
              <button className="btn primary" onClick={() => setPhase('score')}>Done, score it →</button>
            </>
          )}
          {phase === 'score' && (
            <div className="card">
              <div className="row between"><h2>Score sheet</h2><div className="timer" style={{ fontSize: '2rem' }}>{total}<span className="muted" style={{ fontSize: '1rem' }}>/100</span></div></div>
              <p className="tiny muted">{sell ? 'Practice sheet for selling events (not the official form).' : 'Mirrors the 2026-27 DECA evaluation structure: Novice, Developing, Proficient, Exemplary.'} Score honestly or have your partner score you.</p>
              {groups.map((g) => (
                <div key={g} style={{ marginTop: '.8rem' }}>
                  <div className="row between"><b className="small">{g}</b><span className="small muted">{rows.filter((r) => r.group === g).reduce((a, r) => a + (sc[r.k] || 0), 0)}/{rows.filter((r) => r.group === g).reduce((a, r) => a + r.m, 0)}</span></div>
                  {rows.filter((r) => r.group === g).map((r) => (
                    <div key={r.k} style={{ padding: '.4rem 0' }}>
                      <div className="small" style={{ marginBottom: '.25rem' }}>{r.l}</div>
                      {sell ? <input type="range" min="0" max={r.m} value={sc[r.k] || 0} onChange={(e) => setSc({ ...sc, [r.k]: +e.target.value })} /> : <Scale max={r.m} bands={bandsFor(r.m)} value={sc[r.k]} onChange={(v) => setSc({ ...sc, [r.k]: v })} />}
                    </div>
                  ))}
                </div>
              ))}
              <label style={{ marginTop: '.8rem' }}>What to fix next time</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              <div className="row" style={{ marginTop: '.6rem' }}>
                <button className="btn primary" onClick={save} disabled={saved}>{saved ? 'Saved ✓' : 'Save to my progress'}</button>
                {onNew && <button className="btn" onClick={onNew}>⚡ Next drill</button>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
