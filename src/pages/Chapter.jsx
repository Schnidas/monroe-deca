import { CHAPTER } from '../config.js';
import { OFFICIAL } from '../data/events.js';
import { daysUntil } from '../lib/store.js';

const TIPS = [
  ['Competition day', ['Business professional dress. Blazer, dress shirt or blouse, slacks or skirt, closed-toe shoes.', 'Bring a four-function calculator, pens and a watch. No phones in the event room.', 'Arrive at your event room 15 minutes early.', 'Eat breakfast. A 100-question exam on an empty stomach is rough.']],
  ['Exam strategy', ['Answer every question. There is no penalty for guessing.', 'Read all four options before choosing. Many questions have two “almost right” answers.', 'Flag hard questions and come back to them.', 'Watch for absolute words like “always” and “never.”']],
  ['Role-play basics', ['Shake hands, introduce yourself and use the judge’s title from the scenario.', 'Hit every PI by name. Each is worth 10 points.', 'Give a clear recommendation, not just ideas.', 'Thank the judge and leave any handout you created.']],
];

export default function Chapter() {
  return (
    <div>
      <h1>{CHAPTER.name} chapter hub</h1>
      <p className="muted">{CHAPTER.school} · {CHAPTER.city}</p>
      <div className="grid g2" style={{ marginTop: '1rem' }}>
        <div className="card">
          <h2>Key dates</h2>
          {CHAPTER.dates.map((d) => (
            <div key={d.id} style={{ padding: '.6rem 0', borderBottom: '1px solid var(--line)' }}>
              <div className="row between"><b>{d.label}</b><span className="pill o">{daysUntil(d.date) >= 0 ? `${daysUntil(d.date)} days` : 'Past'}</span></div>
              <div className="small muted">{new Date(d.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · {d.place}</div>
              <div className="tiny muted">{d.note}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Official resources</h2>
          {CHAPTER.links.map((l) => <div key={l.url} style={{ padding: '.35rem 0' }}><a href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a></div>)}
          <div style={{ padding: '.35rem 0' }}><a href={OFFICIAL.blueprint} target="_blank" rel="noreferrer">2026-27 exam blueprint ↗</a></div>
          <div style={{ padding: '.35rem 0' }}><a href={OFFICIAL.districtAreas} target="_blank" rel="noreferrer">District-level instructional areas ↗</a></div>
          <div style={{ padding: '.35rem 0' }}><a href={OFFICIAL.penalty} target="_blank" rel="noreferrer">Prepared event penalty checklist ↗</a></div>
          <h3 style={{ marginTop: '1rem' }}>Sample exams (DECA)</h3>
          <div className="row">{Object.entries(OFFICIAL.sampleExam).map(([k, u]) => <a key={k} className="btn sm" href={u} target="_blank" rel="noreferrer">{k.toUpperCase()}</a>)}</div>
        </div>
      </div>
      <div className="grid g3" style={{ marginTop: '1rem' }}>
        {TIPS.map(([t, items]) => (
          <div key={t} className="card"><h3>{t}</h3><ul className="small">{items.map((x) => <li key={x} style={{ marginBottom: '.3rem' }}>{x}</li>)}</ul></div>
        ))}
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>For officers</h2>
        <p className="small">Chapter name, competition dates and links live in <span className="kbd">src/config.js</span>. Questions, flashcards and role-plays live in <span className="kbd">src/data/</span>. Push a change to the GitHub repo and Vercel redeploys the site automatically.</p>
      </div>
    </div>
  );
}
