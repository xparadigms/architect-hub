import { places } from '@/lib/places';

export const dynamic = 'force-static';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// All buildings as KML, for import into Google My Maps or Google Earth.
export function GET() {
  const marks = places.map((p) => `<Placemark><name>${esc(p.name)}</name><description>${esc(`${p.yearLabel} · ${p.city}, ${p.country}`)}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`).join('\n');
  const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Architect Hub</name>\n${marks}\n</Document></kml>\n`;
  return new Response(kml, { headers: { 'Content-Type': 'application/vnd.google-earth.kml+xml; charset=utf-8' } });
}
