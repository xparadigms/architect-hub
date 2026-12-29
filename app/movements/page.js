import Link from 'next/link';
import Photo from '@/components/Photo';
import { movements, getBuilding, getArchitect, imageFor } from '@/lib/data';
import Paras from '@/components/Paras';

export const metadata = { title: 'Movements and styles' };

export default function Movements() {
  return (
    <div className="wrap page">
      <p className="eyebrow">Movements</p>
      <h1>A timeline of ideas</h1>
      <p className="lede">
        Styles are best understood as arguments: each one answers the one before. The newest comes first; read down the page to go back in time, then follow the links to the buildings and people that made each case.
      </p>
      <ol className="timeline">
        {[...movements].reverse().map((m) => (
          <li key={m.id} id={m.id}>
            <p className="eyebrow">{m.period}</p>
            <h2>{m.name}</h2>
            <Paras text={m.summary} />
            <ul className="traits">{m.traits.map((t) => <li key={t}>{t}</li>)}</ul>
            {m.note && <p className="muted small">{m.note}</p>}
            <div className="tiles">
              {m.b.map((id) => {
                const b = getBuilding(id);
                return (
                  <Link key={id} href={`/buildings/${id}`} className="tile">
                    <Photo src={imageFor(b)?.thumb} alt="" label={b.name} ratio="3 / 2" />
                    <span>{b.name}</span>
                  </Link>
                );
              })}
            </div>
            <p className="tags">
              {m.a.map((id) => <Link key={id} href={`/architects/${id}`} className="tag-person">{getArchitect(id).name}</Link>)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
