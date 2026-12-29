import { Suspense } from 'react';
import AwardTabs from '@/components/AwardTabs';
import { awards, otherAwards } from '@/data/awards';
import { architects, buildings } from '@/lib/data';

export const metadata = { title: 'Architecture awards and who received them' };

// Extra spellings under which hub architects appear in award lists.
const ALIASES = {
  'francis-kere': ['Francis Kéré'], 'rem-koolhaas': ['OMA'], 'norman-foster': ['Foster + Partners', 'Foster Associates'], 'zaha-hadid': ['Zaha Hadid Architects'],
  'richard-rogers': ['Richard Rogers Partnership', 'Rogers Stirk Harbour'], 'david-chipperfield': ['David Chipperfield Architects'], sanaa: ['SANAA'], 'im-pei': ['I. M. Pei'],
  'lacaton-vassal': ['Anne Lacaton'], 'grafton-architects': ['Yvonne Farrell'], 'smiljan-radic': ['Smiljan Radić'], 'balkrishna-doshi': ['B. V. Doshi'],
};
// Award citations that name a building differently from the hub.
const BUILDING_ALIASES = { maxxi: 'MAXXI', 'barajas-terminal-4': 'Barajas Airport Terminal 4', '30-st-mary-axe': '30 St Mary Axe', 'neues-museum': 'Neues Museum' };
const norm = (s) => s.toLowerCase();
const architectIn = (text) => architects.find((a) => [a.name, ...(ALIASES[a.id] || [])].some((n) => norm(text).includes(norm(n))));
const buildingIn = (text) => text && buildings.find((b) => [b.name, BUILDING_ALIASES[b.id]].some((n) => n && norm(text).includes(norm(n))));

export default function Awards() {
  const tally = {};
  for (const aw of awards.filter((x) => x.id !== 'stirling' && x.id !== 'eu-mies')) {
    for (const [, who] of aw.winners) { const a = architectIn(who); if (a) (tally[a.id] ||= { id: a.id, name: a.name, list: [] }).list.push(aw.name.replace(/ \(Architecture\)| Architecture Prize/, '')); }
  }
  const most = Object.values(tally).sort((x, y) => y.list.length - x.list.length || x.name.localeCompare(y.name)).filter((x) => x.list.length >= 2);
  const data = awards.map(({ winners, ...aw }) => ({
    ...aw, short: aw.name.split(' – ').pop().replace(' (Architecture)', ''),
    rows: winners.map(([year, who, note]) => ({ year, who, note: note || '', a: architectIn(who)?.id || null, b: buildingIn(note)?.id || null })),
  }));
  return (
    <div className="wrap page">
      <p className="eyebrow">Awards</p>
      <h1>The major prizes and who received them</h1>
      <p className="lede">
        Six awards that shape reputations in architecture, with their recipients, newest first. Choose an award to see its list. Names and buildings analysed in this hub are linked.
      </p>
      <Suspense fallback={null}>
        <AwardTabs awards={data} most={most} />
      </Suspense>

      <section className="section">
        <h2>Other awards worth knowing</h2>
        <ul className="plain link-list">
          {otherAwards.map((o) => (
            <li key={o.name}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.name} ↗</a><span className="muted small">{o.about}</span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
