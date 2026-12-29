'use client';
import { useState } from 'react';

// Photograph with a quiet typographic fallback when no image is available or it fails to load.
export default function Photo({ src, alt, label, ratio = '4 / 3', eager = false, className = '' }) {
  const [failed, setFailed] = useState(false);
  const initials = (label || alt || '').split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0]).join('');
  return (
    <div className={`photo ${className}`} style={{ aspectRatio: ratio }}>
      {src && !failed ? (
        <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="photo-fallback" aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
