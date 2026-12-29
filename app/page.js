import Link from 'next/link';
import Photo from '@/components/Photo';
import { ArchitectCard, BuildingCard } from '@/components/Cards';
import { NewsItem } from '@/components/News';
import { years } from '@/data/years';
import { architects, buildings, movements, getBuilding, getArchitect, imageFor, galleryFor, buildingCard, architectCard, MODELS } from '@/lib/data';
import { getNews } from '@/lib/feeds';

export const revalidate = 900;

function Feature({ id }) {
  const b = getBuilding(id);
  return (
    <Link href={`/buildings/${b.id}`} className="feature">
      <Photo src={imageFor(b)?.full} alt={b.name} label={b.name} ratio="16 / 10" eager />
      <div className="feature-body">
        <p className="eyebrow">In-depth analysis · {b.city}, {b.year}</p>
        <h3>{b.name}</h3>
        <p>{b.summary}</p>
        <span className="more">Read the analysis →</span>
      </div>
    </Link>
  );
}

export default async function Home() {
  const news = await getNews();
  const more = ['fallingwater', 'church-of-the-light', 'centre-pompidou', 'therme-vals', 'salk-institute', 'gando-primary-school'];
  const people = ['tadao-ando', 'heatherwick-studio', 'jorn-utzon', 'zaha-hadid'];
  const band = ['pantheon', 'sagrada-familia', 'fallingwater', 'salk-institute', 'guggenheim-bilbao', 'taj-mahal', 'elbphilharmonie', 'yoyogi-national-gymnasium'];
  const photoCount = [...buildings, ...architects].reduce((n, x) => n + galleryFor(x).length, 0);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">A study companion for architecture</p>
          <h1>Learn to read buildings. Keep up with what’s being built.</h1>
          <p className="lede">
            {buildings.length} building analyses, {architects.length} architects and studios, {photoCount} photographs, {Object.keys(MODELS).length} walkable 3D models, {movements.length} movements and a live news feed, with a year-by-year review of architecture since 2020.
          </p>
          <p className="hero-actions">
            <Link className="btn primary" href="/buildings">Browse the buildings</Link>
            <Link className="btn" href="/latest">See the latest news</Link>
          </p>
        </div>
        <div className="band" aria-label="Buildings in the hub">
          {band.map((id) => {
            const b = getBuilding(id);
            return (
              <Link key={id} href={`/buildings/${id}`} className="tile">
                <Photo src={imageFor(b)?.thumb} alt="" label={b.name} ratio="4 / 5" eager />
                <span>{b.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Featured analyses</h2>
          <Link href="/buildings">All {buildings.length} buildings →</Link>
        </div>
        <div className="features">
          <Feature id="sydney-opera-house" />
          <Feature id="azabudai-hills" />
        </div>
        <div className="grid section-gap">
          {more.map((id) => <BuildingCard key={id} b={buildingCard(getBuilding(id))} />)}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Walk through in 3D</h2>
          <Link href="/buildings">All buildings →</Link>
        </div>
        <p className="muted">Study models you can orbit or walk through at eye height, with guided viewpoints that explain what to look at.</p>
        <div className="grid">
          {Object.keys(MODELS).map((id) => <BuildingCard key={id} b={buildingCard(getBuilding(id))} href={`/buildings/${id}#model`} />)}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Architects and studios</h2>
          <Link href="/architects">All {architects.length} →</Link>
        </div>
        <div className="grid grid-4">
          {people.map((id) => <ArchitectCard key={id} a={architectCard(getArchitect(id))} />)}
        </div>
      </section>

      <section className="wrap section two-col wide-gap">
        <div>
          <div className="section-head">
            <h2>Latest</h2>
            <Link href="/latest">More news →</Link>
          </div>
          {news.items.length ? (
            <div className="news-list">
              {news.items.slice(0, 6).map((i) => <NewsItem key={i.link} item={i} compact />)}
            </div>
          ) : (
            <p className="empty">The news feeds could not be reached just now. <Link href="/latest">Open the sources directly →</Link></p>
          )}
        </div>
        <div>
          <div className="section-head">
            <h2>Year by year</h2>
            <Link href="/latest">All years →</Link>
          </div>
          <ul className="track-list">
            {years.map((y) => (
              <li key={y.year}>
                <Link href={`/latest#y${y.year}`}>
                  <strong>{y.year}: {y.title}</strong>
                  <span className="muted small">{y.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
