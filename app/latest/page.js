import NewsExplorer from '@/components/News';
import { newsDate } from '@/lib/format';
import { getNews } from '@/lib/feeds';
import { feeds, calendar } from '@/data/extras';

export const revalidate = 900;
export const metadata = { title: 'Latest architecture news' };

export default async function Latest() {
  const news = await getNews();
  const down = news.status.filter((s) => !s.ok).map((s) => s.name);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(news.fetchedAt));
  return (
    <div className="wrap page">
      <p className="eyebrow">Latest developments</p>
      <h1>What’s being built and argued about</h1>
      <p className="lede">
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
