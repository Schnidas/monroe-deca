import { useEffect, useState } from 'react';
import { House, CalendarDays, TrendingUp, ClipboardCheck, Layers, MessagesSquare, FileText, ListChecks, LayoutGrid, School, Search, Ellipsis, X } from 'lucide-react';
import { CHAPTER } from './config.js';
import { EVENTS } from './data/events.js';
import { ROLEPLAYS } from './data/roleplays.js';
import { counts } from './lib/bank.js';
import { useStore } from './lib/store.js';
import { I, CommandPalette } from './components/ui.jsx';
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

export const NAV = [
  { group: 'Overview', items: [['', House, 'Home'], ['plan', CalendarDays, 'Study Plan'], ['progress', TrendingUp, 'My Progress']] },
  { group: 'Practice', items: [['test', ClipboardCheck, 'Practice Tests'], ['flashcards', Layers, 'Flashcards'], ['roleplays', MessagesSquare, 'Role-plays'], ['written', FileText, 'Written Events'], ['pis', ListChecks, 'Performance Indicators']] },
  { group: 'Chapter', items: [['events', LayoutGrid, 'Events'], ['chapter', School, 'Chapter Hub']] },
];
const PAGES = NAV.flatMap((g) => g.items.map(([path, icon, label]) => ({ path, icon, label })));
const TABS = [['', House, 'Home'], ['test', ClipboardCheck, 'Tests'], ['flashcards', Layers, 'Cards'], ['roleplays', MessagesSquare, 'Role-plays']];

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

function NavList({ top, onNavigate }) {
  return NAV.map((g) => (
    <div className="navgroup" key={g.group}>
      <span className="label">{g.group}</span>
      {g.items.map(([p, icon, l]) => (
        <a key={p} href={`#/${p}`} onClick={onNavigate} className={`navlink ${top === p ? 'on' : ''}`} aria-current={top === p ? 'page' : undefined}><I as={icon} />{l}</a>
      ))}
    </div>
  ));
}

function ProfilePill({ name, initials, style }) {
  return (
    <a className="profile-pill" href="#/?setup=1" style={style}>
      <div className="avatar">{initials}</div>
      <div className="who">
        <b>{name || 'Guest member'}</b>
        <span>{name ? <><span className="dot ok" />Saved on this device</> : 'Set up profile'}</span>
      </div>
    </a>
  );
}

export default function App() {
  const s = useStore();
  const hash = useHash();
  const [path, query] = hash.split('?');
  const parts = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  const top = parts[0];
  const [palette, setPalette] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => { setDrawer(false); }, [hash]);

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
  else page = <Home params={params} />;

  const c = counts();
  const name = s.profile.name;
  const initials = name ? name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() : 'G';
  const tabActive = TABS.some(([p]) => p === top);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="lockup"><div className="mark">M</div><div><b>{CHAPTER.name}</b><span>{CHAPTER.school}</span></div></div>
        <button className="search-trigger" onClick={() => setPalette(true)}><I as={Search} size={14} />Search events, PIs<span className="kbd">{isMac ? '⌘K' : 'Ctrl K'}</span></button>
        <nav><NavList top={top} /></nav>
        <ProfilePill name={name} initials={initials} style={{ marginTop: 'auto' }} />
      </aside>

      <div className="workspace">
        <div className="mobile-top noprint">
          <div className="mark">M</div><b>{CHAPTER.name}</b>
          <button className="btn btn-icon btn-ghost" aria-label="Search" onClick={() => setPalette(true)}><I as={Search} /></button>
        </div>
        <main className="container">
          <div key={hash}>{page}</div>
          <div className="libstats">
            <span>{EVENTS.length} events · {c.questions} questions · {ROLEPLAYS.length} role-plays + unlimited drills · {c.pis.toLocaleString()} PIs</span>
            <span>2026–27 season</span>
          </div>
          <p className="legal">
            {CHAPTER.name} study hub, built by and for {CHAPTER.school} DECA members. Not affiliated with or endorsed by DECA Inc.; event names are used for identification only.
            Practice questions and role-plays are original study material, not official DECA content. Always confirm details in the official{' '}
            <a className="link-inline" href="https://www.deca.org/compete" target="_blank" rel="noreferrer">DECA guidelines</a>. Progress is saved only in this browser.
          </p>
        </main>
      </div>

      <nav className="tabbar noprint" aria-label="Primary">
        {TABS.map(([p, icon, l]) => <a key={p} href={`#/${p}`} className={top === p && !drawer ? 'on' : ''}><I as={icon} size={18} />{l}</a>)}
        <button className={!tabActive || drawer ? 'on' : ''} onClick={() => setDrawer(true)}><I as={Ellipsis} size={18} />More</button>
      </nav>
      {drawer && (
        <div className="drawer" onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
          <div className="sheet">
            <div className="grabber" />
            <div className="row between" style={{ marginBottom: 8 }}><span className="label">All pages</span><button className="btn btn-icon btn-ghost btn-sm" aria-label="Close" onClick={() => setDrawer(false)}><I as={X} /></button></div>
            <NavList top={top} onNavigate={() => setDrawer(false)} />
            <ProfilePill name={name} initials={initials} style={{ marginTop: 18 }} />
          </div>
        </div>
      )}
      <CommandPalette open={palette} onClose={() => setPalette(false)} pages={PAGES} />
    </div>
  );
}
