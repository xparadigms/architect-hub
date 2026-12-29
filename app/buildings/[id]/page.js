import Link from 'next/link';
import { notFound } from 'next/navigation';
import Photo from '@/components/Photo';
import StudyControls from '@/components/StudyControls';
import Gallery from '@/components/Gallery';
import ModelViewer from '@/components/ModelViewer';
import { ArchitectCard, BuildingCard } from '@/components/Cards';
import { GOOGLE_LIST } from '@/lib/places';
import { buildings, getBuilding, getArchitect, imageFor, galleryFor, movementsFor, formatYear, buildingCard, architectCard, MODELS } from '@/lib/data';
import Paras from '@/components/Paras';

export const dynamicParams = false;
export const generateStaticParams = () => buildings.map((b) => ({ id: b.id }));

export async function generateMetadata({ params }) {
  const b = getBuilding((await params).id);
  return b ? { title: `${b.name} (${formatYear(b.year)})`, description: b.summary } : {};
}

export default async function BuildingPage({ params }) {
  const b = getBuilding((await params).id);
  if (!b) notFound();
  const img = imageFor(b);
  const photos = galleryFor(b);
  const model = MODELS[b.id];
  const place = b.map || `${b.name}, ${b.city}, ${b.country}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(place)}&z=16&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
  const earth = `https://earth.google.com/web/search/${encodeURIComponent(`${b.name}, ${b.city}`)}`;
  const people = b.a.map(getArchitect);
  const styles = movementsFor('b', b.id);
  const related = buildings
    .filter((x) => x.id !== b.id && (x.a.some((id) => b.a.includes(id)) || styles.some((m) => m.b.includes(x.id))))
    .slice(0, 3);
  const words = [b.summary, ...b.sections.map((x) => x.p), ...(b.look || []), ...b.lessons].join(' ').split(/\s+/).length;
  const facts = { Completed: formatYear(b.year), Built: b.span, Location: `${b.city}, ${b.country}`, Type: b.type, Style: b.style, ...b.facts };

  return (
    <article className="wrap page">
      <p className="crumbs"><Link href="/buildings">Architecture</Link> / {b.era}</p>
      <p className="eyebrow">{b.type} · {b.city}, {b.country} · {b.span}</p>
      <h1>{b.name}</h1>
      <p className="credit">{b.by}</p>

      <figure className="lead-figure">
        <Photo src={img?.full} alt={b.name} label={b.name} ratio="16 / 9" eager />
        {img && (
          <figcaption className="muted small">
            Photo via Wikimedia Commons. <a href={img.page} target="_blank" rel="noopener noreferrer">Source and licence on Wikipedia ↗</a>
          </figcaption>
        )}
      </figure>

      {photos.length > 1 && (
        <section className="photos" aria-label="Photographs">
          <p className="eyebrow">{photos.length} photographs · select one to enlarge</p>
          <Gallery items={photos} subject={b.name} />
        </section>
      )}

      {model && <ModelViewer id={b.id} name={b.name} about={model} />}

      <div className="detail">
        <div className="prose">
          <Paras className="summary" text={b.summary} />
          <p className="muted small">{b.sections.length + (b.look ? 2 : 1)} sections · about {Math.max(1, Math.round(words / 220))} min read</p>
          {b.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              <Paras text={s.p} />
            </section>
          ))}
          {b.look?.length > 0 && (
            <section className="look">
              <h2>What to look for</h2>
              <ul>{b.look.map((l) => <li key={l}>{l}</li>)}</ul>
            </section>
          )}
          <section className="lessons">
            <h2>What to take from it</h2>
            <ol>{b.lessons.map((l) => <li key={l}>{l}</li>)}</ol>
          </section>
        </div>

        <aside className="side">
          <dl className="facts">
            {Object.entries(facts).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {model && <a className="btn primary block" href="#model">Walk through the 3D model ↑</a>}
          {b.official && <a className="btn block" href={b.official} target="_blank" rel="noopener noreferrer">Official site ↗</a>}
          <a className="btn block" href={earth} target="_blank" rel="noopener noreferrer">See the real site in Google Earth ↗</a>
          {styles.length > 0 && (
            <div className="side-block">
              <h3>Movements</h3>
              <p className="tags">{styles.map((m) => <Link key={m.id} href={`/movements#${m.id}`}>{m.name}</Link>)}</p>
            </div>
          )}
          <StudyControls id={`b:${b.id}`} />
        </aside>
      </div>

      <section className="map" id="map" aria-label="Location">
        <h2>Where it is</h2>
        <p className="muted">{b.city}, {b.country}. <a href={mapLink} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a> to save it to <a href={GOOGLE_LIST} target="_blank" rel="noopener noreferrer">my list ↗</a>, or see <Link href="/map">all buildings on one map</Link>.</p>
        <iframe src={mapSrc} title={`Google Map showing ${b.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </section>

      {people.length > 0 && (
        <section className="section">
          <h2>{people.length > 1 ? 'The architects' : 'The architect'}</h2>
          <div className="grid grid-4">{people.map((a) => <ArchitectCard key={a.id} a={architectCard(a)} />)}</div>
        </section>
      )}
      {related.length > 0 && (
        <section className="section">
          <h2>Study next</h2>
          <div className="grid">{related.map((r) => <BuildingCard key={r.id} b={buildingCard(r)} />)}</div>
        </section>
      )}
    </article>
  );
}
