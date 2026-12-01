import { useState } from 'react';
import { Search, Target } from 'lucide-react';
import { PI_LIST } from '../lib/bank.js';
import { EXAMS, OFFICIAL } from '../data/events.js';
import { I, PageHeader, Card, Ext, Seg } from '../components/ui.jsx';

const LISTS = { core: 'BA Core', mk: 'Marketing', fin: 'Finance', bma: 'Management', ent: 'Entrepreneurship', ht: 'Hospitality', pfl: 'PFL' };
const LEVEL = { PQ: 'Prerequisite', CS: 'Career sustaining', SP: 'Specialist', MN: 'Manager', ON: 'Owner' };
const PFL_AREAS = [
  ['Earning Income', 'Paychecks, taxes and withholding, benefits, and how education and skills affect earnings.'],
  ['Spending', 'Budgets, needs versus wants, comparison shopping and consumer protection.'],
  ['Saving', 'Emergency funds, savings accounts, interest and compounding, and saving goals.'],
  ['Investing', 'Risk and return, stocks, bonds, funds, diversification and retirement accounts.'],
  ['Managing Credit', 'Credit scores and reports, loans, credit cards, interest and responsible borrowing.'],
  ['Managing Risk', 'Insurance types, deductibles and premiums, identity theft and protecting assets.'],
];

export default function Pis({ params }) {
  const [list, setList] = useState(params.list && LISTS[params.list] ? params.list : 'core');
  const [area, setArea] = useState(params.area || '');
  const [q, setQ] = useState(params.q || '');
  const [lvl, setLvl] = useState('');
  const base = list === 'pfl' ? [] : list === 'core' ? PI_LIST.core : [...PI_LIST.core, ...PI_LIST[list]];
  const areas = [...new Set(base.map((p) => p.area))].sort();
  const rows = base.filter((p) => (!area || p.area === area) && (!lvl || p.level === lvl) && (!q || (p.pi + ' ' + p.code).toLowerCase().includes(q.toLowerCase())));
  const grouped = rows.reduce((a, p) => { (a[p.area] = a[p.area] || []).push(p); return a; }, {});

  return (
    <div className="stack-6">
      <PageHeader eyebrow="Practice" title="Performance indicators"
        sub="Every 2026–27 high school PI from DECA’s official lists. Role-play indicators and exam questions are drawn from these."
        actions={list !== 'pfl' && <><Ext href={OFFICIAL.piPdf[list]} className="btn">Official PDF</Ext><a className="btn btn-primary" href={`#/test?exam=${list}`}><I as={Target} size={14} />PI drill</a></>} />
      <Seg options={Object.entries(LISTS)} value={list} onChange={(k) => { setList(k); setArea(''); }} />

      {list === 'pfl' ? (
        <Card title="Personal Financial Literacy areas" meta="National Standards for Personal Financial Education" body={false} foot={<Ext href={OFFICIAL.piPdf.pfl}>Official PFL standards</Ext>}>
          <div className="list">{PFL_AREAS.map(([a, d]) => <div key={a} className="lrow" style={{ alignItems: 'flex-start' }}><div className="grow"><div style={{ fontWeight: 500 }}>{a}</div><div className="sm t2" style={{ marginTop: 2 }}>{d}</div></div></div>)}</div>
        </Card>
      ) : (
        <>
          <div className="row" style={{ gap: 12 }}>
            <div className="grow" style={{ position: 'relative', minWidth: 220 }}>
              <span style={{ position: 'absolute', left: 10, top: 9 }}><I as={Search} size={15} /></span>
              <input className="input" style={{ paddingLeft: 32 }} placeholder="Search indicators or codes" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <select className="select" style={{ width: 260 }} value={area} onChange={(e) => setArea(e.target.value)}><option value="">All instructional areas</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
            <select className="select" style={{ width: 200 }} value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option>{Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)}</select>
          </div>
          <p className="xs t3 mono">{rows.length.toLocaleString()} indicators{list !== 'core' ? ` · includes the BA Core used by every ${EXAMS[list].short} event` : ''}</p>
          {Object.entries(grouped).map(([a, ps]) => (
            <Card key={a} title={a} meta={`${ps.length}`} body={false}>
              <table className="table"><tbody>
                {ps.map((p, i) => <tr key={p.code + i}><td className="mono xs t3" style={{ width: 96 }}>{p.code}</td><td>{p.pi}</td><td className="r" style={{ width: 60 }}><span className="chip" title={LEVEL[p.level]}>{p.level}</span></td></tr>)}
              </tbody></table>
            </Card>
          ))}
          {!rows.length && <p className="t2">No indicators match.</p>}
        </>
      )}
      <p className="xs t3">Performance indicators © MBA Research and Curriculum Center, published by DECA Inc. for competitive event preparation.</p>
    </div>
  );
}
