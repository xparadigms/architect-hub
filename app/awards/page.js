import Link from 'next/link';
import { awards, otherAwards } from '@/data/awards';
import { architects, buildings } from '@/lib/data';

export const metadata = { title: 'Architecture awards and who received them' };

// Extra spellings under which hub architects appear in award lists.
const ALIASES = {
  'francis-kere': ['Francis Kéré'], 'rem-koolhaas': ['OMA'], 'norman-foster': ['Foster + Partners', 'Foster Associates'], 'zaha-hadid': ['Zaha Hadid Architects'],
  'richard-rogers': ['Richard Rogers Partnership', 'Rogers Stirk Harbour'], 'david-chipperfield': ['David Chipperfield Architects'], sanaa: ['SANAA'], 'im-pei': ['I. M. Pei'],
};
const norm = (s) => s.toLowerCase();
const architectIn = (text) => architects.find((a) => [a.name, ...(ALIASES[a.id] || [])].some((n) => norm(text).includes(norm(n))));
const buildingIn = (text) => text && buildings.find((b) => norm(text).includes(norm(b.name)));

export default function Awards() {
  const tally = {};
  for (const aw of awards.filter((x) => x.id !== 'stirling' && x.id !== 'eu-mies')) {
    for (const [, who] of aw.winners) { const a = architectIn(who); if (a) (tally[a.id] ||= { a, list: [] }).list.push(aw.name.replace(/ \(Architecture\)| Architecture Prize/, '')); }
  }
  const most = Object.values(tally).sort((x, y) => y.list.length - x.list.length || x.a.name.localeCompare(y.a.name)).filter((x) => x.list.length >= 2);
  return (
    <div className="wrap page">
      <p className="eyebrow">Awards</p>
      <h1>The major prizes and who received them</h1>
      <p className="lede">
        Six awards that shape reputations in architecture, with their recipients, newest first. Names and buildings analysed in this hub are linked.
      </p>
      <p className="year-nav">{awards.map((a) => <a key={a.id} href={`#${a.id}`}>{a.name.split(' – ').pop().replace(' (Architecture)', '')}</a>)}</p>

      {most.length > 0 && (
        <section className="section">
          <h2>Most honoured in this hub</h2>
          <p className="muted">Architects in the hub who hold two or more of the four lifetime honours listed here.</p>
          <ul className="plain honours">
            {most.map(({ a, list }) => <li key={a.id}><Link href={`/architects/${a.id}`}>{a.name}</Link> <span className="muted small">{list.join(' · ')}</span></li>)}
          </ul>
        </section>
      )}

      {awards.map((aw) => (
        <section key={aw.id} id={aw.id} className="section award">
          <h2>{aw.name}</h2>
          <p className="muted small">Since {aw.since} · {aw.by} · <a href={aw.url} target="_blank" rel="noopener noreferrer">Official site ↗</a></p>
          <p style={{ maxWidth: '46rem' }}>{aw.about}</p>
          <table className="works">
            <thead><tr><th>Year</th><th>Recipient</th><th>{aw.col || ''}</th></tr></thead>
            <tbody>
              {aw.winners.map(([year, who, note]) => {
                const a = architectIn(who);
                const b = buildingIn(note);
                return (
                  <tr key={year}>
                    <td>{year}</td>
                    <td>{a ? <Link href={`/architects/${a.id}`}>{who}</Link> : who}</td>
                    <td>{b ? <Link href={`/buildings/${b.id}`}>{note}</Link> : note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}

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
