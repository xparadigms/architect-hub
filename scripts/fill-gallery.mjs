// Fills photo galleries from Wikimedia Commons: tops up every building with fewer than MINIMUM photos.
// Written to use as few API requests as possible, because Wikimedia allows anonymous tools only
// about ten requests a minute (https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits).
//
//   1. Batched: English article titles -> Wikidata ids -> items (Commons category, main image, names).
//   2. Per building, one request each, stopping as soon as there are enough photos:
//      a. files in the building's Commons category and up to three relevant subcategories (trusted);
//      b. files tagged on Commons as depicting the building (trusted);
//      c. photos shown in the building's Wikipedia articles (English, the local language, others);
//      d. Commons search by the building's names, then files whose name starts with them,
//         kept only when the file name contains one of the names;
//      e. geotagged photos within 500 m, with the same file-name check.
//      Buildings with no English article are first looked up on Wikidata by name (checked by distance),
//      then tried as a Commons category with the building's name.
//      `pageMatch` on a building (a regex) restricts every source to matching file names.
// Only Commons-hosted JPEG/WebP files at least MIN_WIDTH wide are kept. Existing photos stay first.
// Files excluded by scripts/photo-rules.mjs (artworks, events, data/photo-skip.json) are never added,
// and are removed from existing galleries at the start of every run.
// Usage: npm run gallery:fill            (all buildings under MINIMUM)
//        npm run gallery:fill -- b:podo-hotel b:jongmyo
//        npm run gallery:fill -- --second    (repeat run: skips the file-name prefix and nearby lookups)
//        npm run gallery:fill -- --search-only  (repeat run: only the Commons name search, tried up to four times each)
//        npm run gallery:fill -- --patient   (keeps retrying the Commons search when it is overloaded; slower)
import { readFile, writeFile } from 'node:fs/promises';
import { buildings } from '../data/buildings.js';
import { unwanted } from './photo-rules.mjs';

const UA = 'architect-hub-image-resolver/1.0';
const MINIMUM = 7; // buildings with fewer photos than this are topped up
const TARGET = 10; // sources are tried until a building has this many
const MAX = 14;
const MIN_WIDTH = 800;
const GAP = 6500; // ms between requests
const PATIENT = process.argv.includes('--patient') || process.argv.includes('--search-only');
const SKIP = /logo|icon|\bbus\b|minibus|navette|tram\b|\bmap\b|_map|map_|plan\b|floor.?plan|diagram|drawing|flag|signature|coat.of.arms|stamp|locator|medal|banknote|portrait|\.svg|\.gif|\.pdf|\.djvu|\.webm|\.ogv|\.tif/i;
const FILE = new URL('../data/gallery.json', import.meta.url);
const coords = JSON.parse(await readFile(new URL('../data/coords.json', import.meta.url), 'utf8').catch(() => '{}'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let last = 0, calls = 0;
async function get(url) {
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, last + GAP - Date.now()));
    last = Date.now(); calls++;
    let res;
    try { res = await fetch(url, { headers: { 'User-Agent': UA } }); } catch { res = { ok: false, status: 0, headers: new Headers() }; }
    if (res.ok) {
      const j = await res.json().catch(() => null);
      // Commons search sheds load with an error body; wait and ask again a few times.
      return j;
    }
    if (res.status === 404) return null;
    if (attempt >= 6) { console.log('  give up', res.status, String(url).slice(0, 140)); return null; }
    await sleep((Number(res.headers.get('retry-after')) || 20) * 1000 + 2000);
  }
}
const api = (host, params) => {
  const u = new URL(`https://${host}/w/api.php`);
  u.search = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  return get(u);
};
const strip = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const squash = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const plain = (s) => s.replace(/\s*\([^)]*\)/g, '').replace(/\s+[–—]\s+.*$/, '').trim();
const claim = (e, p) => e?.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;
const km = ([a, b], [c, d]) => {
  const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r;
  return Math.sqrt(x * x + y * y) * 6371;
};
const LANGS = 'en|ko|ja|zh|zh-hans|zh-hant|fr|de|it|nl|pt|es|fi|ru|ca|da';
const SITES = 'commonswiki|enwiki|kowiki|jawiki|zhwiki|dewiki|frwiki|eswiki|ptwiki|itwiki|dawiki|fiwiki|nlwiki|cawiki';
const LOCAL = { 'South Korea': 'ko', Japan: 'ja', China: 'zh', Taiwan: 'zh', France: 'fr', Germany: 'de', Switzerland: 'de', Austria: 'de', Spain: 'es', Chile: 'es', Mexico: 'es', Peru: 'es', Portugal: 'pt', Brazil: 'pt', Italy: 'it', Denmark: 'da', Finland: 'fi', Netherlands: 'nl' };

const STOP = new Set(['the', 'of', 'and', 'a', 'in', 'de', 'la', 'le', 'du', 'des', 'building', 'house', 'houses', 'museum', 'art', 'arts', 'centre', 'center', 'hall', 'tower', 'towers', 'church', 'chapel', 'library', 'station', 'park', 'new', 'national', 'city', 'hotel', 'palace', 'temple', 'shrine', 'university', 'campus', 'stadium',
  'pavilion', 'school', 'college', 'housing', 'office', 'cultural', 'complex', 'contemporary', 'modern', 'memorial', 'foundation', 'theatre', 'theater', 'airport', 'international', 'residence', 'apartments', 'headquarters', 'institute', 'public', 'space', 'village', 'transformation', 'dwellings', 'prefectural', 'government', 'metropolitan', 'municipal', 'regional', 'restaurant', 'winery', 'children', 'academy', 'collection', 'gallery', 'concert', 'opera', 'cathedral', 'convent', 'terminal', 'bridge', 'garden', 'gardens', 'square', 'market', 'studio', 'studios', 'centro', 'museo', 'musée', 'casa', 'teatro', 'expo', 'world', 'great', 'grand', 'royal', 'saint', 'santa', 'north', 'south', 'east', 'west', 'water', 'light', 'glass', 'paper', 'stone', 'green', 'white', 'black', 'artists', 'beach', 'café', 'visitor', 'visitors', 'education', 'learning', 'science', 'technology', 'culture', 'tourist', 'information', 'design', 'music', 'media', 'sports', 'olympic', 'central', 'finance', 'financial', 'exchange', 'embassy', 'assembly', 'parliament', 'capitol', 'tokyo', 'london', 'paris', 'seoul', 'china', 'japan', 'korea', 'sydney', 'beijing', 'shanghai']);
function namesFor(b, e) {
  const names = new Set([b.name, plain(b.name), b.wiki, b.commons, ...(b.name.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1))].filter(Boolean));
  for (const lang of ['en', 'ko', 'ja', 'zh', 'zh-hans', 'zh-hant', 'fr', 'de', 'it', 'nl', 'pt', 'es', 'fi', 'ru', 'ca', 'da']) {
    if (e?.labels?.[lang]) names.add(e.labels[lang].value);
    for (const a of e?.aliases?.[lang] || []) names.add(a.value);
  }
  // Long, distinctive words from the English name also count (e.g. "Kyungdong", "Sewoon").
  // Words that are only the place ("Aberystwyth", "Toledo") do not count.
  const place = squash(`${b.city} ${b.country}`);
  for (const w of b.name.split(/[\s’'(),–-]+/)) if (w.length >= 5 && !STOP.has(w.toLowerCase()) && !place.includes(squash(w))) names.add(w);
  return [...names].map(squash).filter((n) => n.length >= 5 || /[\u3040-\u9fff\uac00-\ud7af]/.test(n));
}
const matches = (title, names) => { const t = squash(title); return names.some((n) => t.includes(n)); };

const II = { prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '500', iiextmetadatafilter: 'Artist|LicenseShortName|Credit|ImageDescription|Categories' };
const CTX = new WeakMap(); // photo -> its title, description and categories, for the relevance check
const photoOf = (p) => {
  const ii = p?.imageinfo?.[0];
  if (!ii || SKIP.test(p.title) || !/^image\/(jpeg|webp)$/.test(ii.mime) || ii.width < MIN_WIDTH || !ii.thumburl?.includes('/wikipedia/commons/')) return null;
  const photo = {
    thumb: ii.thumburl, w: ii.thumbwidth, h: ii.thumbheight, full: ii.width > 1280 ? ii.thumburl.replace(/\/\d+px-/, '/1280px-') : ii.url, page: ii.descriptionurl,
    artist: strip(ii.extmetadata?.Artist?.value || ii.extmetadata?.Credit?.value).slice(0, 90), license: strip(ii.extmetadata?.LicenseShortName?.value),
    caption: strip(ii.extmetadata?.ImageDescription?.value).slice(0, 160), title: p.title.replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' '),
  };
  CTX.set(photo, squash(`${p.title} ${strip(ii.extmetadata?.ImageDescription?.value)} ${ii.extmetadata?.Categories?.value || ''}`));
  return photo;
};
const pages = (j) => (j?.query?.pages || []).sort((x, y) => (x.index || 0) - (y.index || 0));
// Each helper is one request with the image details attached.
// Commons full-text search is often overloaded and answers "too busy"; it then returns null.
// After three refusals in a row it is skipped, and tried again only every tenth time.
// With --patient every search is instead tried up to four times.
let busy = 0, skipped = 0;
async function search(q) {
  if (!PATIENT && busy >= 3 && ++skipped % 10) return null;
  for (let attempt = 0; ; attempt++) {
    const j = await api('commons.wikimedia.org', { action: 'query', generator: 'search', gsrsearch: q, gsrnamespace: '6', gsrlimit: '50', ...II });
    busy = j?.error ? busy + 1 : 0;
    if (!j?.error) return pages(j).map(photoOf).filter(Boolean);
    if (!PATIENT || attempt >= 3) return null;
    await sleep(10000);
  }
}
// Files directly in a category, plus the names of its subcategories. This listing is always available.
async function category(cat) {
  const j = await api('commons.wikimedia.org', { action: 'query', generator: 'categorymembers', gcmtitle: `Category:${cat}`, gcmtype: 'file|subcat', gcmlimit: '80', ...II });
  const all = j?.query?.pages || [];
  return { photos: all.map(photoOf).filter(Boolean), subcats: all.filter((p) => p.ns === 14).map((p) => p.title.replace(/^Category:/, '')) };
}
// Files whose name starts with the given words (also always available).
async function prefixed(name) {
  const j = await api('commons.wikimedia.org', { action: 'query', generator: 'allimages', gaiprefix: name.replace(/ /g, '_'), gailimit: '40', ...II });
  return (j?.query?.pages || []).map(photoOf).filter(Boolean);
}
async function byTitles(titles) {
  if (!titles.length) return [];
  const j = await api('commons.wikimedia.org', { action: 'query', titles: titles.slice(0, 50).join('|'), ...II });
  return (j?.query?.pages || []).map(photoOf).filter(Boolean);
}
// Photos shown in a Wikipedia article (two requests: the article's media list, then the file details).
async function articlePhotos(lang, title) {
  const j = await get(`https://${lang}.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(title.replace(/ /g, '_'))}`);
  return byTitles((j?.items || []).filter((it) => it.type === 'image' && it.showInGallery !== false).map((it) => it.title).filter((t) => !SKIP.test(t)));
}
// A building with no English article may still have a Wikidata item (and articles in other languages).
// It is looked up by name and accepted only when its coordinates are within 10 km of ours.
async function findItem(b) {
  const here = coords[b.id];
  if (!here) return null;
  const tried = new Set();
  for (const term of [plain(b.name), ...(b.name.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1))].slice(0, 2)) {
    const s = await api('www.wikidata.org', { action: 'wbsearchentities', search: term, language: 'en', type: 'item', limit: '6' });
    const found = (s?.search || []).map((x) => x.id).filter((id) => !tried.has(id));
    found.forEach((id) => tried.add(id));
    if (!found.length) continue;
    const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: found.join('|'), props: 'claims|labels|aliases|sitelinks', languages: LANGS, sitefilter: SITES });
    for (const id of found) {
      const c = claim(j?.entities?.[id], 'P625');
      if (c && km([c.latitude, c.longitude], here) < 10) return j.entities[id];
    }
  }
  return null;
}
async function nearby([lat, lng]) {
  const j = await api('commons.wikimedia.org', { action: 'query', generator: 'geosearch', ggscoord: `${lat}|${lng}`, ggsradius: '500', ggsnamespace: '6', ggslimit: '100', ...II });
  return (j?.query?.pages || []).map(photoOf).filter(Boolean);
}
// Subcategories that hold a museum's collection, people or paperwork are not photos of the building.
const SUB_SKIP = /collection|painting|sculpture|artwork|works (in|of|by|at)|art (in|of|at)|exhibit|people|portrait|person|staff|event|concert|performance|match|game|season|ceremon|visit|map|plan|drawing|model|logo|video|audio|document|book|stamp|coin|poster|sign|plaque|history|histor|demolition|fire|protest|aircraft|airline|trains|vehicles|animals|plants|by (year|date|month)|\b(19|20)\d\d\b/i;
const SUB_FIRST = /exterior|interior|architecture|building|fa[cç]ade|view|roof|night|aerial|courtyard|dome|atrium|lobby|hall|stair|garden|tower/i;

const gallery = JSON.parse(await readFile(FILE, 'utf8'));
// First drop anything the rules in photo-rules.mjs now exclude (artworks, events, reviewed mismatches).
let pruned = 0;
for (const b of buildings) {
  const key = `b:${b.id}`, list = gallery[key];
  if (!list) continue;
  const kept = list.filter((p) => !unwanted(p.title, b));
  pruned += list.length - kept.length;
  if (kept.length) gallery[key] = kept; else delete gallery[key];
}
if (pruned) { await writeFile(FILE, JSON.stringify(gallery, null, 1) + '\n'); console.log(`${pruned} photos removed by the photo rules`); }
const SEARCH_ONLY = process.argv.includes('--search-only'); // only the Commons name search, retried patiently
const SECOND = SEARCH_ONLY || process.argv.includes('--second'); // a repeat run: skip the two sources least likely to change
const only = process.argv.slice(2).filter((a) => a.startsWith('b:'));
const todo = buildings.filter((b) => (only.length ? only.includes(`b:${b.id}`) : (gallery[`b:${b.id}`] || []).length < MINIMUM));
console.log(`${todo.length} buildings to top up`);

// 1. Batched lookups: article -> Wikidata id -> item.
const qid = {}, item = {};
const withWiki = todo.filter((b) => b.wiki);
for (let i = 0; i < withWiki.length; i += 50) {
  const batch = withWiki.slice(i, i + 50);
  const j = await api('en.wikipedia.org', { action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', redirects: '1', titles: batch.map((b) => b.wiki).join('|') });
  const alias = {};
  for (const n of [...(j?.query?.normalized || []), ...(j?.query?.redirects || [])]) alias[n.from] = n.to;
  for (const b of batch) {
    let t = b.wiki; for (let k = 0; k < 4 && alias[t]; k++) t = alias[t];
    const q = j?.query?.pages?.find((p) => p.title === t)?.pageprops?.wikibase_item;
    if (q) qid[b.id] = q;
  }
}
const ids = [...new Set(Object.values(qid))];
for (let i = 0; i < ids.length; i += 40) {
  const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: ids.slice(i, i + 40).join('|'), props: 'claims|labels|aliases|sitelinks', languages: LANGS, sitefilter: SITES });
  Object.assign(item, j?.entities || {});
}
console.log(`${Object.keys(qid).length} Wikidata items found (${calls} requests so far)`);

// 2. Per building.
for (const b of todo) {
  const key = `b:${b.id}`;
  const have = [...(gallery[key] || [])];
  const start = have.length;
  const seen = new Set(have.map((p) => squash(p.title)));
  const add = (photos, filter) => {
    for (const p of photos) {
      if (have.length >= MAX) break;
      if (seen.has(squash(p.title)) || unwanted(p.title, b) || (filter && !filter(p))) continue;
      seen.add(squash(p.title)); have.push(p);
    }
  };
  const notes = [];
  let e = item[qid[b.id]];
  if (!e && !SEARCH_ONLY && (e = await findItem(b))) notes.push(`item ${e.id} by name`);
  const names = namesFor(b, e);
  // Loose sources must name the building in the file name and mention its city or architect somewhere
  // (title, description or categories), so that "Tower of Winds" does not pull in the one in Athens.
  const places = [...b.city.split(/[,/]/), ...(b.by.match(/\p{Lu}[\p{L}’'-]{4,}/gu) || []).filter((w) => !/^(Architects?|Associates|Studio|Partners|Office|Design|Group|Engineers?|Engineering|Atelier|Workshop|Building|Later|Original|Structural|Landscape|Local|Client|After|Under|Completed|Restored|Rebuilt|Unknown|Master|Royal|Imperial|National)$/.test(w))].map(squash).filter((x) => x.length >= 4);
  const native = names.filter((n) => /[\u3040-\u9fff\uac00-\ud7af]/.test(n));
  const named = (p) => matches(p.title, names) && (matches(p.title, native) || places.some((x) => (CTX.get(p) || '').includes(x)));
  const nearName = (p) => matches(p.title, names);
  // Search results: the building's full name may be in the description or categories instead of the
  // file name. Accept that when the city or architect is mentioned as well.
  const full = [plain(b.name), b.name.match(/\(([^)]{6,})\)/)?.[1], b.wiki, b.commons, ...Object.values(e?.labels || {}).map((l) => l.value)].filter(Boolean).map(squash).filter((n) => n.length >= 8 || /[\u3040-\u9fff\uac00-\ud7af]/.test(n));
  const described = (p) => { const c = CTX.get(p) || ''; return full.some((n) => c.includes(n)) && (native.some((n) => c.includes(n)) || places.some((x) => c.includes(x))); };
  const site = e?.sitelinks?.commonswiki?.title;
  const cat = b.commons || (site?.startsWith('Category:') ? site.slice(9) : null) || claim(e, 'P373');

  const match = b.pageMatch ? new RegExp(b.pageMatch, 'i') : null;
  const fits = (p) => !match || match.test(`File:${p.title}`);
  const fromCategory = async (c) => {
    const { photos, subcats } = await category(c);
    // Category listings are alphabetical: put files named after the building first.
    const rank = (x) => (matches(x.title, names) ? 0 : 1);
    photos.sort((x, y) => rank(x) - rank(y));
    add(photos, fits);
    const subs = subcats.filter((x) => !SUB_SKIP.test(x)).sort((x, y) => SUB_FIRST.test(y) - SUB_FIRST.test(x));
    let n = photos.length;
    for (const sc of subs.slice(0, 3)) {
      if (have.length >= TARGET) break;
      const got = (await category(sc)).photos; add(got, fits); n += got.length;
    }
    return n;
  };
  if (SEARCH_ONLY) notes.push('search only');
  else if (cat) notes.push(`category ${await fromCategory(cat)}`);
  else if (!e && /\S\s+\S/.test(plain(b.name)) && plain(b.name).length >= 10) {
    // No article: try a Commons category named after the building, and accept it only when
    // at least half of its photos mention the building's city or architect.
    const { photos } = await category(plain(b.name));
    const inPlace = photos.filter((p) => places.some((x) => (CTX.get(p) || '').includes(x)));
    if (photos.length && inPlace.length >= photos.length / 2) add(photos, fits);
    if (photos.length) notes.push(`category by name ${inPlace.length}/${photos.length}`);
  }
  if (e && have.length < TARGET && !SEARCH_ONLY) {
    const p18 = (e.claims?.P18 || []).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean).map((f) => `File:${f}`);
    const got = [...(have.length ? [] : await byTitles(p18)), ...((await search(`haswbstatement:P180=${e.id}`)) || [])];
    add(got, fits); notes.push(`depicts ${got.length}`);
  }
  if (have.length < TARGET && !SEARCH_ONLY) {
    // Photos used in the building's own articles: English first, then the local language, then others.
    const links = e?.sitelinks || {};
    const title = (l) => links[`${l}wiki`]?.title || (l === 'en' ? b.wiki : null);
    for (const l of [...new Set(['en', LOCAL[b.country], 'ja', 'ko', 'zh', 'de', 'fr', 'es', 'pt', 'it', 'da', 'nl', 'ca'].filter(Boolean))].filter(title).slice(0, 3)) {
      if (have.length >= TARGET) break;
      const got = await articlePhotos(l, title(l));
      add(got, fits); notes.push(`${l} article ${got.length}`);
    }
  }
  if (have.length < TARGET) {
    const local = { France: 'fr', Germany: 'de', Spain: 'es', Portugal: 'pt', Brazil: 'pt', Italy: 'it', Chile: 'es', Mexico: 'es', Denmark: 'da', Finland: 'fi' }[b.country];
    const alias = b.name.match(/\(([^)]{6,})\)/)?.[1];
    const terms = [...new Set([plain(b.name), alias, e?.labels?.ko?.value, e?.labels?.ja?.value, e?.labels?.zh?.value, e?.labels?.[local]?.value].filter(Boolean))];
    const got = await search(terms.map((t) => `"${t.replace(/"/g, '')}"`).join(' OR '));
    const before = have.length; add(got || [], (p) => (named(p) || described(p)) && fits(p)); notes.push(got ? `name ${have.length - before}/${got.length}` : 'search busy');
    if (have.length < 7 && !SECOND) {
      for (const t of terms.filter((t, i) => i === 0 || /[\u3040-\u9fff\uac00-\ud7af]/.test(t)).slice(0, 2)) {
        if (have.length >= 7) break;
        const more = await prefixed(t);
        const was = have.length; add(more, (p) => named(p) && fits(p)); notes.push(`prefix ${have.length - was}/${more.length}`);
      }
    }
  }
  if (have.length < 7 && coords[b.id] && !SECOND) {
    const got = await nearby(coords[b.id]);
    const before = have.length; add(got, (p) => nearName(p) && fits(p)); notes.push(`nearby ${have.length - before}/${got.length}`);
  }
  if (have.length > start) { gallery[key] = have; await writeFile(FILE, JSON.stringify(gallery, null, 1) + '\n'); }
  console.log(`${b.id}: ${start} -> ${have.length}${e ? '' : ' (no Wikidata item)'} [${notes.join(', ')}]`);
}
const still = buildings.filter((b) => (gallery[`b:${b.id}`] || []).length < 7).map((b) => `${b.id}=${(gallery[`b:${b.id}`] || []).length}`);
console.log(`\n${calls} requests. Under 7 photos: ${still.length}\n${still.join(' ')}`);
