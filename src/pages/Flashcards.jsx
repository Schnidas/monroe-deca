import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, RotateCcw, Repeat } from 'lucide-react';
import { DECKS } from '../data/flashcards.js';
import { QUESTIONS } from '../lib/bank.js';
import { EXAMS } from '../data/events.js';
import { useStore, setState, shuffle, logActivity, today } from '../lib/store.js';
import { I, PageHeader, Seg, Meter } from '../components/ui.jsx';

const GLOSSARY = Object.fromEntries(Object.entries(DECKS).map(([k, arr]) => [k, arr.map(([f, b]) => [f, b, `${k}:${f}`])]));
const QDECKS = Object.fromEntries(Object.entries(QUESTIONS).map(([k, arr]) => [`${EXAMS[k].short} questions`, arr.map((q) => [q.q, `${q.correct}\n\n${q.why}`, q.id, true])]));
const ALL = { ...GLOSSARY, ...QDECKS };
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const BOX_DAYS = [0, 1, 3, 7, 14];

export default function Flashcards({ params }) {
  const s = useStore();
  const [deck, setDeck] = useState(params.deck && ALL[params.deck] ? params.deck : null);
  const [mode, setMode] = useState('due');
  if (deck) return <Study key={deck + mode} name={deck} cards={ALL[deck]} mode={mode} onExit={() => setDeck(null)} />;

  const Group = ({ title, decks }) => (
    <section className="stack-3">
      <span className="label">{title}</span>
      <div className="grid cols-3 gap-4">
        {Object.entries(decks).map(([name, cards]) => {
          const known = cards.filter((c) => (s.cards[c[2]]?.box || 0) >= 3).length;
          const due = cards.filter((c) => !s.cards[c[2]] || s.cards[c[2]].due <= today()).length;
          return (
            <button key={name} className="ecard" style={{ textAlign: 'left' }} onClick={() => setDeck(name)}>
              <div className="name">{name}</div>
              <div className="row xs t3 mono" style={{ gap: 12 }}><span>{cards.length} cards</span><span>{due} due</span><span>{known} mastered</span></div>
              <div style={{ marginTop: 'auto', paddingTop: 6 }}><Meter value={(known / cards.length) * 100} accent /></div>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="stack-6">
      <PageHeader eyebrow="Practice" title="Flashcards" sub="Spaced repetition: cards you know come back less often, cards you miss come back tomorrow. Space flips, right arrow means you knew it, left means still learning."
        actions={<Seg options={[['due', 'Due and new'], ['all', 'Whole deck']]} value={mode} onChange={setMode} />} />
      <Group title="Glossary decks" decks={GLOSSARY} />
      <Group title="Practice question decks" decks={QDECKS} />
    </div>
  );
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
      <div className="stack-6">
        <PageHeader back={['#/flashcards', 'Decks']} eyebrow={name} title="Deck complete" sub={`${stats.know} known, ${stats.learn} still learning. Missed cards come back tomorrow.`}
          actions={<button className="btn btn-primary" onClick={onExit}>Back to decks</button>} />
      </div>
    );
  }
  const [front, back, , isQ] = card;
  const [answer, ...rest] = back.split('\n\n');
  return (
    <div className="stack-4" style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="row between nowrap">
        <button className="btn btn-sm btn-ghost" onClick={onExit}><I as={ArrowLeft} size={14} />Decks</button>
        <span className="mono xs t2">{name} · {i + 1}/{queue.length}</span>
        <span className="mono xs"><span style={{ color: 'var(--good)' }}>{stats.know}</span><span className="t3"> / </span><span style={{ color: 'var(--bad)' }}>{stats.learn}</span></span>
      </div>
      <Meter value={(i / queue.length) * 100} accent />
      <button className={`flash ${flip ? 'back' : ''}`} onClick={() => setFlip(!flip)} aria-label="Flip card">
        <span className="side label">{flip ? (isQ ? 'Answer' : 'Definition') : isQ ? 'Question' : 'Term'}</span>
        <div className="face">{flip ? (isQ ? <><b>{answer}</b>{rest.join('\n\n')}</> : back) : front}</div>
      </button>
      <div className="row" style={{ justifyContent: 'center' }}>
        {!flip ? <button className="btn" onClick={() => setFlip(true)}><I as={Repeat} size={14} />Flip<span className="kbd" style={{ marginLeft: 4 }}>space</span></button> : (
          <>
            <button className="btn" onClick={() => grade(false)}><I as={RotateCcw} size={14} />Still learning</button>
            <button className="btn btn-primary" onClick={() => grade(true)}><I as={Check} size={14} />Knew it</button>
          </>
        )}
      </div>
    </div>
  );
}
