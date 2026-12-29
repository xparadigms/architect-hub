import { unstable_cache } from 'next/cache';
import { feeds } from '@/data/extras';
import { architects } from '@/data/architects';
import { buildings } from '@/data/buildings';

// Extra names an architect or studio appears under in headlines.
// Entries in CASE_SENSITIVE are acronyms that would otherwise match ordinary words.
const ALIASES = {
  'heatherwick-studio': ['Heatherwick'],
  'jorn-utzon': ['Utzon'],
  'mies-van-der-rohe': ['Mies van der Rohe'],
  'antoni-gaudi': ['Gaudí', 'Gaudi'],
  'oscar-niemeyer': ['Niemeyer'],
  'luis-barragan': ['Barragán', 'Barragan'],
  'kenzo-tange': ['Kenzo Tange', 'Kenzō Tange'],
  'im-pei': ['I. M. Pei', 'I.M. Pei', 'IM Pei'],
  'frank-gehry': ['Gehry'],
  'zaha-hadid': ['Zaha Hadid', 'ZHA'],
  'norman-foster': ['Foster + Partners', 'Foster and Partners', 'Norman Foster'],
  'renzo-piano': ['Renzo Piano', 'RPBW'],
  'richard-rogers': ['Richard Rogers', 'RSHP', 'Rogers Stirk Harbour'],
  'rem-koolhaas': ['Koolhaas', 'OMA'],
  'herzog-de-meuron': ['Herzog & de Meuron', 'Herzog and de Meuron', 'Herzog de Meuron'],
  'peter-zumthor': ['Zumthor'],
  sanaa: ['SANAA', 'Kazuyo Sejima', 'Ryue Nishizawa'],
  'kengo-kuma': ['Kengo Kuma'],
  'bjarke-ingels': ['Bjarke Ingels', 'BIG'],
  'jean-nouvel': ['Jean Nouvel'],
  'alvaro-siza': ['Álvaro Siza', 'Alvaro Siza'],
  'david-chipperfield': ['Chipperfield'],
  'francis-kere': ['Francis Kéré', 'Francis Kere', 'Kéré Architecture'],
  'lina-bo-bardi': ['Bo Bardi'],
  'alvar-aalto': ['Aalto'],
  'louis-kahn': ['Louis Kahn', 'Louis I. Kahn'],
};
const CASE_SENSITIVE = new Set(['ZHA', 'OMA', 'BIG', 'RPBW', 'RSHP', 'SANAA']);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = (terms) => {
  const loose = terms.filter((t) => !CASE_SENSITIVE.has(t));
  const strict = terms.filter((t) => CASE_SENSITIVE.has(t));
  const res = [];
  if (loose.length) res.push(new RegExp(`(?<![\\p{L}\\p{N}])(?:${loose.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'iu'));
  if (strict.length) res.push(new RegExp(`(?<![\\p{L}\\p{N}])(?:${strict.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'u'));
  return (text) => res.some((r) => r.test(text));
};

const TOPICS = [
  ...architects.map((a) => ({ type: 'architect', id: a.id, label: a.name, test: matcher([a.name, ...(ALIASES[a.id] || [])]) })),
  ...buildings.map((b) => ({ type: 'building', id: b.id, label: b.name, test: matcher([b.name.replace(/\s*\(.*\)$/, '')]) })),
];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}
const cdata = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? cdata(m[1]).trim() : '';
};
const httpUrl = (u) => {
  try {
    const url = new URL(decode(u.trim()));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

function summarise(html) {
  // Atom feeds deliver escaped HTML; RSS delivers it inside CDATA.
  const raw = /&lt;\w/.test(html) && !/<p[\s>]/i.test(html) ? decode(html) : html;
  const paras = raw.match(/<p[\s>][\s\S]*?<\/p>/gi) || [raw];
  for (const p of paras) {
    const withoutLinks = text(p.replace(/<a[\s>][\s\S]*?<\/a>/gi, ''));
    const full = text(p);
    if (withoutLinks.length < 30 || /^The post\b/.test(full)) continue;
    return full.length > 230 ? full.slice(0, 227).replace(/\s+\S*$/, '') + '…' : full;
  }
  return '';
}

function firstImage(xml) {
  const m =
    xml.match(/<enclosure[^>]*\surl=["']([^"']+)["']/i) ||
    xml.match(/<media:(?:content|thumbnail)[^>]*\surl=["']([^"']+)["']/i) ||
    cdata(xml).match(/<img[^>]*\ssrc=["']([^"']+)["']/i) ||
    decode(xml).match(/<img[^>]*\ssrc=["']([^"']+)["']/i);
  return m ? httpUrl(m[1]) : null;
}

function parse(xml, source) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.slice(0, 16).flatMap((block) => {
    const title = text(tag(block, 'title'));
    const linkTag = tag(block, 'link');
    const linkAttr = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i) || block.match(/<link[^>]*href=["']([^"']+)["']/i);
    const link = httpUrl(linkTag || (linkAttr ? linkAttr[1] : ''));
    const when = tag(block, 'pubDate') || tag(block, 'published') || tag(block, 'updated') || tag(block, 'dc:date');
    const time = Date.parse(when);
    if (!title || !link) return [];
    const summary = summarise(tag(block, 'description') || tag(block, 'summary') || tag(block, 'content'));
    const haystack = `${title} ${summary}`;
    return [{
      title, link, source: source.name, summary,
      date: Number.isNaN(time) ? null : new Date(time).toISOString(),
      image: firstImage(block),
      topics: TOPICS.filter((t) => t.test(haystack)).map(({ type, id, label }) => ({ type, id, label })),
    }];
  });
}

async function load() {
  const results = await Promise.all(
    feeds.map(async (source) => {
      try {
        const res = await fetch(source.url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; feed-reader)', Accept: 'application/rss+xml, application/atom+xml, text/xml, */*' },
          signal: AbortSignal.timeout(9000),
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const items = parse(await res.text(), source);
        return { name: source.name, ok: items.length > 0, items };
      } catch (e) {
        console.warn(`[news] ${source.name}: ${e.message}`);
        return { name: source.name, ok: false, items: [] };
      }
    }),
  );
  const seen = new Set();
  const items = results
    .flatMap((r) => r.items)
    .filter((i) => (seen.has(i.link) ? false : seen.add(i.link)))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return { items, status: results.map(({ name, ok }) => ({ name, ok })), fetchedAt: new Date().toISOString() };
}

// Parsed result is cached and refreshed at most every 15 minutes across all pages.
export const REVALIDATE = 900;
export const getNews = unstable_cache(load, ['architecture-news-v1'], { revalidate: REVALIDATE });
