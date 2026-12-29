import NewsExplorer from '@/components/News';
import { newsDate } from '@/lib/format';
import { getNews } from '@/lib/feeds';
import Link from 'next/link';
import { feeds, calendar } from '@/data/extras';
import { years } from '@/data/years';
import { getArchitect, getBuilding } from '@/lib/data';
import Paras from '@/components/Paras';

export const revalidate = 900;
export const metadata = { title: 'Latest: year-by-year analysis and news' };

export default async function Latest() {
  const news = await getNews();
  const down = news.status.filter((s) => !s.ok).map((s) => s.name);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(news.fetchedAt));
  return (
    <div className="wrap page">
      <p className="eyebrow">Latest developments</p>
      <h1>Architecture year by year, {years[years.length - 1].year}–{years[0].year}</h1>
      <p className="lede">
        What each year was about: the arguments, the buildings that opened and the prizes, newest first. Live headlines follow below.
      </p>
      <p className="year-nav">
        {years.map((y) => <a key={y.year} href={`#y${y.year}`}>{y.year}</a>)}
        <a href="#news">Live news</a>
      </p>

      {years.map((y) => (
        <section key={y.year} id={`y${y.year}`} className="year">
          <div className="prose">
            <p className="year-num">{y.year}</p>
            <h2>{y.title}</h2>
            <Paras className="summary" text={y.summary} />
            {y.themes.map((t) => (
              <div key={t.h}>
                <h3>{t.h}</h3>
                <Paras text={t.p} />
              </div>
            ))}
            {y.note && <p className="muted small" style={{ marginTop: '1.5rem' }}>{y.note}</p>}
          </div>
          <aside className="year-side">
            <h3>Buildings of the year</h3>
            <ul>
              {y.buildings.map((b) => (
                <li key={b.name}>
                  <strong>{b.b && getBuilding(b.b) ? <Link href={`/buildings/${b.b}`}>{b.name}</Link> : b.name}</strong>
                  <span className="muted">
                    {b.a && getArchitect(b.a) ? <Link href={`/architects/${b.a}`}>{b.by}</Link> : b.by} · {b.place}
                  </span>
                </li>
              ))}
            </ul>
            <h3>Prizes and events</h3>
            <ul>
              {Object.entries(y.awards).map(([k, v]) => (
                <li key={k}><span className="muted small">{k}</span><span>{v}</span></li>
              ))}
            </ul>
          </aside>
        </section>
      ))}

      <h2 id="news" style={{ marginTop: '4rem' }}>Live news</h2>
      <p className="muted">
        Headlines from {feeds.length} architecture publications, merged and sorted by date. Stories that mention an architect or building in this hub are linked back to its page.
      </p>
      <p className="muted small">
        Updated {newsDate(news.fetchedAt)} at {time} UTC; refreshes about every 15 minutes.
        {down.length > 0 && ` Could not reach: ${down.join(', ')}.`}
      </p>

      {news.items.length ? (
        <NewsExplorer items={news.items} sources={news.status.filter((s) => s.ok).map((s) => s.name)} />
      ) : (
        <p className="empty">None of the news feeds could be reached just now. The page retries automatically; meanwhile the sources below link straight to each publication.</p>
      )}

      <section className="section two-col wide-gap">
        <div>
          <h2>Sources</h2>
          <ul className="plain link-list">
            {feeds.map((f) => (
              <li key={f.name}>
                <a href={f.site} target="_blank" rel="noopener noreferrer">{f.name} ↗</a>
                <span className="muted small">{f.about}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>The yearly calendar</h2>
          <ul className="plain link-list">
            {calendar.map((c) => (
              <li key={c.name}>
                <a href={c.url} target="_blank" rel="noopener noreferrer">{c.name} ↗</a>
                <span className="muted small"><strong>{c.when}.</strong> {c.about}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
