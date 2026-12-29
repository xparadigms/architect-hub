'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

// All buildings on one vector map (MapLibre GL + OpenFreeMap tiles): smooth zooming, English labels,
// pins that cluster when zoomed out. MapLibre is loaded in the browser only.
// The map never traps page scrolling: with a mouse, the wheel zooms only after the map has been
// clicked and until the pointer leaves it; on touch screens one finger scrolls the page and two move the map.
const STYLE = { light: 'https://tiles.openfreemap.org/styles/positron', dark: 'https://tiles.openfreemap.org/styles/dark' };
const EN = ['coalesce', ['get', 'name_en'], ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']];
const ACCENT = '#b4472a';

function boundsOf(list) {
  let w = 180, s = 90, e = -180, n = -90;
  for (const p of list) { w = Math.min(w, p.lng); e = Math.max(e, p.lng); s = Math.min(s, p.lat); n = Math.max(n, p.lat); }
  return [[w, s], [e, n]];
}

export default function WorldMap({ places }) {
  const el = useRef(null);
  const mapRef = useRef(null);
  const [country, setCountry] = useState('All');
  const [failed, setFailed] = useState(false);
  // idle | active | touch. Shown on the wrapper: MapLibre adds its own classes to the map element,
  // so React must never rewrite that element's className.
  const [mode, setMode] = useState('idle');
  const countries = useMemo(() => {
    const n = {};
    for (const p of places) n[p.country] = (n[p.country] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [places]);

  useEffect(() => {
    let map;
    let gone = false;
    import('maplibre-gl').then((mod) => {
      const maplibregl = mod.default?.Map ? mod.default : mod;
      // The worker is served from /public (copied there by `npm run map:worker`); bundlers do not resolve it reliably.
      maplibregl.setWorkerUrl('/vendor/maplibre-gl-worker.mjs');
      if (gone || !el.current) return;
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const touch = window.matchMedia('(pointer: coarse)').matches;
      try {
        map = new maplibregl.Map({
          container: el.current, style: dark ? STYLE.dark : STYLE.light, center: [20, 25], zoom: 1.3, minZoom: 1, maxZoom: 18,
          attributionControl: { compact: true }, renderWorldCopies: true, cooperativeGestures: touch,
        });
      } catch (err) { console.error('map failed', err); setFailed(true); return; }
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
      map.addControl(new maplibregl.FullscreenControl(), 'top-left');
      if (touch) setMode('touch');
      else {
        const wheel = (on) => {
          if (on) { map.scrollZoom.enable(); map.scrollZoom.setWheelZoomRate(1 / 300); } else map.scrollZoom.disable();
          setMode(on ? 'active' : 'idle');
        };
        wheel(false);
        map.on('mousedown', () => wheel(true));
        map.getContainer().addEventListener('mouseleave', () => { if (!document.fullscreenElement) wheel(false); });
        map.getContainer().addEventListener('fullscreenchange', () => wheel(!!document.fullscreenElement));
      }

      map.on('load', () => {
        // English place names wherever the data has them.
        for (const layer of map.getStyle().layers) {
          if (layer.type !== 'symbol') continue;
          const field = JSON.stringify(layer.layout?.['text-field'] || '');
          if (field.includes('name')) map.setLayoutProperty(layer.id, 'text-field', EN);
        }
        map.addSource('places', {
          type: 'geojson', cluster: true, clusterRadius: 42, clusterMaxZoom: 11,
          data: { type: 'FeatureCollection', features: places.map((p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, p.lat] }, properties: p })) },
        });
        const ink = dark ? '#f3efe6' : '#1a1a1a';
        const halo = dark ? '#14130f' : '#ffffff';
        map.addLayer({ id: 'clusters', type: 'circle', source: 'places', filter: ['has', 'point_count'],
          paint: { 'circle-color': ACCENT, 'circle-opacity': 0.9, 'circle-stroke-color': halo, 'circle-stroke-width': 2, 'circle-radius': ['step', ['get', 'point_count'], 15, 10, 20, 40, 26] } });
        map.addLayer({ id: 'cluster-count', type: 'symbol', source: 'places', filter: ['has', 'point_count'],
          layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#ffffff' } });
        map.addLayer({ id: 'points', type: 'circle', source: 'places', filter: ['!', ['has', 'point_count']],
          paint: { 'circle-color': ACCENT, 'circle-radius': 7, 'circle-stroke-color': halo, 'circle-stroke-width': 2 } });
        map.addLayer({ id: 'point-labels', type: 'symbol', source: 'places', filter: ['!', ['has', 'point_count']], minzoom: 4,
          layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 12.5, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-max-width': 11, 'text-optional': true },
          paint: { 'text-color': ink, 'text-halo-color': halo, 'text-halo-width': 1.6 } });

        map.on('click', 'clusters', async (e) => {
          const f = e.features[0];
          const zoom = await map.getSource('places').getClusterExpansionZoom(f.properties.cluster_id);
          map.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.4, duration: 700 });
        });
        map.on('click', 'points', (e) => {
          const p = e.features[0].properties;
          const box = document.createElement('div');
          box.className = 'pin';
          const title = document.createElement('strong');
          title.textContent = p.name;
          const meta = document.createElement('div');
          meta.textContent = `${p.yearLabel} · ${p.city}, ${p.country}`;
          const links = document.createElement('div');
          links.className = 'pin-links';
          links.append(
            Object.assign(document.createElement('a'), { href: `/buildings/${p.id}`, textContent: 'Read the analysis' }),
            Object.assign(document.createElement('a'), { href: p.gmaps, target: '_blank', rel: 'noopener noreferrer', textContent: 'Google Maps ↗' }),
          );
          box.append(title, meta, links);
          new maplibregl.Popup({ offset: 12, maxWidth: '260px' }).setLngLat(e.features[0].geometry.coordinates).setDOMContent(box).addTo(map);
        });
        for (const id of ['clusters', 'points']) {
          map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; });
          map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
        }
      });
    }).catch((err) => { console.error('map failed', err); setFailed(true); });
    return () => { gone = true; mapRef.current = null; map?.remove(); };
  }, [places]);

  const go = (c) => {
    setCountry(c);
    const map = mapRef.current;
    if (!map) return;
    if (c === 'All') { map.flyTo({ center: [20, 25], zoom: 1.3, duration: 1400 }); return; }
    const list = places.filter((p) => p.country === c);
    if (list.length === 1) map.flyTo({ center: [list[0].lng, list[0].lat], zoom: 12, duration: 1600 });
    else map.fitBounds(boundsOf(list), { padding: 70, maxZoom: 12, duration: 1600 });
  };

  return (
    <div className={`world-map-wrap${mode === 'active' ? ' is-active' : ''}`}>
      <div className="map-bar">
        <label className="sort">
          Go to
          <select value={country} onChange={(e) => go(e.target.value)}>
            <option value="All">The whole world ({places.length})</option>
            {countries.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
          </select>
        </label>
        <span className="muted small map-hint" aria-live="polite">
          {mode === 'touch' ? 'Use two fingers to move and zoom the map.'
            : mode === 'active' ? 'Scroll to zoom, drag to move. Move the pointer away to scroll the page.'
              : 'Click the map to zoom with the scroll wheel. Select a pin to open a building.'}
        </span>
      </div>
      <div ref={el} className="world-map" role="application" aria-label="Map of all buildings in the hub" />
      {failed && <p className="empty">The map could not start in this browser (it needs WebGL). The list below has every building with a Google Maps link.</p>}
    </div>
  );
}
