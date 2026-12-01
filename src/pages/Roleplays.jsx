import { useEffect, useMemo, useState } from 'react';
import { Shuffle, ArrowRight, Play, Pause, RotateCcw, Printer, Eye, EyeOff, Check, Save } from 'lucide-react';
import { ROLEPLAYS, SELLING, DRILL } from '../data/roleplays.js';
import { EVENTS, byCode, BLUEPRINT } from '../data/events.js';
import { PI_LIST } from '../lib/bank.js';
import { useStore, setState, logActivity, today, shuffle } from '../lib/store.js';
import { I, PageHeader, Card, Cluster } from '../components/ui.jsx';

const RP_EVENTS = EVENTS.filter((e) => e.isRoleplay);
const SOLUTION = [['Unique', 'Original thinking, fresh perspective, insightful approach'], ['Practical', 'Actionable, realistic solution in a real-world context'], ['Effective', 'Solution achieves relevant outcomes']];
const COMPETENCIES = [['Critical Thinking', 'Thinks critically to understand and solve problems'], ['Communication', 'Communicates clearly, effectively and with reason'], ['Decision Making', 'Considers the impacts of decisions']];
const SELL_SHEET = [['Rapport and discovery questions', 20], ['Product knowledge: features turned into benefits', 25], ['Handling objections', 20], ['Closing and next steps', 15], ['Presentation technique: poise, clarity, time', 20]];

export default function Roleplays({ params }) {
  const s = useStore();
  const [ev, setEv] = useState(params.event || (s.profile.events.find((c) => byCode(c)?.isRoleplay) ?? 'All'));
  const list = ROLEPLAYS.filter((r) => ev === 'All' || r.events.includes(ev));
  const done = new Set(s.roleplays.map((r) => r.id));
  const q = ev !== 'All' ? `?event=${ev}` : '';
  return (
    <div className="stack-6">
      <PageHeader eyebrow="Practice" title="Role-plays and case studies"
        sub="Original scenarios built on real 2026–27 performance indicators, with prep and presentation timers and a score sheet that follows the official rubric. Practice with a partner as the judge."
        actions={<a className="btn btn-primary" href={`#/roleplays/drill${q}`}><I as={Shuffle} size={14} />Random drill</a>} />
      <div className="row" style={{ gap: 12 }}>
        <select className="select" style={{ maxWidth: 420 }} value={ev} onChange={(e) => setEv(e.target.value)}>
          <option value="All">All role-play events</option>
          {RP_EVENTS.map((e) => <option key={e.code} value={e.code}>{e.code} · {e.name}</option>)}
        </select>
        <span className="xs t3 mono">{list.length} scenarios</span>
      </div>
      <div className="grid cols-3 gap-4">
        {list.map((r) => {
          const e = byCode(r.events[0]);
          return (
            <a key={r.id} className="ecard" href={`#/roleplays/${r.id}${q}`}>
              <div className="row between nowrap"><div className="row nowrap" style={{ gap: 6 }}>{r.events.map((c) => <span key={c} className="chip">{c}</span>)}</div>{done.has(r.id) && <span className="chip good"><I as={Check} size={11} />Done</span>}</div>
              <div className="name">{r.area}</div>
              <div className="desc">{r.situation.split('. ')[0]}.</div>
              <div className="foot"><Cluster k={e.cluster} /><I as={ArrowRight} size={14} /></div>
            </a>
          );
        })}
      </div>
      <section className="stack-3">
        <span className="label">Professional selling and consulting</span>
        <div className="grid cols-3 gap-4">
          {SELLING.map((x) => (
            <a key={x.code} className="ecard" href={`#/roleplays/sell-${x.code}`}>
              <div className="row between nowrap"><span className="chip">{x.code}</span>{done.has(`sell-${x.code}`) && <span className="chip good"><I as={Check} size={11} />Done</span>}</div>
              <div className="name">{x.title}</div>
              <div className="desc">Buyer: {x.buyer}.</div>
              <div className="foot"><span className="xs">15-minute presentation</span><I as={ArrowRight} size={14} /></div>
            </a>
          ))}
        </div>
      </section>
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
  if (!rp && !sell) return <p className="t2">Role-play not found. <a className="link-inline" href="#/roleplays">Back to role-plays</a></p>;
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
    <div className="card card-pad stack-3">
      <div className="row between"><span className="label">{label}</span><span className="xs t3 mono">{Math.round(seconds / 60)} min</span></div>
      <div className={`timer ${left <= 60 ? 'low' : left <= 120 ? 'warn' : ''}`}>{m}:{s}</div>
      <div className="track"><i style={{ width: `${((seconds - left) / seconds) * 100}%` }} /></div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => setOn(!on)}><I as={on ? Pause : Play} size={14} />{on ? 'Pause' : left === seconds ? 'Start' : 'Resume'}</button>
        <button className="btn btn-sm btn-ghost" onClick={() => { setOn(false); setLeft(seconds); }}><I as={RotateCcw} size={14} />Reset</button>
      </div>
    </div>
  );
}

function Scale({ max, value, onChange }) {
  return (
    <div className={`scale ${max === 8 ? 's9' : max === 6 ? 's7' : ''}`}>
      {Array.from({ length: max + 1 }, (_, n) => <button key={n} className={value === n ? 'on' : ''} onClick={() => onChange(n)} aria-label={`${n} points`}>{n}</button>)}
    </div>
  );
}

const STEPS = [['read', 'Read'], ['prep', 'Prep'], ['present', 'Present'], ['score', 'Score']];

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
    ? SELL_SHEET.map(([l, m], i) => ({ k: `s${i}`, l, m, group: 'Selling practice sheet' }))
    : [
      ...rp.pis.map((p, i) => ({ k: `p${i}`, l: p, m: 10, group: 'Performance indicators' })),
      ...SOLUTION.map(([l, d], i) => ({ k: `u${i}`, l: `${l}: ${d}`, m: 8, group: 'Solution' })),
      ...COMPETENCIES.map(([l, d], i) => ({ k: `c${i}`, l: `${l}: ${d}`, m: 6, group: 'Career competencies' })),
      { k: 'o', l: 'Overall career readiness: professionalism, poise and confidence', m: 8, group: 'Overall impression' },
    ]), [rp, sell]);
  const total = rows.reduce((a, r) => a + (sc[r.k] || 0), 0);
  const groups = [...new Set(rows.map((r) => r.group))];
  const steps = STEPS.filter(([k]) => !(k === 'prep' && !prep));

  const save = () => {
    setState((s) => ({ ...s, roleplays: [...s.roleplays, { date: today(), id: sell ? `sell-${sell.code}` : rp.id, event: event.code, area: sell ? sell.title : rp.area, score: total, notes }] }));
    logActivity(1);
    setSaved(true);
  };

  return (
    <div className="stack-6">
      <PageHeader back={['#/roleplays', 'All role-plays']} eyebrow={`${event.code} · ${sell ? 'Professional selling' : rp.area}`}
        title={sell ? sell.title : rp.drill ? 'Random drill' : event.name}
        actions={<>
          {onNew && <button className="btn" onClick={onNew}><I as={Shuffle} size={14} />New drill</button>}
          <button className={`btn ${judgeView ? 'btn-primary' : ''}`} onClick={() => setJudgeView(!judgeView)}><I as={judgeView ? EyeOff : Eye} size={14} />{judgeView ? 'Exit judge view' : 'Judge view'}</button>
          <button className="btn btn-ghost" onClick={() => window.print()}><I as={Printer} size={14} />Print</button>
        </>} />

      <div className="steps noprint">
        {steps.map(([k, l], i) => <button key={k} className={phase === k ? 'on' : ''} onClick={() => setPhase(k)}><span className="n">{String(i + 1).padStart(2, '0')}</span>{l}</button>)}
      </div>

      <div className="grid-12" style={{ alignItems: 'start' }}>
        <div className="span-7 stack-4">
          {sell ? (
            <Card title="Your brief">
              <div className="stack-3"><p><span className="t3">Buyer </span>{sell.buyer}</p><p className="prose">{sell.brief}</p></div>
            </Card>
          ) : (
            <>
              <Card title={judgeView ? 'Judge characterization' : 'Event situation'}>
                <p className="prose">{judgeView ? rp.situation.replace(/^You are/, 'The participant is').replace(/\(judge\)/g, '(you)') : rp.situation}</p>
                {!judgeView && <p className="sm t2" style={{ marginTop: 12 }}>You are the {rp.role}. The judge plays the {rp.judge}, greets you, hears your ideas, then asks questions before thanking you.</p>}
              </Card>
              <Card title="Performance indicators" meta="10 pts each">
                <ol className="pi-list">{rp.pis.map((p) => <li key={p}>{p}</li>)}</ol>
              </Card>
              <Card title="Also scored" body={false}>
                <table className="table"><tbody>
                  {SOLUTION.map(([l, d]) => <tr key={l}><td className="k">Solution · {l}</td><td>{d}</td></tr>)}
                  {COMPETENCIES.map(([l, d]) => <tr key={l}><td className="k">{l}</td><td>{d}</td></tr>)}
                </tbody></table>
              </Card>
            </>
          )}
          {(judgeView || phase === 'score') && (
            <Card title={sell ? 'Objections for the judge' : 'Judge questions'}>
              <ol className="pi-list">{(sell ? sell.prompts : rp.questions).map((q) => <li key={q}>{q}</li>)}</ol>
              {!judgeView && <p className="xs t3" style={{ marginTop: 10 }}>Hidden until scoring so you practice answering cold.</p>}
            </Card>
          )}
        </div>

        <div className="span-5 stack-4">
          {phase === 'read' && (
            <Card title="Before you start">
              <ul className="sm t2">
                <li>Prep time: <span className="mono" style={{ color: 'var(--text)' }}>{prep ? `${prep / 60} min` : 'prepared in advance'}</span>. Presentation: <span className="mono" style={{ color: 'var(--text)' }}>up to {talk / 60} min</span>.</li>
                <li>Read the performance indicators first. Each is worth 10 points.</li>
                <li>{team ? 'Split the indicators with your partner now.' : 'Plan one concrete idea per indicator.'}</li>
                <li>Practicing with a partner? Turn on judge view and hand them the screen.</li>
              </ul>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setPhase(prep ? 'prep' : 'present')}>{prep ? 'Start prep' : 'Go to presentation'}<I as={ArrowRight} size={14} /></button>
            </Card>
          )}
          {phase === 'prep' && (
            <>
              <Timer seconds={prep} label="Prep time" onDone={() => setPhase('present')} />
              <Card title="Prep notes" meta="visible while presenting">
                <textarea className="textarea" style={{ minHeight: 220 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={'Opening:\nPI 1:\nPI 2:\nPI 3:\nPI 4:\nPI 5:\nRecommendation:\nClose:'} />
                <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setPhase('present')}>Ready to present<I as={ArrowRight} size={14} /></button>
              </Card>
            </>
          )}
          {phase === 'present' && (
            <>
              <Timer seconds={talk} label="Presentation and judge questions" onDone={() => setPhase('score')} />
              {notes && <Card title="Your notes"><p className="prose sm">{notes}</p></Card>}
              <p className="xs t3">Record yourself on your phone. Watching it back once is worth several more practice runs.</p>
              <button className="btn btn-primary" onClick={() => setPhase('score')}>Done, score it<I as={ArrowRight} size={14} /></button>
            </>
          )}
          {phase === 'score' && (
            <Card title="Score sheet" actions={<span className="mono" style={{ fontSize: 20, fontWeight: 600 }}>{total}<span className="t3" style={{ fontSize: 13 }}>/100</span></span>}
              foot={<div className="row"><button className="btn btn-primary" onClick={save} disabled={saved}><I as={saved ? Check : Save} size={14} />{saved ? 'Saved' : 'Save to my progress'}</button>{onNew && <button className="btn" onClick={onNew}><I as={Shuffle} size={14} />Next drill</button>}</div>}>
              <p className="xs t3">{sell ? 'Practice sheet for selling events, not the official form.' : 'Follows the 2026–27 DECA evaluation structure.'} Score honestly or have your partner score you.</p>
              {groups.map((g) => (
                <div key={g} style={{ marginTop: 18 }}>
                  <div className="row between" style={{ marginBottom: 8 }}><span className="label">{g}</span><span className="xs mono t3">{rows.filter((r) => r.group === g).reduce((a, r) => a + (sc[r.k] || 0), 0)}/{rows.filter((r) => r.group === g).reduce((a, r) => a + r.m, 0)}</span></div>
                  <div className="stack-3">
                    {rows.filter((r) => r.group === g).map((r) => (
                      <div key={r.k}>
                        <div className="sm" style={{ marginBottom: 6 }}>{r.l}</div>
                        {sell ? <div className="row nowrap"><input type="range" min="0" max={r.m} value={sc[r.k] || 0} onChange={(e) => setSc({ ...sc, [r.k]: +e.target.value })} /><span className="mono xs t2" style={{ width: 44, textAlign: 'right' }}>{sc[r.k] || 0}/{r.m}</span></div> : <Scale max={r.m} value={sc[r.k]} onChange={(v) => setSc({ ...sc, [r.k]: v })} />}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <label className="field" style={{ marginTop: 18, display: 'block' }}><span className="label">What to fix next time</span><textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
