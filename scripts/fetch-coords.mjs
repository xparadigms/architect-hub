// Resolves latitude/longitude for every building from its Wikipedia article -> data/coords.json.
// Usage: npm run coords
import { writeFile } from 'node:fs/promises';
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
};
const out = {};
const titleOf = (b) => TITLE[b.id] || b.wiki || b.page;
for (let i = 0; i < buildings.length; i += 40) {
  const batch = buildings.slice(i, i + 40);
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'coordinates', coprimary: 'primary', colimit: 'max', redirects: '1', titles: batch.map(titleOf).filter(Boolean).join('|') });
  const j = await (await fetch(u, { headers: UA })).json();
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
for (const [id, c] of Object.entries(MANUAL)) out[id] ||= c;
const missing = buildings.filter((b) => !out[b.id]).map((b) => b.id);
if (missing.length) console.log('MISSING', missing.join(', '));
await writeFile(new URL('../data/coords.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length}/${buildings.length} located`);
