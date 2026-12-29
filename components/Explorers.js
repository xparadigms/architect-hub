'use client';
import { useMemo, useState } from 'react';
import { ArchitectCard, BuildingCard } from './Cards';

function Chips({ label, options, value, onChange }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      <span className="chips-label">{label}</span>
      {['All', ...options].map((o) => (
        <button key={o} type="button" className={value === o ? 'chip on' : 'chip'} aria-pressed={value === o} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function BuildingsExplorer({ items }) {
  const [q, setQ] = useState('');
  const [era, setEra] = useState('All');
  const [type, setType] = useState('All');
  const [country, setCountry] = useState('All');
  const [sort, setSort] = useState('featured');
  const [only3d, setOnly3d] = useState(false);
  const eras = ['Ancient', 'Pre-modern', 'Modern', 'Late Modern', 'Contemporary'];
  const types = useMemo(() => [...new Set(items.map((i) => i.type))].sort(), [items]);
  const countries = useMemo(() => {
    const n = {};
    for (const i of items) n[i.country] = (n[i.country] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [items]);
  const shown = useMemo(() => {
    const n = norm(q.trim());
    const list = items.filter(
      (i) => (era === 'All' || i.era === era) && (type === 'All' || i.type === type) && (country === 'All' || i.country === country) && (!only3d || i.model) &&
        (!n || norm(`${i.name} ${i.by} ${i.city} ${i.country} ${i.style} ${i.type}`).includes(n)),
    );
    if (sort === 'oldest') return [...list].sort((a, b) => a.year - b.year);
    if (sort === 'newest') return [...list].sort((a, b) => b.year - a.year);
    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [items, q, era, type, country, sort, only3d]);

  return (
    <>
      <div className="filters">
        <div className="filter-top">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search buildings, architects, cities…" aria-label="Search buildings" />
          <label className="sort">
            Country
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="All">All countries</option>
              {countries.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
            </select>
          </label>
          <label className="sort">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured first</option>
              <option value="oldest">Oldest first</option>
              <option value="newest">Newest first</option>
              <option value="az">A–Z</option>
            </select>
          </label>
        </div>
        <Chips label="Era" options={eras} value={era} onChange={setEra} />
        <Chips label="Type" options={types} value={type} onChange={setType} />
        <div className="chips">
          <span className="chips-label">Explore</span>
          <button type="button" className={only3d ? 'chip on' : 'chip'} aria-pressed={only3d} onClick={() => setOnly3d(!only3d)}>
            With a walkable 3D model ({items.filter((i) => i.model).length})
          </button>
        </div>
      </div>
      <p className="muted small count" aria-live="polite">{shown.length} of {items.length} buildings</p>
      {shown.length ? (
        <div className="grid">{shown.map((b) => <BuildingCard key={b.id} b={b} />)}</div>
      ) : (
        <p className="empty">No buildings match. Try clearing a filter.</p>
      )}
    </>
  );
}

export function ArchitectsExplorer({ items }) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('All');
  const [tag, setTag] = useState('All');
  const tags = useMemo(() => {
    const counts = {};
    items.forEach((i) => i.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return Object.keys(counts).filter((t) => counts[t] > 1).sort();
  }, [items]);
  const shown = useMemo(() => {
    const n = norm(q.trim());
    return items.filter(
      (i) => (kind === 'All' || (kind === 'Pritzker laureates' ? i.pritzker : i.kind === kind)) && (tag === 'All' || i.tags.includes(tag)) &&
        (!n || norm(`${i.name} ${i.life} ${i.country} ${i.base} ${i.tags.join(' ')} ${i.tagline}`).includes(n)),
    );
  }, [items, q, kind, tag]);

  return (
    <>
      <div className="filters">
        <div className="filter-top">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, country, idea…" aria-label="Search architects" />
        </div>
        <Chips label="Show" options={['Architect', 'Studio', 'Pritzker laureates']} value={kind} onChange={setKind} />
        <Chips label="Approach" options={tags} value={tag} onChange={setTag} />
      </div>
      <p className="muted small count" aria-live="polite">{shown.length} of {items.length} architects and studios</p>
      {shown.length ? (
        <div className="grid grid-4">{shown.map((a) => <ArchitectCard key={a.id} a={a} />)}</div>
      ) : (
        <p className="empty">No one matches. Try clearing a filter.</p>
      )}
    </>
  );
}
