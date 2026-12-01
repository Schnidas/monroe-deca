import { useEffect, useMemo, useState } from 'react';
import { EXAMS, BLUEPRINT } from '../data/events.js';
import { buildTest, piDrill, poolFor, qById } from '../lib/bank.js';
import { useStore, setState, logActivity, today, shuffle } from '../lib/store.js';

export default function Test({ params }) {
  const [run, setRun] = useState(null);
  if (run) return <Quiz key={run.key} run={run} onExit={() => setRun(null)} />;
  return <Setup params={params} onStart={setRun} />;
}

function Setup({ params, onStart }) {
  const s = useStore();
  const [exam, setExam] = useState(params.exam && EXAMS[params.exam] ? params.exam : 'core');
  const [mode, setMode] = useState('practice');
  const [n, setN] = useState(25);
  const [area, setArea] = useState('');
  const pool = poolFor(exam);
  const areas = [...new Set(pool.map((q) => q.area))].sort();
  const missedIds = Object.keys(s.missed).filter((id) => qById[id]);

  const start = () => {
    let qs;
    if (mode === 'pi') qs = piDrill(exam, n);
    else if (mode === 'missed') qs = shuffle(missedIds).slice(0, n).map((id) => ({ ...qById[id], options: shuffle(qById[id].options) }));
    else qs = buildTest(exam, n, { area: area || null });
    if (!qs.length) return;
    onStart({ key: Date.now(), exam, mode, qs, timed: mode === 'exam' ? Math.round(qs.length * 0.9 * 60) : 0 });
  };

  return (
    <div>
      <h1>Practice tests</h1>
      <p className="muted">Original questions mapped to DECA’s instructional areas and weighted by the 2026-27 exam blueprint. Use 1-4 to answer and Enter for next.</p>
      <div className="grid g2" style={{ marginTop: '1rem' }}>
        <div className="card stack">
          <div>
            <label>Exam</label>
            <select value={exam} onChange={(e) => { setExam(e.target.value); setArea(''); if (e.target.value === 'pfl' && mode === 'pi') setMode('practice'); }}>
              {Object.entries(EXAMS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
            </select>
            <p className="tiny muted">{exam === 'core' ? 'Used by all Principles events.' : exam === 'pfl' ? 'Personal Financial Literacy event.' : 'Cluster exams include Business Administration Core questions too.'} {pool.length} questions in this bank.</p>
          </div>
          <div>
            <label>Mode</label>
            <div className="tabs">
              {[['practice', 'Practice (instant feedback)'], ['exam', 'Timed exam'], ['pi', 'PI drill'], ['missed', `Missed questions (${missedIds.length})`]].filter(([k]) => !(k === 'pi' && exam === 'pfl')).map(([k, l]) => (
                <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>
              ))}
            </div>
            <p className="tiny muted">
              {mode === 'practice' && 'See the answer and explanation after every question.'}
              {mode === 'exam' && 'Like competition day: no feedback until the end, timer running.'}
              {mode === 'pi' && 'Name the instructional area for real DECA performance indicators. Builds the instinct you need in role-plays.'}
              {mode === 'missed' && 'Re-test questions you got wrong. They leave this list once you answer them right.'}
            </p>
          </div>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>Questions</label>
              <select value={n} onChange={(e) => setN(+e.target.value)}>{[10, 25, 50, 100].map((x) => <option key={x} value={x}>{x}</option>)}</select>
            </div>
            {(mode === 'practice' || mode === 'exam') && (
              <div style={{ flex: 2 }}>
                <label>Focus area (optional)</label>
                <select value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="">All areas (blueprint weighted)</option>
                  {areas.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            )}
          </div>
          <button className="btn primary" onClick={start} disabled={mode === 'missed' && !missedIds.length}>Start</button>
        </div>
        <History />
      </div>
    </div>
  );
}

function History() {
  const s = useStore();
  const recent = [...s.tests].reverse().slice(0, 8);
  return (
    <div className="card">
      <h2>Recent tests</h2>
      {!recent.length && <p className="muted">No tests yet. Your scores will show up here.</p>}
      <table><tbody>
        {recent.map((t, i) => (
          <tr key={i}><td>{t.date}</td><td>{EXAMS[t.exam]?.short}{t.mode === 'pi' ? ' PI drill' : t.mode === 'exam' ? ' (timed)' : ''}</td><td style={{ textAlign: 'right' }}><b>{Math.round((t.correct / t.total) * 100)}%</b> <span className="muted small">{t.correct}/{t.total}</span></td></tr>
        ))}
      </tbody></table>
    </div>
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
      if (done) return;
      if (['1', '2', '3', '4'].includes(e.key)) pick(q.options[+e.key - 1]);
      if (e.key === 'Enter' && picked != null) next();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (done) return <Results run={run} answers={answers} onExit={onExit} />;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (
    <div style={{ maxWidth: 760 }}>
      <div className="row between">
        <button className="btn sm ghost" onClick={onExit}>✕ Quit</button>
        <span className="muted small">Question {i + 1} of {qs.length}</span>
        {timed ? <span className="pill o count">⏱ {mm}:{ss}</span> : <span className="pill">{q.area}</span>}
      </div>
      <div className="bar" style={{ margin: '.8rem 0 1.2rem' }}><i style={{ width: `${((i + (picked != null ? 1 : 0)) / qs.length) * 100}%` }} /></div>
      <div className="card">
        <h2 style={{ whiteSpace: 'pre-wrap', fontWeight: 600 }}>{q.q}</h2>
        <div style={{ marginTop: '1rem' }}>
          {q.options.map((o, k) => {
            let cls = 'option';
            if (revealed && o === q.correct) cls += ' right';
            else if (revealed && o === picked) cls += ' wrong';
            else if (!instant && o === picked) cls += ' right';
            return <button key={o} className={cls} onClick={() => pick(o)} disabled={revealed}><span className="k">{'ABCD'[k]}</span>{o}</button>;
          })}
        </div>
        {revealed && (
          <div className="card" style={{ background: 'var(--panel2)', marginTop: '.6rem' }}>
            <b style={{ color: picked === q.correct ? 'var(--good)' : 'var(--bad)' }}>{picked === q.correct ? 'Correct.' : `Not quite. Answer: ${q.correct}`}</b>
            <p className="small">{q.why}</p>
          </div>
        )}
        <div className="row between" style={{ marginTop: '1rem' }}>
          <button className="btn ghost" disabled={i === 0 || instant} onClick={() => setI(i - 1)}>{instant ? '' : '← Back'}</button>
          {!instant && <button className="btn ghost" onClick={() => setDone(true)}>Submit test</button>}
          <button className="btn primary" disabled={picked == null} onClick={next}>{i + 1 < qs.length ? 'Next →' : 'Finish'}</button>
        </div>
      </div>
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
  return (
    <div>
      <div className="hero">
        <div className="muted">{EXAMS[exam].name}{mode === 'pi' ? ' · PI drill' : ''}</div>
        <h1 style={{ fontSize: '3rem' }}>{pct}%</h1>
        <p>{res.correct} of {qs.length} correct. {pct >= 80 ? 'Strong work. Push into the weak areas below.' : pct >= 65 ? 'Solid base. Target your weakest areas next.' : 'Keep going. Review the explanations and retake missed questions.'}</p>
        <div className="row"><button className="btn primary" onClick={onExit}>New test</button><a className="btn" href="#/flashcards">Study flashcards</a></div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>By instructional area</h2>
          {weak.map(([a, [c, t]]) => (
            <div key={a} style={{ margin: '.5rem 0' }}>
              <div className="row between small"><span>{a}</span><span className="muted">{c}/{t}</span></div>
              <div className="bar"><i style={{ width: `${(c / t) * 100}%`, background: c / t >= 0.7 ? 'var(--good)' : c / t >= 0.5 ? 'var(--warn)' : 'var(--bad)' }} /></div>
            </div>
          ))}
          <p className="tiny muted" style={{ marginTop: '.6rem' }}>Blueprint focus: {Object.entries(BLUEPRINT[exam] || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a).join(', ')}</p>
        </div>
        <div className="card">
          <h2>Review missed ({wrong.length})</h2>
          {!wrong.length && <p className="muted">Perfect score. Nothing to review.</p>}
          {wrong.map(([q, a], k) => (
            <div key={k} style={{ padding: '.6rem 0', borderBottom: '1px solid var(--line)' }}>
              <p className="small" style={{ whiteSpace: 'pre-wrap' }}><b>{q.q}</b></p>
              <p className="small" style={{ color: 'var(--bad)' }}>Your answer: {a ?? 'No answer'}</p>
              <p className="small" style={{ color: 'var(--good)' }}>Correct: {q.correct}</p>
              <p className="small muted">{q.why}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
