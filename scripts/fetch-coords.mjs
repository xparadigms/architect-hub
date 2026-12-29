// Resolves latitude/longitude for every building from its Wikipedia article -> data/coords.json.
// Usage: npm run coords
import { writeFile } from 'node:fs/promises';
import { buildings } from '../data/buildings.js';

const UA = { 'User-Agent': 'architect-hub-image-resolver/1.0' };
// Articles without coordinates of their own, or where a more precise article exists.
const TITLE = { 'gando-primary-school': 'Gando, Burkina Faso', 'unite-dhabitation': 'Cité radieuse de Marseille' };
const MANUAL = { 'gando-primary-school': [11.7167, -0.4833], 'sesc-pompeia': [-23.5257, -46.6839], 'unite-dhabitation': [43.2613, 5.3962], 'high-line': [40.748, -74.0048], 'ningbo-museum': [29.8168, 121.5423] };
const out = {};
const titleOf = (b) => TITLE[b.id] || b.wiki || b.page;
for (let i = 0; i < buildings.length; i += 40) {
  const batch = buildings.slice(i, i + 40);
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'coordinates', coprimary: 'primary', colimit: 'max', redirects: '1', titles: batch.map(titleOf).join('|') });
  const j = await (await fetch(u, { headers: UA })).json();
  const alias = {};
  for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) alias[n.from] = n.to;
  const resolve = (t) => { let x = t; for (let k = 0; k < 4 && alias[x]; k++) x = alias[x]; return x; };
  for (const b of batch) {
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
