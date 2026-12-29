// Resolves a lead photograph for every building and architect from Wikipedia
// (batched MediaWiki API) and writes data/images.json. Run with: npm run images
import { writeFile } from 'node:fs/promises';
import { buildings } from '../data/buildings.js';
import { architects } from '../data/architects.js';

const UA = 'architect-hub-image-resolver/1.0';
const titles = [...new Set([...buildings, ...architects].map((x) => x.wiki).filter(Boolean))];

// Wikipedia throttles anonymous clients; back off and retry on 429.
async function get(u) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(u, { headers: { 'User-Agent': UA } });
    if (res.ok) return res.json();
    if (res.status !== 429 || attempt >= 5) throw new Error('HTTP ' + res.status);
    await new Promise((r) => setTimeout(r, 15000 * (attempt + 1)));
  }
}

async function query(batch, size) {
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1',
    prop: 'pageimages|info', inprop: 'url', piprop: 'thumbnail', pithumbsize: String(size), pilimit: '50',
    titles: batch.join('|'),
  });
  const j = await get(u);
  const alias = {};
  for (const n of j.query.normalized || []) alias[n.to] = n.from;
  for (const r of j.query.redirects || []) alias[r.to] = alias[r.from] || r.from;
  const map = {};
  for (const p of j.query.pages || []) map[alias[p.title] || p.title] = p;
  return map;
}

const out = {};
for (let i = 0; i < titles.length; i += 50) {
  const batch = titles.slice(i, i + 50);
  const [small, large] = [await query(batch, 500), await query(batch, 1280)];
  for (const t of batch) {
    const s = small[t], l = large[t];
    if (!s?.thumbnail) { console.log('MISS', t, s?.missing ? '(no such page)' : '(no image)'); continue; }
    out[t] = {
      thumb: s.thumbnail.source, w: s.thumbnail.width, h: s.thumbnail.height,
      full: l?.thumbnail?.source || s.thumbnail.source,
      page: s.fullurl,
    };
  }
}

// Pages whose lead image is a logo: use a named photograph from the article instead.
const OVERRIDES = {
  'Centre Pompidou': 'File:0 Centre Georges-Pompidou - 1986 Paris.JPG',
  'Therme Vals': 'File:Therme Vals facade, Vals, Graubünden, Switzerland - 20051009.jpg',
};
async function fileUrl(file, width) {
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'url', iiurlwidth: String(width), titles: file });
  return (await get(u)).query.pages[0].imageinfo?.[0];
}
for (const [title, file] of Object.entries(OVERRIDES)) {
  if (!titles.includes(title)) continue;
  const [s, l] = [await fileUrl(file, 500), await fileUrl(file, 1280)];
  if (!s?.thumburl) { console.log('MISS override', file); continue; }
  out[title] = { thumb: s.thumburl, w: s.thumbwidth, h: s.thumbheight, full: l?.thumburl || s.thumburl, page: s.descriptionurl };
}

// Keep only files hosted on Wikimedia Commons. Files hosted on en.wikipedia itself are
// non-free or US-only (common for buildings in countries without freedom of panorama).
// Logos and diagrams (SVG) are dropped too. In both cases the site falls back to the first gallery photo.
for (const [title, v] of Object.entries(out)) {
  if (!v.thumb.includes('/wikipedia/commons/')) {
    console.log('SKIP', title, '(not a Commons file; falls back to the gallery)');
    delete out[title];
  } else if (/\.svg|logo/i.test(v.thumb)) {
    console.log('SKIP', title, '(logo or diagram; falls back to the gallery)');
    delete out[title];
  }
}

await writeFile(new URL('../data/images.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length}/${titles.length} resolved`);
