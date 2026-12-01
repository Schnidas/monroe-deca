// Tiny localStorage-backed store. Everything stays on the student's device.
import { useEffect, useState } from 'react';

const KEY = 'monroe-deca-v1';
const DEFAULT = {
  profile: { name: '', events: [] },
  tests: [], // {date, exam, mode, correct, total, areas:{area:[c,t]}}
  missed: {}, // questionId -> count
  cards: {}, // cardId -> {box, due}
  roleplays: [], // {date, id, event, score, notes}
  plan: null, // {event, target, start, sessions:[{date,type,title,done}]}
  activity: {}, // 'YYYY-MM-DD' -> count
  written: {}, // event -> {checked:{}, notes:{}}
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : structuredClone(DEFAULT);
  } catch {
    return structuredClone(DEFAULT);
  }
}

let state = load();
const subs = new Set();

export function getState() { return state; }
export function setState(fn) {
  state = typeof fn === 'function' ? fn(state) : { ...state, ...fn };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  subs.forEach((s) => s(state));
}
export function useStore() {
  const [s, set] = useState(state);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return s;
}

export const today = () => new Date().toLocaleDateString('en-CA');

export function logActivity(n = 1) {
  setState((s) => ({ ...s, activity: { ...s.activity, [today()]: (s.activity[today()] || 0) + n } }));
}

export function streak(activity) {
  let n = 0;
  const d = new Date();
  if (!activity[d.toLocaleDateString('en-CA')]) d.setDate(d.getDate() - 1);
  while (activity[d.toLocaleDateString('en-CA')]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `monroe-deca-progress-${today()}.json`;
  a.click();
}
export function importData(file) {
  return file.text().then((t) => { const d = JSON.parse(t); setState({ ...DEFAULT, ...d }); });
}
export function resetData() { setState(structuredClone(DEFAULT)); }

export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
// Whole calendar days from today (local) to an ISO date. Rolls over at midnight.
export const daysUntil = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000);
};
