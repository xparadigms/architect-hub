'use client';
import { useEffect, useRef, useState } from 'react';

// Justified photo grid with a full-screen viewer. Each photo carries its own credit and licence.
export default function Gallery({ items: all, subject }) {
  const [open, setOpen] = useState(-1);
  const [failed, setFailed] = useState([]);
  const items = all.filter((it) => !failed.includes(it.page)); // drop photos that fail to load
  const dialog = useRef(null);
  const n = items.length;

  useEffect(() => {
    const d = dialog.current;
    if (open >= 0 && !d.open) d.showModal();
    if (open < 0 && d.open) d.close();
  }, [open]);

  if (!n) return null;
  const step = (by) => setOpen((i) => (i + by + n) % n);
  const item = open >= 0 ? items[open] : null;

  return (
    <>
      <div className="gallery">
        {items.map((it, i) => (
          <button
            key={it.page}
            type="button"
            className="gallery-item"
            style={{ flexGrow: it.w / it.h, flexBasis: `${Math.round((it.w / it.h) * 190)}px` }}
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1} of ${n}: ${it.caption || it.title}`}
          >
            <img src={it.thumb} alt={it.caption || `${subject}: ${it.title}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed((f) => [...f, it.page])} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={`Photographs of ${subject}`}
        onClose={() => setOpen(-1)}
        onClick={(e) => e.target === dialog.current && setOpen(-1)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {item && (
          <figure>
            <img key={item.full} src={item.full} alt={item.caption || `${subject}: ${item.title}`} referrerPolicy="no-referrer" />
            <figcaption>
              <p>{item.caption || item.title}</p>
              <p className="small">
                {open + 1} / {n} · Photo{item.artist ? `: ${item.artist}` : ''}{item.license ? `, ${item.license}` : ''} ·{' '}
                <a href={item.page} target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a>
              </p>
            </figcaption>
            <div className="lightbox-nav">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo">←</button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo">→</button>
              <button type="button" onClick={() => setOpen(-1)} autoFocus>Close</button>
            </div>
          </figure>
        )}
      </dialog>
    </>
  );
}
