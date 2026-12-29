import Link from 'next/link';
import { movements, getBuilding, getArchitect } from '@/lib/data';

export const metadata = { title: 'Movements and styles' };

export default function Movements() {
  return (
    <div className="wrap page">
      <p className="eyebrow">Movements</p>
      <h1>A timeline of ideas</h1>
      <p className="lede">
        Styles are best understood as arguments: each one answers the one before. Read down the page, then follow the links to the buildings and people that made each case.
      </p>
      <ol className="timeline">
        {movements.map((m) => (
          <li key={m.id} id={m.id}>
            <p className="eyebrow">{m.period}</p>
            <h2>{m.name}</h2>
            <p>{m.summary}</p>
            <ul className="traits">{m.traits.map((t) => <li key={t}>{t}</li>)}</ul>
            {m.note && <p className="muted small">{m.note}</p>}
            <p className="tags">
              {m.b.map((id) => <Link key={id} href={`/buildings/${id}`}>{getBuilding(id).name}</Link>)}
              {m.a.map((id) => <Link key={id} href={`/architects/${id}`} className="tag-person">{getArchitect(id).name}</Link>)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
