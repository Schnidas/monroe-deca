import { CHAPTER } from '../config.js';
import { OFFICIAL } from '../data/events.js';
import { daysUntil } from '../lib/store.js';
import { PageHeader, Card, Ext } from '../components/ui.jsx';

const TIPS = [
  ['Competition day', ['Business professional dress: blazer, dress shirt or blouse, slacks or skirt, closed-toe shoes.', 'Bring a four-function calculator, pens and a watch. Phones stay out of the event room.', 'Arrive at your event room 15 minutes early.', 'Eat breakfast. A 100-question exam on an empty stomach is rough.']],
  ['Exam strategy', ['Answer every question. There is no penalty for guessing.', 'Read all four options before choosing. Many questions have two almost-right answers.', 'Flag hard questions and come back to them.', 'Watch for absolute words like always and never.']],
  ['Role-play basics', ['Shake hands, introduce yourself and use the judge’s title from the scenario.', 'Name every performance indicator as you cover it. Each is worth 10 points.', 'Give a clear recommendation, not just a list of ideas.', 'Thank the judge and leave any handout you created.']],
];

export default function Chapter() {
  return (
    <div className="stack-6">
      <PageHeader eyebrow="Chapter" title="Chapter hub" sub={`${CHAPTER.school} · ${CHAPTER.city}`} />
      <div className="grid-12">
        <div className="span-7">
          <Card title="Key dates" body={false} className="fill">
            <div className="list">
              {CHAPTER.dates.map((d) => {
                const n = daysUntil(d.date);
                return (
                  <div key={d.id} className="lrow">
                    <div className="mono xs t3" style={{ width: 92, flex: 'none' }}>{new Date(d.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    <div className="grow"><div style={{ fontWeight: 500 }}>{d.label}</div><div className="xs t3">{d.place}</div></div>
                    <span className={`chip ${n >= 0 && n <= 45 ? 'accent' : ''}`}>{n >= 0 ? `${n}d` : 'past'}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
        <div className="span-5">
          <Card title="Official resources" className="fill">
            <div className="stack-2">
              {CHAPTER.links.map((l) => <div key={l.url}><Ext href={l.url} className="link-quiet sm row nowrap">{l.label}</Ext></div>)}
              <div><Ext href={OFFICIAL.blueprint} className="link-quiet sm row nowrap">2026–27 exam blueprint</Ext></div>
              <div><Ext href={OFFICIAL.districtAreas} className="link-quiet sm row nowrap">District-level instructional areas</Ext></div>
              <div><Ext href={OFFICIAL.penalty} className="link-quiet sm row nowrap">Prepared event penalty checklist</Ext></div>
            </div>
            <div className="divider" style={{ margin: '16px 0' }} />
            <span className="label">DECA sample exams</span>
            <div className="row" style={{ marginTop: 8 }}>{Object.entries(OFFICIAL.sampleExam).map(([k, u]) => <Ext key={k} href={u}>{k.toUpperCase()}</Ext>)}</div>
          </Card>
        </div>
      </div>
      <div className="grid cols-3">
        {TIPS.map(([t, items]) => <Card key={t} title={t} className="fill"><ul className="sm t2">{items.map((x) => <li key={x}>{x}</li>)}</ul></Card>)}
      </div>
      <Card title="For officers">
        <p className="sm t2">Chapter name, competition dates and links live in <span className="kbd">src/config.js</span>. Questions, flashcards and role-plays live in <span className="kbd">src/data/</span>. Push a change to the GitHub repo and Vercel redeploys the site automatically.</p>
      </Card>
    </div>
  );
}
