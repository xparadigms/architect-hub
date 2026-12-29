// Resolves latitude/longitude for every building -> data/coords.json.
// Order: coordinates already in data/coords.json, the building's Wikipedia article, the MANUAL table,
// then OpenStreetMap's Nominatim geocoder (by name, then by city, which is only approximate).
// Usage: npm run coords            (only looks up buildings not yet located)
//        npm run coords -- --all   (looks everything up again)
import { readFile, writeFile } from 'node:fs/promises';
import { buildings } from '../data/buildings.js';

const UA = { 'User-Agent': 'architect-hub-image-resolver/1.0' };
// Articles without coordinates of their own, or where a more precise article exists.
const TITLE = { 'gando-primary-school': 'Gando, Burkina Faso', 'unite-dhabitation': 'Cité radieuse de Marseille' };
const MANUAL = { 'gando-primary-school': [11.7167, -0.4833], 'sesc-pompeia': [-23.5257, -46.6839], 'unite-dhabitation': [43.2613, 5.3962], 'high-line': [40.748, -74.0048], 'ningbo-museum': [29.8168, 121.5423],
  // Approximate, placed by hand:
  'aberystwyth-artists-studios': [52.4157, -4.0629], 'maggies-leeds': [53.8068, -1.5206], 'eden-singapore': [1.311, 103.829], '1000-trees': [31.251, 121.442],
  'google-bay-view': [37.4215, -122.0605], 'xian-ccbd': [34.201, 108.948], 'villa-dallava': [48.8467, 2.218], educatorium: [52.0855, 5.1717], 'maison-a-bordeaux': [44.833, -0.526],
  'milstein-hall': [42.4512, -76.4838], 'de-rotterdam': [51.9066, 4.4884], 'fondazione-prada': [45.444, 9.205], 'axel-springer-campus': [52.5083, 13.3985], 'galleria-gwanggyo': [37.2853, 127.0573],
  'bruder-klaus-field-chapel': [50.5936, 6.7258], jongmyo: [37.5746, 126.9942], soswaewon: [35.184, 127.012], 'french-embassy-seoul': [37.5625, 126.9665], 'space-group-building': [37.579, 126.987],
  'kyungdong-church': [37.565, 127.003], 'podo-hotel': [33.312, 126.388], 'ewha-campus-complex': [37.5617, 126.9468], 'mimesis-art-museum': [37.7095, 126.685], 'museum-san': [37.415, 127.824],
  'amorepacific-headquarters': [37.529, 126.9685], 'songeun-art-space': [37.5245, 127.044], 'itsukushima-shrine': [34.296, 132.3198], 'national-museum-of-western-art': [35.7154, 139.7758],
  'prada-aoyama': [35.6628, 139.7147], 'tama-art-university-library': [35.6137, 139.3505], 'magney-house': [-36.013, 150.156], 'uluru-kata-tjuta-cultural-centre': [-25.353, 131.021],
  // Placed by hand for the 2026 additions (approximate, within about a kilometre):
  'water-temple': [34.5447, 135.0036], 'olympic-cauldron-2012': [51.5387, -0.0166], 'capuchin-convent-chapel': [19.29, -99.168], 'cuadra-san-cristobal': [19.556, -99.256], 'kagawa-prefectural-government-office': [34.3401, 134.0434], 'sunnyhills-minami-aoyama': [35.666, 139.719], 'galician-centre-of-contemporary-art': [42.8826, -8.5392], 'ibere-camargo-foundation': [-30.0777, -51.2458], 'tods-omotesando': [35.6665, 139.7098], 'lycee-schorge': [12.264, -2.34], 'serpentine-pavilion-2017': [51.5047, -0.1752], 'serpentine-pavilion-2014': [51.5046, -0.175], 'museum-of-clocks-jianchuan': [30.507, 103.613], 'hu-huishan-memorial': [30.5075, 103.6125], 'shuijingfang-museum': [30.648, 104.09], 'suzhou-imperial-kiln-brick-museum': [31.404, 120.64], 'hotakubo-housing': [32.817, 130.75], 'hiroshima-nishi-fire-station': [34.396, 132.434], 'pangyo-housing': [37.389, 127.087], 'the-circle-zurich-airport': [47.452, 8.564], 'latapie-house': [44.833, -0.525], 'nantes-school-of-architecture': [47.2068, -1.556], 'grand-parc-bordeaux': [44.859, -0.58], 'bocconi-university': [45.448, 9.189], 'medical-school-limerick': [52.678, -8.569], 'utec-lima': [-12.135, -77.022], 'town-house-kingston': [51.4035, -0.3035], 'marshall-building-lse': [51.515, -0.117], 'aranya-low-cost-housing': [22.77, 75.89], 'tossols-basil-athletics-track': [42.173, 2.476], 'les-cols-pavilions': [42.189, 2.502], 'la-lira-theatre-space': [42.2, 2.191], 'bell-lloc-winery': [41.87, 3.12], 'siamese-towers': [-33.4985, -70.615], 'st-edwards-university-residence': [30.229, -97.757], 'bicentennial-childrens-park': [-33.413, -70.64], 'uc-innovation-center': [-33.498, -70.617], 'german-pavilion-expo-67': [45.509, -73.53], 'institute-for-lightweight-structures': [48.75, 9.105], 'hellabrunn-aviary': [48.098, 11.555], 'japan-pavilion-expo-2000': [52.321, 9.812], 'tamedia-office-building': [47.372, 8.529], 'swatch-headquarters': [47.143, 7.259], 'ningbo-contemporary-art-museum': [29.879, 121.56], 'xiangshan-campus': [30.156, 120.08], 'tengtou-pavilion': [31.19, 121.49], 'fuyang-cultural-complex': [30.048, 119.95], 'burgo-tower': [41.162, -8.647],
};
const file = new URL('../data/coords.json', import.meta.url);
const ALL = process.argv.includes('--all');
const out = ALL ? {} : JSON.parse(await readFile(file, 'utf8').catch(() => '{}'));
for (const id of Object.keys(out)) if (!buildings.some((b) => b.id === id)) delete out[id];
const titleOf = (b) => TITLE[b.id] || b.wiki || b.page;
const todo = buildings.filter((b) => !out[b.id]);
for (let i = 0; i < todo.length; i += 40) {
  const batch = todo.slice(i, i + 40);
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'coordinates', coprimary: 'primary', colimit: 'max', redirects: '1', titles: batch.map(titleOf).filter(Boolean).join('|') });
  let j;
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(u, { headers: UA });
    if (r.ok) { j = await r.json(); break; }
    if (attempt > 8) throw new Error(`Wikipedia API ${r.status}`);
    await new Promise((res) => setTimeout(res, 15000 * attempt));
  }
  const alias = {};
  for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) alias[n.from] = n.to;
  const resolve = (t) => { let x = t; for (let k = 0; k < 4 && alias[x]; k++) x = alias[x]; return x; };
  for (const b of batch) {
    if (!titleOf(b)) continue;
    const p = j.query.pages.find((x) => x.title === resolve(titleOf(b)));
    const c = p?.coordinates?.[0];
    if (c) out[b.id] = [Number(c.lat.toFixed(5)), Number(c.lon.toFixed(5))];
  }
  await new Promise((r) => setTimeout(r, 1500));
}
for (const [id, c] of Object.entries(MANUAL)) if (buildings.some((b) => b.id === id)) out[id] ||= c;

// Geocoder fallback for buildings without a located Wikipedia article (one request a second, as Nominatim asks).
const geocode = async (q) => {
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.search = new URLSearchParams({ q, format: 'jsonv2', limit: '1', 'accept-language': 'en' });
  await new Promise((r) => setTimeout(r, 1100));
  const r = await fetch(u, { headers: UA });
  if (!r.ok) return null;
  const hit = (await r.json())[0];
  return hit ? [Number(Number(hit.lat).toFixed(5)), Number(Number(hit.lon).toFixed(5))] : null;
};
const plain = (s) => s.replace(/\s*\([^)]*\)/g, '').replace(/\s+[–—]\s+.*$/, '').trim();
const approx = [];
for (const b of buildings.filter((x) => !out[x.id])) {
  const tries = [...new Set([b.map, `${plain(b.name)}, ${b.city}, ${b.country}`, `${plain(b.name)}, ${b.country}`].filter(Boolean))];
  let c = null;
  for (const q of tries) if ((c = await geocode(q))) break;
  if (!c && (c = await geocode(`${b.city}, ${b.country}`))) approx.push(b.id);
  if (c) out[b.id] = c;
}
if (approx.length) console.log('APPROXIMATE (placed at the city, add to MANUAL to refine):', approx.join(', '));
const missing = buildings.filter((b) => !out[b.id]).map((b) => b.id);
if (missing.length) console.log('MISSING', missing.join(', '));
await writeFile(file, JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length}/${buildings.length} located`);
