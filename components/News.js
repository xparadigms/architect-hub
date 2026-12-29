'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { newsDate } from '@/lib/format';


export function NewsItem({ item, compact = false }) {
  return (
    <article className={compact ? 'news-item compact' : 'news-item'}>
      {!compact && item.image && (
        <a href={item.link} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="news-thumb">
          <img src={item.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.parentElement.style.display = 'none')} />
        </a>
      )}
      <div>
        <p className="eyebrow">{item.source}{item.date && ` · ${newsDate(item.date)}`}</p>
        <h3><a href={item.link} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
        {!compact && item.summary && <p className="muted small">{item.summary}</p>}
        {item.topics.length > 0 && (
          <p className="tags">
            {item.topics.map((t) => (
              <Link key={t.type + t.id} href={`/${t.type === 'architect' ? 'architects' : 'buildings'}/${t.id}`} className="tag-accent">
                In the hub: {t.label}
              </Link>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

export default function NewsExplorer({ items, sources }) {
  const [q, setQ] = useState('');
  const [source, setSource] = useState('All');
  const [hubOnly, setHubOnly] = useState(false);
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return items.filter(
      (i) => (source === 'All' || i.source === source) && (!hubOnly || i.topics.length) &&
        (!n || `${i.title} ${i.summary}`.toLowerCase().includes(n)),
    );
  }, [items, q, source, hubOnly]);
  const hubCount = items.filter((i) => i.topics.length).length;

  return (
    <>
      <div className="filters">
        <div className="filter-top">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter headlines…" aria-label="Filter headlines" />
        </div>
        <div className="chips" role="group" aria-label="Source">
          <span className="chips-label">Source</span>
          {['All', ...sources].map((s) => (
            <button key={s} type="button" className={source === s ? 'chip on' : 'chip'} aria-pressed={source === s} onClick={() => setSource(s)}>{s}</button>
          ))}
        </div>
        <div className="chips">
          <span className="chips-label">Focus</span>
          <button type="button" className={hubOnly ? 'chip on' : 'chip'} aria-pressed={hubOnly} onClick={() => setHubOnly(!hubOnly)}>
            Mentions architects or buildings in this hub ({hubCount})
          </button>
        </div>
      </div>
      <p className="muted small count" aria-live="polite">{shown.length} stories</p>
      {shown.length ? (
        <div className="news-list">{shown.map((i) => <NewsItem key={i.link} item={i} />)}</div>
      ) : (
        <p className="empty">No stories match these filters.</p>
      )}
    </>
  );
}
