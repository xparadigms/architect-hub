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
        <h2>Save to the Google Maps list</h2>
        <p className="muted" style={{ maxWidth: '46rem' }}>
          Google only lets the signed-in owner add places to a saved list, so the hub cannot add them for you. Open a place below, choose Save, and pick the list. Each takes two taps.
        </p>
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
