import { useEffect, useState } from 'react';
import { CHAPTER } from './config.js';
import Home from './pages/Home.jsx';
import Events, { EventDetail } from './pages/Events.jsx';
import Test from './pages/Test.jsx';
import Flashcards from './pages/Flashcards.jsx';
import Roleplays, { RoleplayRun } from './pages/Roleplays.jsx';
import Written from './pages/Written.jsx';
import Plan from './pages/Plan.jsx';
import Pis from './pages/Pis.jsx';
import Chapter from './pages/Chapter.jsx';
import Progress from './pages/Progress.jsx';

const NAV = [
  ['', '⌂', 'Home'],
  ['events', '◎', 'Events'],
  ['test', '✎', 'Practice Tests'],
  ['flashcards', '❏', 'Flashcards'],
  ['roleplays', '☺', 'Role-plays'],
  ['written', '▤', 'Written Events'],
  ['plan', '▦', 'Study Plan'],
  ['pis', '☰', 'Performance Indicators'],
  ['progress', '↗', 'My Progress'],
  ['chapter', '★', 'Chapter Hub'],
];
const MOBILE = ['', 'test', 'flashcards', 'roleplays', 'plan'];

function useHash() {
  const get = () => window.location.hash.replace(/^#\/?/, '');
  const [h, setH] = useState(get());
  useEffect(() => {
    const on = () => { setH(get()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return h;
}

export default function App() {
  const hash = useHash();
  const [path, query] = hash.split('?');
  const parts = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  const top = parts[0];

  let page;
  if (top === 'events' && parts[1]) page = <EventDetail code={decodeURIComponent(parts[1])} />;
  else if (top === 'events') page = <Events />;
  else if (top === 'test') page = <Test params={params} />;
  else if (top === 'flashcards') page = <Flashcards params={params} />;
  else if (top === 'roleplays' && parts[1]) page = <RoleplayRun id={parts[1]} params={params} />;
  else if (top === 'roleplays') page = <Roleplays params={params} />;
  else if (top === 'written') page = <Written params={params} />;
  else if (top === 'plan') page = <Plan />;
  else if (top === 'pis') page = <Pis params={params} />;
  else if (top === 'chapter') page = <Chapter />;
  else if (top === 'progress') page = <Progress />;
  else page = <Home />;

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <div className="logo">M</div>
          <div><b>{CHAPTER.name}</b><span>{CHAPTER.school}</span></div>
        </div>
        <nav className="nav">
          {NAV.map(([p, i, l]) => (
            <a key={p} href={`#/${p}`} className={top === p ? 'on' : ''}><span className="ico">{i}</span>{l}</a>
          ))}
        </nav>
      </aside>
      <main className="main">
        <div key={hash}>{page}</div>
        <div className="foot">
          {CHAPTER.name} study hub, built by and for {CHAPTER.school} DECA members. Not affiliated with or endorsed by DECA Inc.
          Event names are used for identification only. Practice questions and role-plays are original study material, not official DECA content;
          always confirm details in the official <a href="https://www.deca.org/compete" target="_blank" rel="noreferrer">DECA guidelines</a>.
          Your progress is saved only in this browser.
        </div>
      </main>
      <nav className="mob">
        {NAV.filter(([p]) => MOBILE.includes(p)).map(([p, i, l]) => (
          <a key={p} href={`#/${p}`} className={top === p ? 'on' : ''}><span className="ico">{i}</span>{l.split(' ')[0]}</a>
        ))}
      </nav>
    </div>
  );
}
