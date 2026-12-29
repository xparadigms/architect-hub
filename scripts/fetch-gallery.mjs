// Builds data/gallery.json: several photographs per building and architect, with credits.
// Photos come from each entry's Wikipedia article (in article order) and, optionally, a
// Wikimedia Commons category. Only files hosted on Commons are kept. Run with: npm run gallery
// To refresh only some entries: npm run gallery -- b:villa-savoye a:lina-bo-bardi
import { readFile, writeFile } from 'node:fs/promises';
import { buildings } from '../data/buildings.js';
import { architects } from '../data/architects.js';
import { unwanted } from './photo-rules.mjs';

const UA = 'architect-hub-image-resolver/1.0';
const MAX = { b: 14, a: 10 };
const MIN_WIDTH = 800;
const SKIP = /logo|icon|\bmap\b|_map|map_|flag|signature|coat_of_arms|stamp|locator|medal|banknote|wikt|commons-logo|\.svg|\.png|\.gif|\.tif/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    if (res.status !== 429 || attempt >= 6) throw new Error('HTTP ' + res.status + ' ' + url);
    await sleep(20000 * (attempt + 1));
  }
}
const api = (host, params) => {
  const u = new URL(`https://${host}/w/api.php`);
  u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params });
  return get(u);
};
const strip = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

// 1. Collect candidate files per entry.
const entries = [
  ...buildings.map((b) => ({ key: `b:${b.id}`, kind: 'b', page: b.page || b.wiki, match: b.pageMatch, commons: b.commons, b })),
  ...architects.map((a) => ({ key: `a:${a.id}`, kind: 'a', page: a.page || a.wiki, match: a.pageMatch, commons: a.commons })),
];
const only = process.argv.slice(2);
const todo = only.length ? entries.filter((e) => only.includes(e.key)) : entries;
const FILE = new URL('../data/gallery.json', import.meta.url);
const wanted = {}; // key -> [{ file, caption }]
for (const e of todo) {
  const list = [];
  if (e.page) {
    const j = await get('https://en.wikipedia.org/api/rest_v1/page/media-list/' + encodeURIComponent(e.page.replace(/ /g, '_')));
    for (const it of j?.items || []) {
      if (it.type !== 'image' || !it.showInGallery || SKIP.test(it.title)) continue;
      const caption = strip(it.caption?.text || it.caption?.html || '');
      if (e.match && !new RegExp(e.match, 'i').test(`${it.title} ${caption}`)) continue;
      list.push({ file: it.title, caption });
    }
    await sleep(1500);
  }
  if (e.commons) {
    const j = await api('commons.wikimedia.org', { list: 'categorymembers', cmtitle: `Category:${e.commons}`, cmtype: 'file', cmlimit: '40' });
    for (const m of j?.query?.categorymembers || []) {
      if (!SKIP.test(m.title) && !list.some((x) => x.file === m.title)) list.push({ file: m.title, caption: '' });
    }
    await sleep(1500);
  }
  wanted[e.key] = list.slice(0, MAX[e.kind] * 2);
  console.log(String(list.length).padStart(3), e.key);
}

// 2. Resolve URLs, sizes and credits in batches.
const files = [...new Set(Object.values(wanted).flat().map((x) => x.file))];
const info = {};
for (let i = 0; i < files.length; i += 50) {
  const titles = files.slice(i, i + 50).join('|');
  for (const width of [500, 1280]) {
    const j = await api('en.wikipedia.org', { prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: String(width), iiextmetadatafilter: 'Artist|LicenseShortName|Credit', titles });
    const alias = {};
    for (const n of j.query.normalized || []) alias[n.to] = n.from;
    for (const p of j.query.pages || []) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const rec = (info[alias[p.title] || p.title] ||= {});
      if (width === 500) Object.assign(rec, { thumb: ii.thumburl, w: ii.thumbwidth, h: ii.thumbheight, ow: ii.width, page: ii.descriptionurl,
        artist: strip(ii.extmetadata?.Artist?.value || ii.extmetadata?.Credit?.value).slice(0, 90), license: strip(ii.extmetadata?.LicenseShortName?.value) });
      else rec.full = ii.thumburl;
    }
    await sleep(1500);
  }
  console.log(`resolved ${Math.min(i + 50, files.length)}/${files.length}`);
}

// 3. Assemble.
const out = only.length ? JSON.parse(await readFile(FILE, 'utf8')) : {};
for (const e of todo) {
  out[e.key] = wanted[e.key]
    .map(({ file, caption }) => ({ ...info[file], caption, title: file.replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ') }))
    .filter((x) => x.thumb && x.full && x.thumb.includes('/wikipedia/commons/') && x.ow >= MIN_WIDTH)
    .filter((x) => !e.b || !unwanted(x.title, e.b))
    .map(({ ow, ...x }) => x)
    .slice(0, MAX[e.kind]);
}
await writeFile(FILE, JSON.stringify(out, null, 1) + '\n');
const counts = todo.map((e) => `${e.key}=${out[e.key].length}`);
console.log(counts.join('  '));
console.log('total', Object.values(out).reduce((n, v) => n + v.length, 0));
