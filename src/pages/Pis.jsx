import { useState } from 'react';
import { PI_LIST } from '../lib/bank.js';
import { EXAMS, OFFICIAL } from '../data/events.js';

const LISTS = { core: 'Business Administration Core', mk: 'Marketing', fin: 'Finance', bma: 'Business Management & Administration', ent: 'Entrepreneurship', ht: 'Hospitality & Tourism', pfl: 'Personal Financial Literacy' };
const LEVEL = { PQ: 'Prerequisite', CS: 'Career sustaining', SP: 'Specialist', MN: 'Manager', ON: 'Owner' };
const PFL_AREAS = [
  ['Earning Income', 'Paychecks, taxes and withholding, benefits, and how education and skills affect earnings.'],
  ['Spending', 'Budgets, needs vs. wants, comparison shopping, and protecting yourself as a consumer.'],
  ['Saving', 'Emergency funds, savings accounts, interest and compounding, and saving goals.'],
  ['Investing', 'Risk and return, stocks, bonds, funds, diversification and retirement accounts.'],
  ['Managing Credit', 'Credit scores and reports, loans, credit cards, interest and responsible borrowing.'],
  ['Managing Risk', 'Insurance types, deductibles and premiums, identity theft and protecting assets.'],
];

export default function Pis({ params }) {
  const [list, setList] = useState(params.list && LISTS[params.list] ? params.list : 'core');
  const [area, setArea] = useState(params.area || '');
  const [q, setQ] = useState('');
  const [lvl, setLvl] = useState('');
  const base = list === 'pfl' ? [] : list === 'core' ? PI_LIST.core : [...PI_LIST.core, ...PI_LIST[list]];
  const areas = [...new Set(base.map((p) => p.area))].sort();
  const rows = base.filter((p) => (!area || p.area === area) && (!lvl || p.level === lvl) && (!q || (p.pi + p.code).toLowerCase().includes(q.toLowerCase())));
  const grouped = rows.reduce((a, p) => { (a[p.area] = a[p.area] || []).push(p); return a; }, {});

  return (
    <div>
      <h1>Performance indicators</h1>
      <p className="muted">Every 2026-27 high school PI from DECA’s official lists. Role-play PIs and exam questions are pulled from these. Search them, filter by instructional area, and quiz yourself with the PI drill on the Practice Tests page.</p>
      <div className="tabs" style={{ marginTop: '1rem' }}>{Object.entries(LISTS).map(([k, v]) => <button key={k} className={list === k ? 'on' : ''} onClick={() => { setList(k); setArea(''); }}>{v}</button>)}</div>
      {list === 'pfl' ? (
        <div className="card">
          <h2>Personal Financial Literacy areas</h2>
          <p className="small muted">PFL uses the National Standards for Personal Financial Education.</p>
          {PFL_AREAS.map(([a, d]) => <div key={a} style={{ padding: '.5rem 0', borderBottom: '1px solid var(--line)' }}><b>{a}</b><p className="small muted">{d}</p></div>)}
          <a className="btn" href={OFFICIAL.piPdf.pfl} target="_blank" rel="noreferrer">Official PFL standards PDF ↗</a>
        </div>
      ) : (
        <>
          <div className="row" style={{ marginBottom: '1rem' }}>
            <input style={{ maxWidth: 300 }} placeholder="Search PIs or codes…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select style={{ maxWidth: 260 }} value={area} onChange={(e) => setArea(e.target.value)}><option value="">All instructional areas</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
            <select style={{ maxWidth: 200 }} value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option>{Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)}</select>
            <a className="btn" href={OFFICIAL.piPdf[list]} target="_blank" rel="noreferrer">Official PDF ↗</a>
            <a className="btn primary" href={`#/test?exam=${list}`}>PI drill</a>
          </div>
          <p className="small muted">{rows.length.toLocaleString()} indicators{list !== 'core' ? ` (includes the Business Administration Core that every ${EXAMS[list].short} event uses)` : ''}.</p>
          {Object.entries(grouped).map(([a, ps]) => (
            <div key={a} className="card">
              <div className="row between"><h3>{a}</h3><span className="pill">{ps.length}</span></div>
              <table><tbody>{ps.map((p, i) => <tr key={p.code + i}><td style={{ width: 90 }} className="small muted">{p.code}</td><td className="small">{p.pi}</td><td style={{ width: 40 }}><span className="pill" title={LEVEL[p.level]}>{p.level}</span></td></tr>)}</tbody></table>
            </div>
          ))}
        </>
      )}
      <p className="tiny muted">Performance indicators © MBA Research and Curriculum Center, published by DECA Inc. for competitive event preparation.</p>
    </div>
  );
}
