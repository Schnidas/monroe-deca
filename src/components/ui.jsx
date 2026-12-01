import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowLeft, Check, ChevronDown, ExternalLink, Search, X, CornerDownLeft, FileText, Layers, BookOpen, Hash } from 'lucide-react';
import { EVENTS, CATEGORIES, CLUSTERS } from '../data/events.js';
import { ROLEPLAYS } from '../data/roleplays.js';
import { PI_LIST } from '../lib/bank.js';

export const I = ({ as: Icon, size = 16, className = '', ...p }) => <Icon size={size} strokeWidth={1.5} className={`ico ${className}`} {...p} />;

export function PageHeader({ eyebrow, title, sub, actions, back, dot }) {
  return (
    <header className="page-head">
      <div className="grow">
        {back && <a className="back" href={back[0]}><I as={ArrowLeft} size={14} />{back[1]}</a>}
        {eyebrow && <div className="eyebrow">{dot && <span className="dot accent" />}{eyebrow}</div>}
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </header>
  );
}

export function Card({ title, meta, actions, children, body = true, className = '', foot }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-head">
          <div className="row nowrap" style={{ gap: 10, minWidth: 0 }}>
            {typeof title === 'string' ? <h2>{title}</h2> : title}
            {meta && <span className="meta">{meta}</span>}
          </div>
          {actions && <div className="row nowrap">{actions}</div>}
        </div>
      )}
      {body ? <div className="card-body">{children}</div> : children}
      {foot && <div className="card-foot">{foot}</div>}
    </section>
  );
}

export const Ext = ({ href, children, className = 'btn btn-sm' }) => (
  <a className={className} href={href} target="_blank" rel="noreferrer">{children}<I as={ExternalLink} size={13} /></a>
);

export const Cluster = ({ k }) => <span className="tag"><span className="swatch" style={{ background: CLUSTERS[k].color }} />{CLUSTERS[k].name}</span>;

export function Seg({ options, value, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}

export function Meter({ value, accent }) {
  return <div className={`meter ${accent ? 'accent' : ''}`}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

function useOutside(ref, on, fn) {
  useEffect(() => {
    if (!on) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) fn(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
}

// Searchable multi-select of all events, grouped by DECA category. onChange receives an updater function.
export function EventPicker({ value, onChange, filter = () => true, placeholder = 'Select your DECA events' }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef();
  useOutside(ref, open, () => setOpen(false));
  const list = EVENTS.filter(filter).filter((e) => !q || (e.code + ' ' + e.name).toLowerCase().includes(q.toLowerCase()));
  const toggle = (c) => onChange((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]));
  return (
    <div className="combo" ref={ref}>
      <button type="button" className={`combo-trigger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
        <I as={Search} size={14} />
        <span className="grow">{value.length ? <span className="count">{value.length} selected</span> : placeholder}</span>
        <I as={ChevronDown} size={14} />
      </button>
      {open && (
        <div className="popover">
          <div className="search"><I as={Search} size={14} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or code" /></div>
          <div className="scroll">
            {CATEGORIES.map((cat) => {
              const items = list.filter((e) => e.cat === cat);
              if (!items.length) return null;
              return (
                <div key={cat}>
                  <div className="grp label">{cat}</div>
                  {items.map((e) => (
                    <button key={e.code} type="button" className="opt" onClick={() => toggle(e.code)}>
                      <span className="code">{e.code}</span><span className="grow">{e.name}</span>
                      {value.includes(e.code) && <I as={Check} size={14} className="check" />}
                    </button>
                  ))}
                </div>
              );
            })}
            {!list.length && <div className="opt t3">No events match</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export const CodeChip = ({ code, onRemove }) => (
  <span className="chip">{code}{onRemove && <button type="button" aria-label={`Remove ${code}`} onClick={onRemove}><I as={X} size={12} /></button>}</span>
);

// Command palette: pages, events, role-plays and performance indicators.
const PI_INDEX = Object.entries(PI_LIST).flatMap(([list, arr]) => arr.map((p) => ({ ...p, list })));
export function CommandPalette({ open, onClose, pages }) {
  const [q, setQ] = useState('');
  const [hl, setHl] = useState(0);
  useEffect(() => { if (open) { setQ(''); setHl(0); } }, [open]);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const pg = pages.filter((p) => !s || p.label.toLowerCase().includes(s)).map((p) => ({ group: 'Pages', icon: p.icon, title: p.label, href: `#/${p.path}` }));
    if (!s) return pg;
    const ev = EVENTS.filter((e) => (e.code + ' ' + e.name).toLowerCase().includes(s)).slice(0, 8).map((e) => ({ group: 'Events', icon: Layers, title: e.name, meta: e.code, href: `#/events/${e.code}` }));
    const rp = ROLEPLAYS.filter((r) => (r.area + ' ' + r.situation + ' ' + r.events.join(' ')).toLowerCase().includes(s)).slice(0, 5).map((r) => ({ group: 'Role-plays', icon: BookOpen, title: `${r.events[0]} · ${r.area}`, meta: r.role, href: `#/roleplays/${r.id}` }));
    const pi = s.length < 3 ? [] : PI_INDEX.filter((p) => (p.pi + ' ' + p.code).toLowerCase().includes(s)).slice(0, 8).map((p) => ({ group: 'Performance indicators', icon: Hash, title: p.pi, meta: p.code, href: `#/pis?list=${p.list}&q=${encodeURIComponent(p.code)}` }));
    return [...pg, ...ev, ...rp, ...pi];
  }, [q, pages]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setHl((h) => Math.min(results.length - 1, h + 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setHl((h) => Math.max(0, h - 1)); }
      if (e.key === 'Enter' && results[hl]) { window.location.hash = results[hl].href; onClose(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!open) return null;
  let last = null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette popover" style={{ position: 'static' }} role="dialog" aria-label="Search">
        <div className="search"><I as={Search} /><input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setHl(0); }} placeholder="Search events, role-plays, PIs, pages" /><span className="kbd">esc</span></div>
        <div className="scroll">
          {results.map((r, i) => {
            const head = r.group !== last ? <div className="grp label" key={'g' + i}>{r.group}</div> : null;
            last = r.group;
            return [head, (
              <a key={i} href={r.href} className={`opt ${i === hl ? 'hl' : ''}`} onMouseEnter={() => setHl(i)} onClick={onClose}>
                <I as={r.icon || FileText} size={15} /><span className="pt">{r.title}</span>{r.meta && <span className="meta mono">{r.meta}</span>}
              </a>
            )];
          })}
          {!results.length && <div className="opt t3">No results for “{q}”</div>}
        </div>
        <div className="foot"><span className="row nowrap" style={{ gap: 6 }}><span className="kbd"><I as={ArrowUp} size={11} /></span><span className="kbd"><I as={ArrowDown} size={11} /></span>navigate</span><span className="row nowrap" style={{ gap: 6 }}><I as={CornerDownLeft} size={13} />open</span></div>
      </div>
    </div>
  );
}
