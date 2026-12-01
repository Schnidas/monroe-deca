import CORE from '../data/q_core.js';
import * as CL from '../data/q_cluster.js';
import PIS from '../data/pis.json';
import { BLUEPRINT } from '../data/events.js';
import { shuffle } from './store.js';

const mk = (prefix) => (r, i) => ({ id: `${prefix}-${i}`, area: r[0], q: r[1], correct: r[2][0], options: r[2], why: r[3], src: prefix });

export const QUESTIONS = {
  core: CORE.map(mk('core')),
  mk: CL.mk.map(mk('mk')),
  fin: CL.fin.map(mk('fin')),
  bma: CL.bma.map(mk('bma')),
  ent: CL.ent.map(mk('ent')),
  ht: CL.ht.map(mk('ht')),
  pfl: CL.pfl.map(mk('pfl')),
};
export const ALL_QUESTIONS = Object.values(QUESTIONS).flat();
export const qById = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));

export function poolFor(exam) {
  if (exam === 'core') return QUESTIONS.core;
  if (exam === 'pfl') return QUESTIONS.pfl;
  return [...QUESTIONS[exam], ...QUESTIONS.core];
}

// Blueprint-weighted sample: areas that carry more exam items show up more often.
export function buildTest(exam, n, { area = null, onlyIds = null } = {}) {
  let pool = poolFor(exam);
  if (onlyIds) pool = ALL_QUESTIONS.filter((q) => onlyIds.includes(q.id));
  if (area) pool = pool.filter((q) => q.area === area);
  const bp = BLUEPRINT[exam] || {};
  const perArea = {};
  pool.forEach((q) => { perArea[q.area] = (perArea[q.area] || 0) + 1; });
  const keyed = pool.map((q) => {
    const w = ((bp[q.area] || 2) / perArea[q.area]) + 0.05;
    return [Math.pow(Math.random(), 1 / w), q];
  });
  keyed.sort((a, b) => b[0] - a[0]);
  return keyed.slice(0, n).map(([, q]) => ({ ...q, options: shuffle(q.options) }));
}

// Performance-indicator drill: name the instructional area for a real DECA PI.
export const PI_LIST = Object.fromEntries(Object.entries(PIS).map(([k, arr]) => [k, arr.map(([area, pi, code, level]) => ({ area, pi, code, level }))]));
export function piDrill(exam, n) {
  const key = exam === 'pfl' ? 'core' : exam;
  const list = key === 'core' ? PI_LIST.core : [...PI_LIST.core, ...PI_LIST[key]];
  const areas = [...new Set(list.map((p) => p.area))];
  return shuffle(list).slice(0, n).map((p, i) => {
    const wrong = shuffle(areas.filter((a) => a !== p.area)).slice(0, 3);
    return { id: `pi-${p.code}-${i}`, area: p.area, q: `Which instructional area does this performance indicator belong to?\n“${p.pi}” (${p.code})`, correct: p.area, options: shuffle([p.area, ...wrong]), why: `${p.code.split(':')[0]} codes belong to ${p.area}. Level: ${p.level}.`, src: 'pi' };
  });
}

export const counts = () => ({
  questions: ALL_QUESTIONS.length,
  pis: Object.values(PIS).reduce((a, b) => a + b.length, 0),
});
