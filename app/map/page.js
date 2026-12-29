import Link from 'next/link';
import WorldMap from '@/components/WorldMap';
import { places, GOOGLE_LIST } from '@/lib/places';

export const metadata = { title: 'Map of all buildings' };

export default function MapPage() {
  const byCountry = Object.entries(Object.groupBy(places, (p) => p.country)).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  return (
    <div className="wrap page">
      <p className="eyebrow">Map</p>
      <h1>Where the buildings are</h1>
      <p className="lede">
        All {places.length} buildings in the hub, in {byCountry.length} countries. Select a pin to open its analysis or its place in Google Maps.
      </p>
      <p className="hero-actions">
        <a className="btn primary" href={GOOGLE_LIST} target="_blank" rel="noopener noreferrer">Open my Google Maps list ↗</a>
        <a className="btn" href="/map/places.kml" download="architect-hub-places.kml">Download all places (KML)</a>
      </p>
      <WorldMap places={places} />

      <section className="section">
        <h2>Getting these into Google Maps</h2>
        <p className="muted" style={{ maxWidth: '46rem' }}>
          Google does not let a website or any outside tool add places to a saved list; only the signed-in owner can, one place at a time. There are two ways to get the buildings into your Google Maps:
        </p>
        <ol className="muted" style={{ maxWidth: '46rem' }}>
          <li><strong>All at once, as a map.</strong> Download the KML above, open <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener noreferrer">Google My Maps ↗</a>, choose Create a new map, then Import, and pick the file. All {places.length} buildings appear as pins, and the map shows in the Google Maps app under Saved → Maps.</li>
          <li><strong>Into the saved list.</strong> Open a place below in Google Maps, choose Save and pick the list.</li>
        </ol>
        <div className="place-groups">
          {byCountry.map(([country, list]) => (
            <div key={country}>
              <h3>{country} <span className="muted small">{list.length}</span></h3>
              <ul className="plain">
                {list.map((p) => (
                  <li key={p.id}>
                    <Link href={`/buildings/${p.id}`}>{p.name}</Link>
                    <span className="muted small"> · {p.city} · </span>
                    <a className="small" href={p.gmaps} target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
