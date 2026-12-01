import { useEffect, useMemo, useState } from 'react';
import { X, Timer, ArrowLeft, ArrowRight, Play, RotateCcw, Layers, CircleCheck, CircleX } from 'lucide-react';
import { EXAMS, BLUEPRINT } from '../data/events.js';
import { buildTest, piDrill, poolFor, qById } from '../lib/bank.js';
import { useStore, setState, logActivity, today, shuffle } from '../lib/store.js';
import { I, PageHeader, Card, Seg, Meter } from '../components/ui.jsx';

export default function Test({ params }) {
  const [run, setRun] = useState(null);
  if (run) return <Quiz key={run.key} run={run} onExit={() => setRun(null)} />;
  return <Setup params={params} onStart={setRun} />;
}

const MODES = [['practice', 'Practice'], ['exam', 'Timed exam'], ['pi', 'PI drill'], ['missed', 'Missed']];
const MODE_HELP = {
  practice: 'Answer and explanation after every question.',
  exam: 'Competition conditions: timer running, no feedback until you submit.',
  pi: 'Name the instructional area for real DECA performance indicators. Builds the instinct you need in role-plays.',
  missed: 'Re-test questions you got wrong. They leave this list once you answer them correctly.',
};

function Setup({ params, onStart }) {
  const s = useStore();
  const [exam, setExam] = useState(params.exam && EXAMS[params.exam] ? params.exam : 'core');
  const [mode, setMode] = useState('practice');
  const [n, setN] = useState(25);
  const [area, setArea] = useState('');
  const pool = poolFor(exam);
  const areas = [...new Set(pool.map((q) => q.area))].sort();
  const missedIds = Object.keys(s.missed).filter((id) => qById[id]);
  const modes = MODES.filter(([k]) => !(k === 'pi' && exam === 'pfl')).map(([k, l]) => [k, k === 'missed' ? `${l} (${missedIds.length})` : l]);

  const start = () => {
    let qs;
    if (mode === 'pi') qs = piDrill(exam, n);
    else if (mode === 'missed') qs = shuffle(missedIds).slice(0, n).map((id) => ({ ...qById[id], options: shuffle(qById[id].options) }));
    else qs = buildTest(exam, n, { area: area || null });
    if (!qs.length) return;
    onStart({ key: Date.now(), exam, mode, qs, timed: mode === 'exam' ? Math.round(qs.length * 0.9 * 60) : 0 });
  };

  return (
    <div className="stack-6">
      <PageHeader eyebrow="Practice" title="Practice tests" sub="Original questions mapped to DECA instructional areas and weighted by the 2026–27 exam blueprint. Keys 1–4 answer, Enter moves on." />
      <div className="grid-12">
        <div className="span-7">
          <Card title="New test" className="fill" foot={<div className="row between"><span className="xs t3 mono">{pool.length} questions in this bank</span><button className="btn btn-primary" onClick={start} disabled={mode === 'missed' && !missedIds.length}><I as={Play} size={14} />Start test</button></div>}>
            <div className="stack-4">
              <label className="field"><span className="label">Exam</span>
                <select className="select" value={exam} onChange={(e) => { setExam(e.target.value); setArea(''); if (e.target.value === 'pfl' && mode === 'pi') setMode('practice'); }}>
                  {Object.entries(EXAMS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
                </select>
              </label>
              <div className="field"><span className="label">Mode</span><Seg options={modes} value={mode} onChange={setMode} /><p className="xs t3" style={{ marginTop: 8 }}>{MODE_HELP[mode]}</p></div>
              <div className="grid-12" style={{ gap: 16 }}>
                <label className="field span-4"><span className="label">Questions</span><select className="select" value={n} onChange={(e) => setN(+e.target.value)}>{[10, 25, 50, 100].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
                {(mode === 'practice' || mode === 'exam') && (
                  <label className="field span-8"><span className="label">Focus area</span>
                    <select className="select" value={area} onChange={(e) => setArea(e.target.value)}>
                      <option value="">All areas, blueprint weighted</option>
                      {areas.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </label>
                )}
              </div>
            </div>
          </Card>
        </div>
        <div className="span-5"><History /></div>
      </div>
    </div>
  );
}

function History() {
  const s = useStore();
  const recent = [...s.tests].reverse().slice(0, 7);
  return (
    <Card title="Recent tests" meta={s.tests.length ? `${s.tests.length} total` : null} body={false} className="fill">
      {!recent.length ? <div className="card-body sm t3">Your scores will show up here after your first test.</div> : (
        <div className="list">
          {recent.map((t, i) => {
            const p = Math.round((t.correct / t.total) * 100);
            return (
              <div key={i} className="lrow">
                <div className="grow"><div className="sm" style={{ fontWeight: 500 }}>{EXAMS[t.exam]?.short}{t.mode === 'pi' ? ' PI drill' : t.mode === 'exam' ? ' timed' : ''}</div><div className="xs t3 mono">{t.date} · {t.correct}/{t.total}</div></div>
                <span className="mono" style={{ fontWeight: 600, color: p >= 70 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)' }}>{p}%</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function Quiz({ run, onExit }) {
  const { qs, mode, timed } = run;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(timed);
  const q = qs[i];
  const picked = answers[i];
  const instant = mode !== 'exam';
  const revealed = instant && picked != null;

  useEffect(() => {
    if (!timed || done) return;
    const t = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(t); setDone(true); return 0; } return x - 1; }), 1000);
    return () => clearInterval(t);
  }, [timed, done]);

  const pick = (opt) => { if (instant && picked != null) return; setAnswers((a) => ({ ...a, [i]: opt })); };
  const next = () => (i + 1 < qs.length ? setI(i + 1) : setDone(true));

  useEffect(() => {
    const k = (e) => {
      if (done || e.target.closest?.('input,textarea,select')) return;
      if (['1', '2', '3', '4'].includes(e.key)) pick(q.options[+e.key - 1]);
      if (e.key === 'Enter' && picked != null) next();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (done) return <Results run={run} answers={answers} onExit={onExit} />;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  const answered = Object.keys(answers).length;
  return (
    <div className="stack-4" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="row between nowrap">
        <button className="btn btn-sm btn-ghost" onClick={onExit}><I as={X} size={14} />Quit</button>
        <span className="mono xs t2">{String(i + 1).padStart(2, '0')} / {String(qs.length).padStart(2, '0')}</span>
        {timed ? <span className={`chip ${left < 120 ? 'accent' : ''}`}><I as={Timer} size={12} />{mm}:{ss}</span> : <span className="chip">{q.area}</span>}
      </div>
      <Meter value={((instant ? i + (picked != null ? 1 : 0) : answered) / qs.length) * 100} accent />
      <section className="card card-pad">
        {timed && <div className="label" style={{ marginBottom: 10 }}>{q.area}</div>}
        <p className="qtext">{q.q}</p>
        <div style={{ marginTop: 20 }}>
          {q.options.map((o, k) => {
            let cls = 'option';
            if (revealed && o === q.correct) cls += ' right';
            else if (revealed && o === picked) cls += ' wrong';
            else if (!instant && o === picked) cls += ' sel';
            return <button key={o} className={cls} onClick={() => pick(o)} disabled={revealed}><span className="key">{k + 1}</span><span>{o}</span></button>;
          })}
        </div>
        {revealed && (
          <div className={`verdict ${picked === q.correct ? '' : 'no'}`} style={{ marginTop: 16 }}>
            <I as={picked === q.correct ? CircleCheck : CircleX} size={16} style={{ color: picked === q.correct ? 'var(--good)' : 'var(--bad)', marginTop: 1 }} />
            <div><b style={{ fontWeight: 600 }}>{picked === q.correct ? 'Correct' : `Answer: ${q.correct}`}</b><p className="t2" style={{ marginTop: 4 }}>{q.why}</p></div>
          </div>
        )}
        <div className="row between nowrap" style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--line-soft)' }}>
          {instant ? <span /> : <button className="btn btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}><I as={ArrowLeft} size={15} />Back</button>}
          <div className="row nowrap">
            {!instant && <button className="btn" onClick={() => setDone(true)}>Submit ({answered}/{qs.length})</button>}
            <button className="btn btn-primary" disabled={picked == null} onClick={next}>{i + 1 < qs.length ? 'Next' : 'Finish'}<I as={ArrowRight} size={15} /></button>
          </div>
        </div>
      </section>
    </div>
  );
}

function Results({ run, answers, onExit }) {
  const { qs, exam, mode } = run;
  const res = useMemo(() => {
    const areas = {};
    let correct = 0;
    qs.forEach((q, i) => {
      const ok = answers[i] === q.correct;
      if (ok) correct++;
      areas[q.area] = areas[q.area] || [0, 0];
      areas[q.area][1]++;
      if (ok) areas[q.area][0]++;
    });
    return { correct, areas };
  }, [qs, answers]);

  useEffect(() => {
    setState((s) => {
      const missed = { ...s.missed };
      qs.forEach((q, i) => {
        if (q.src === 'pi') return;
        if (answers[i] === q.correct) delete missed[q.id];
        else missed[q.id] = (missed[q.id] || 0) + 1;
      });
      return { ...s, missed, tests: [...s.tests, { date: today(), exam, mode, correct: res.correct, total: qs.length, areas: res.areas }] };
    });
    logActivity(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = Math.round((res.correct / qs.length) * 100);
  const wrong = qs.map((q, i) => [q, answers[i]]).filter(([q, a]) => a !== q.correct);
  const weak = Object.entries(res.areas).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const verdict = pct >= 80 ? 'Strong result. Push into your weakest areas next.' : pct >= 65 ? 'Solid base. Target the weakest areas below.' : 'Review the explanations below, then retake your missed questions.';
  return (
    <div className="stack-6">
      <PageHeader eyebrow={`${EXAMS[exam].name}${mode === 'pi' ? ' · PI drill' : mode === 'exam' ? ' · timed' : ''}`} title="Test results" sub={verdict}
        actions={<><button className="btn btn-primary" onClick={onExit}><I as={RotateCcw} size={14} />New test</button><a className="btn" href="#/flashcards"><I as={Layers} size={14} />Flashcards</a></>} />
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        <div className="kpi"><div className="top"><span>Score</span></div><div className="val"><b>{pct}%</b></div></div>
        <div className="kpi"><div className="top"><span>Correct</span></div><div className="val"><b>{res.correct}</b><span>of {qs.length}</span></div></div>
        <div className="kpi hide-m"><div className="top"><span>To review</span></div><div className="val"><b>{wrong.length}</b><span>questions</span></div></div>
      </div>
      <div className="grid-12">
        <div className="span-5">
          <Card title="By instructional area" className="fill" foot={<span className="xs t3">Biggest blueprint areas: {Object.entries(BLUEPRINT[exam] || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a).join(', ')}</span>}>
            <div className="stack-3">
              {weak.map(([a, [c, t]]) => (
                <div key={a}>
                  <div className="row between sm" style={{ marginBottom: 6 }}><span>{a}</span><span className="mono t3">{c}/{t}</span></div>
                  <Meter value={(c / t) * 100} accent={c / t < 0.5} />
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="span-7">
          <Card title="Review missed" meta={`${wrong.length}`} body={false} className="fill">
            {!wrong.length && <div className="card-body sm t3">Perfect score. Nothing to review.</div>}
            <div className="list">
              {wrong.map(([q, a], k) => (
                <div key={k} className="card-body stack-2">
                  <p className="sm" style={{ fontWeight: 500, whiteSpace: 'pre-wrap' }}>{q.q}</p>
                  <p className="xs"><span className="t3">Your answer </span><span style={{ color: 'var(--bad)' }}>{a ?? 'No answer'}</span></p>
                  <p className="xs"><span className="t3">Correct </span><span style={{ color: 'var(--good)' }}>{q.correct}</span></p>
                  <p className="xs t2">{q.why}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
