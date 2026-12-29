'use client';
import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

// All buildings on one map (Leaflet + OpenStreetMap tiles). Leaflet is loaded in the browser only.
export default function WorldMap({ places }) {
  const el = useRef(null);
  useEffect(() => {
    let map;
    let gone = false;
    import('leaflet').then(({ default: L }) => {
      if (gone || !el.current) return;
      map = L.map(el.current, { worldCopyJump: true, scrollWheelZoom: true }).setView([25, 15], 2);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      for (const p of places) {
        const box = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = p.name;
        const meta = document.createElement('div');
        meta.textContent = `${p.yearLabel} · ${p.city}, ${p.country}`;
        const page = Object.assign(document.createElement('a'), { href: `/buildings/${p.id}`, textContent: 'Read the analysis' });
        const g = Object.assign(document.createElement('a'), { href: p.gmaps, target: '_blank', rel: 'noopener noreferrer', textContent: 'Google Maps ↗' });
        const links = document.createElement('div');
        links.className = 'pin-links';
        links.append(page, g);
        box.append(title, meta, links);
        L.circleMarker([p.lat, p.lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#b4472a', fillOpacity: 1 })
          .addTo(map).bindPopup(box).bindTooltip(p.name);
      }
    });
    return () => { gone = true; map?.remove(); };
  }, [places]);
  return <div ref={el} className="world-map" role="application" aria-label="Map of all buildings in the hub" />;
}
