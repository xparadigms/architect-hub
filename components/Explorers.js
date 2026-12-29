'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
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

// Filters live in the address (?era=Modern&country=Japan…), so Back from a card returns to the same filtered list.
function useFilterState(defaults) {
  const sp = useSearchParams();
  const [state, setState] = useState(() => Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, sp.get(k) ?? d])));
  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(state).filter(([k, v]) => v !== defaults[k])).toString();
    window.history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (v) => setState((s) => ({ ...s, [k]: v }));
  return [state, set];
}

const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function BuildingsExplorer({ items }) {
  const [f, set] = useFilterState({ q: '', era: 'All', type: 'All', country: 'All', sort: 'featured', model: '' });
  const { q, era, type, country, sort } = f;
  const only3d = f.model === '1';
  const setQ = set('q'), setEra = set('era'), setType = set('type'), setCountry = set('country'), setSort = set('sort');
  const setOnly3d = (v) => set('model')(v ? '1' : '');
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
  const [f, set] = useFilterState({ q: '', kind: 'All', tag: 'All' });
  const { q, kind, tag } = f;
  const setQ = set('q'), setKind = set('kind'), setTag = set('tag');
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
