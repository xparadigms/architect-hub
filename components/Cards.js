import Link from 'next/link';
import Photo from './Photo';
import { StudiedMark } from './StudyControls';

export function BuildingCard({ b, index, href }) {
  return (
    <Link href={href || `/buildings/${b.id}`} className="card">
      <Photo src={b.img} alt={b.name} label={b.name} />
      <div className="card-body">
        <p className="eyebrow">
          {index != null && <span className="step">{String(index + 1).padStart(2, '0')}</span>}
          {b.yearLabel} · {b.city}, {b.country}
          <StudiedMark id={`b:${b.id}`} />
        </p>
        <h3>{b.name}</h3>
        <p className="muted small">{b.by}</p>
        <p className="tags">
          <span>{b.type}</span>
          <span>{b.style}</span>
          {b.deep && <span className="tag-accent">In-depth</span>}
          {b.model && <span className="tag-accent">3D model</span>}
        </p>
      </div>
    </Link>
  );
}

export function ArchitectCard({ a }) {
  return (
    <Link href={`/architects/${a.id}`} className="card">
      <Photo src={a.img} alt={a.name} label={a.name} ratio="1 / 1" className="portrait" />
      <div className="card-body">
        <p className="eyebrow">
          {a.kind} · {a.country}
          <StudiedMark id={`a:${a.id}`} />
        </p>
        <h3>{a.name}</h3>
        <p className="muted small">{a.tagline}</p>
        <p className="tags">
          {a.pritzker && <span className="tag-accent">Pritzker {a.pritzker}</span>}
          {a.tags.slice(0, 2).map((t) => <span key={t}>{t}</span>)}
        </p>
      </div>
    </Link>
  );
}
