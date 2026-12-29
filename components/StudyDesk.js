'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStudy } from '@/lib/study';

export function ProgressSummary({ totalBuildings, totalArchitects }) {
  const { state } = useStudy();
  const keys = Object.keys(state.studied);
  const b = keys.filter((k) => k.startsWith('b:')).length;
  const a = keys.filter((k) => k.startsWith('a:')).length;
  return (
    <div className="stats">
      <Stat n={b} of={totalBuildings} label="buildings studied" />
      <Stat n={a} of={totalArchitects} label="architects studied" />
      <Stat n={Object.keys(state.saved).length} label="saved for later" />
      <Stat n={Object.keys(state.notes).length} label="notes written" />
    </div>
  );
}
function Stat({ n, of, label }) {
  return (
    <div className="stat">
      <p className="stat-n">{n}{of != null && <span className="stat-of"> / {of}</span>}</p>
      <p className="muted small">{label}</p>
      {of != null && <div className="bar" aria-hidden="true"><span style={{ width: `${(n / of) * 100}%` }} /></div>}
    </div>
  );
}

export function Tracks({ tracks, names, thumbs = {} }) {
  const { state } = useStudy();
  return (
    <div className="tracks">
      {tracks.map((t) => {
        const done = t.b.filter((id) => state.studied[`b:${id}`]).length;
        const next = t.b.find((id) => !state.studied[`b:${id}`]);
        return (
          <details key={t.id} className="track" id={t.id}>
            <summary>
              <span>
                <strong>{t.name}</strong>
                <span className="muted small"> {t.blurb}</span>
              </span>
              <span className="track-progress">{done} / {t.b.length}</span>
            </summary>
            <div className="bar" aria-hidden="true"><span style={{ width: `${(done / t.b.length) * 100}%` }} /></div>
            <ol>
              {t.b.map((id) => (
                <li key={id} className={state.studied[`b:${id}`] ? 'done' : ''}>
                  <Link href={`/buildings/${id}`}>
                    {thumbs[id] && <img src={thumbs[id]} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                    {names[`b:${id}`]}
                  </Link>
                  {state.studied[`b:${id}`] && <span className="studied-mark">✓</span>}
                </li>
              ))}
            </ol>
            {next ? <Link className="btn" href={`/buildings/${next}`}>{done ? 'Continue' : 'Start'}: {names[`b:${next}`]} →</Link> : <p className="studied-mark">Track complete.</p>}
          </details>
        );
      })}
    </div>
  );
}

export function SavedAndNotes({ names }) {
  const { state, toggle } = useStudy();
  const href = (k) => `/${k.startsWith('a:') ? 'architects' : 'buildings'}/${k.slice(2)}`;
  const saved = Object.keys(state.saved).filter((k) => names[k]);
  const notes = Object.keys(state.notes).filter((k) => names[k]);
  if (!saved.length && !notes.length) {
    return <p className="empty">Nothing saved yet. Open any building or architect and use “Save for later” or write a note. It will appear here.</p>;
  }
  return (
    <div className="two-col">
      <div>
        <h3>Saved for later</h3>
        {saved.length ? (
          <ul className="plain">
            {saved.map((k) => (
              <li key={k}>
                <Link href={href(k)}>{names[k]}</Link>{' '}
                <button type="button" className="link-btn" onClick={() => toggle('saved', k)}>Remove</button>
              </li>
            ))}
          </ul>
        ) : <p className="muted small">None.</p>}
      </div>
      <div>
        <h3>Your notes</h3>
        {notes.length ? (
          <ul className="plain">
            {notes.map((k) => (
              <li key={k}>
                <Link href={href(k)}>{names[k]}</Link>
                <p className="note-preview">{state.notes[k]}</p>
              </li>
            ))}
          </ul>
        ) : <p className="muted small">None.</p>}
      </div>
    </div>
  );
}

export function Glossary({ terms }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? terms.filter(([t, d]) => `${t} ${d}`.toLowerCase().includes(n)) : terms;
  }, [terms, q]);
  return (
    <>
      <input type="search" className="glossary-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${terms.length} terms…`} aria-label="Search glossary" />
      {shown.length ? (
        <dl className="glossary">
          {shown.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
      ) : <p className="empty">No term matches “{q}”.</p>}
    </>
  );
}
