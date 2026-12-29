'use client';
import { useEffect, useState } from 'react';
import { useStudy } from '@/lib/study';

export function StudiedMark({ id }) {
  const { state } = useStudy();
  if (!state.studied[id]) return null;
  return <span className="studied-mark" title="Studied">✓ Studied</span>;
}

export default function StudyControls({ id }) {
  const { state, toggle, setNote } = useStudy();
  const stored = state.notes[id] || '';
  const [draft, setDraft] = useState(stored);
  useEffect(() => setDraft(stored), [stored]);

  return (
    <section className="study-box" aria-label="Your study record">
      <div className="study-actions">
        <button type="button" className={state.studied[id] ? 'btn on' : 'btn'} aria-pressed={!!state.studied[id]} onClick={() => toggle('studied', id)}>
          {state.studied[id] ? '✓ Studied' : 'Mark as studied'}
        </button>
        <button type="button" className={state.saved[id] ? 'btn on' : 'btn'} aria-pressed={!!state.saved[id]} onClick={() => toggle('saved', id)}>
          {state.saved[id] ? '✓ Saved' : 'Save for later'}
        </button>
      </div>
      <label className="note-label" htmlFor={`note-${id}`}>Your notes</label>
      <textarea
        id={`note-${id}`}
        rows={4}
        value={draft}
        placeholder="What did you notice? What would you look for on a visit?"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== stored && setNote(id, draft)}
      />
      <p className="muted small">Notes and progress are kept in this browser only.</p>
    </section>
  );
}
