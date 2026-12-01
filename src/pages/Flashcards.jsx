import { useEffect, useMemo, useState } from 'react';
import { DECKS } from '../data/flashcards.js';
import { QUESTIONS } from '../lib/bank.js';
import { EXAMS } from '../data/events.js';
import { useStore, setState, shuffle, logActivity, today } from '../lib/store.js';

const qDecks = Object.fromEntries(Object.entries(QUESTIONS).map(([k, arr]) => [`Q&A: ${EXAMS[k].short}`, arr.map((q) => [q.q, `${q.correct}\n\n${q.why}`, q.id])]));
const ALL = {
  ...Object.fromEntries(Object.entries(DECKS).map(([k, arr]) => [k, arr.map(([f, b]) => [f, b, `${k}:${f}`])])),
  ...qDecks,
};
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const BOX_DAYS = [0, 1, 3, 7, 14];

export default function Flashcards({ params }) {
  const s = useStore();
  const [deck, setDeck] = useState(params.deck && ALL[params.deck] ? params.deck : null);
  const [mode, setMode] = useState('due');
  if (!deck) {
    return (
      <div>
        <h1>Flashcards</h1>
        <p className="muted">Spaced repetition: cards you know come back less often, cards you miss come back tomorrow. Space to flip, → if you knew it, ← if you are still learning.</p>
        <div className="tabs" style={{ marginTop: '1rem' }}>
          <button className={mode === 'due' ? 'on' : ''} onClick={() => setMode('due')}>Due + new cards</button>
          <button className={mode === 'all' ? 'on' : ''} onClick={() => setMode('all')}>Whole deck</button>
        </div>
        <div className="grid g3">
          {Object.entries(ALL).map(([name, cards]) => {
            const known = cards.filter((c) => (s.cards[c[2]]?.box || 0) >= 3).length;
            const due = cards.filter((c) => !s.cards[c[2]] || s.cards[c[2]].due <= today()).length;
            return (
              <button key={name} className="card" style={{ textAlign: 'left', color: 'inherit' }} onClick={() => setDeck(name)}>
                <h3>{name}</h3>
                <p className="small muted">{cards.length} cards · {due} due · {known} mastered</p>
                <div className="bar" style={{ marginTop: '.5rem' }}><i style={{ width: `${(known / cards.length) * 100}%` }} /></div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return <Study key={deck + mode} name={deck} cards={ALL[deck]} mode={mode} onExit={() => setDeck(null)} />;
}

function Study({ name, cards, mode, onExit }) {
  const s = useStore();
  const queue = useMemo(() => {
    const pool = mode === 'due' ? cards.filter((c) => !s.cards[c[2]] || s.cards[c[2]].due <= today()) : cards;
    return shuffle(pool.length ? pool : cards);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [stats, setStats] = useState({ know: 0, learn: 0 });
  const card = queue[i];

  const grade = (ok) => {
    setState((st) => {
      const cur = st.cards[card[2]] || { box: 0 };
      const box = ok ? Math.min(4, cur.box + 1) : 0;
      return { ...st, cards: { ...st.cards, [card[2]]: { box, due: addDays(BOX_DAYS[box] || 1) } } };
    });
    setStats((x) => ({ ...x, [ok ? 'know' : 'learn']: x[ok ? 'know' : 'learn'] + 1 }));
    if ((i + 1) % 10 === 0) logActivity(1);
    setFlip(false);
    setI(i + 1);
  };

  useEffect(() => {
    const k = (e) => {
      if (!card) return;
      if (e.key === ' ') { e.preventDefault(); setFlip((f) => !f); }
      if (e.key === 'ArrowRight' && flip) grade(true);
      if (e.key === 'ArrowLeft' && flip) grade(false);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const finished = !card;
  useEffect(() => { if (finished && i > 0) logActivity(1); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!card) {
    return (
      <div className="hero">
        <h1>Deck complete</h1>
        <p>{stats.know} known · {stats.learn} still learning. Missed cards come back tomorrow.</p>
        <div className="row"><button className="btn primary" onClick={onExit}>Back to decks</button></div>
      </div>
    );
  }
  return (
    <div style={{ maxWidth: 680 }}>
      <div className="row between">
        <button className="btn sm ghost" onClick={onExit}>← Decks</button>
        <span className="muted small">{name} · {i + 1}/{queue.length}</span>
        <span className="small"><span style={{ color: 'var(--good)' }}>{stats.know}✓</span> <span style={{ color: 'var(--bad)' }}>{stats.learn}✗</span></span>
      </div>
      <div className={`flash ${flip ? 'flip' : ''}`} style={{ marginTop: '1rem' }} onClick={() => setFlip(!flip)}>
        <div className="inner">
          <div className="face"><div style={{ whiteSpace: 'pre-wrap' }}>{card[0]}<div className="tiny muted" style={{ marginTop: '1rem' }}>tap or press space to flip</div></div></div>
          <div className="face back"><div style={{ whiteSpace: 'pre-wrap' }}>{card[1]}</div></div>
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
        <button className="btn" disabled={!flip} onClick={() => grade(false)}>← Still learning</button>
        <button className="btn primary" disabled={!flip} onClick={() => grade(true)}>Knew it →</button>
      </div>
    </div>
  );
}
