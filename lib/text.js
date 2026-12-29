// Splits running text into short paragraphs: no paragraph has more than `max` sentences.
// Nothing is cut; a longer text simply becomes several paragraphs of even length.

// A full stop after one of these does not end a sentence.
const ABBREVIATIONS = new Set(['st', 'dr', 'mr', 'mrs', 'ms', 'prof', 'sr', 'jr', 'mt', 'no', 'nos', 'vs', 'etc', 'ca', 'c', 'approx', 'fig', 'vol', 'ed', 'co', 'ltd', 'inc', 'ave', 'bros', 'gen', 'col', 'sq', 'ft', 'e.g', 'i.e', 'cf', 'pp', 'p', 'est', 'ste', 'arch', 'eng']);

export function sentences(text) {
  const out = [];
  let start = 0;
  // A sentence ends at . ! or ? (with an optional closing quote or bracket) followed by a space and a capital, digit or opening quote.
  const end = /[.!?…]+[”’"')\]]*\s+(?=[“‘"'(\[]?[\p{Lu}\d])/gu;
  let m;
  while ((m = end.exec(text))) {
    const before = text.slice(start, m.index);
    const word = before.match(/([\p{L}\p{N}.’']+)$/u)?.[1] || '';
    const stop = text[m.index] === '.';
    // "I. M. Pei", "S. R. Crown Hall", "U.S. pavilion", "St. Mary", "c. 1250", "No. 5"
    if (stop && (ABBREVIATIONS.has(word.toLowerCase()) || /^(\p{Lu}\.)*\p{Lu}$/u.test(word))) continue;
    out.push(text.slice(start, m.index + m[0].length).trim());
    start = m.index + m[0].length;
  }
  const rest = text.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

export function paragraphs(text, max = 3) {
  if (!text) return [];
  const all = sentences(text);
  const count = Math.ceil(all.length / max);
  const out = [];
  // Spread the sentences evenly, so five become 3 + 2 rather than 3 + 1 + 1.
  for (let i = 0, used = 0; i < count; i++) {
    const take = Math.ceil((all.length - used) / (count - i));
    out.push(all.slice(used, used + take).join(' '));
    used += take;
  }
  return out;
}
