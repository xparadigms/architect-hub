import Link from 'next/link';
import { notFound } from 'next/navigation';
import Photo from '@/components/Photo';
import StudyControls from '@/components/StudyControls';
import Gallery from '@/components/Gallery';
import { BuildingCard } from '@/components/Cards';
import { NewsItem } from '@/components/News';
import { architects, getArchitect, imageFor, galleryFor, buildingsBy, movementsFor, buildingCard } from '@/lib/data';
import { getNews } from '@/lib/feeds';
import Paras from '@/components/Paras';

export const revalidate = 900;
export const dynamicParams = false;
export const generateStaticParams = () => architects.map((a) => ({ id: a.id }));

export async function generateMetadata({ params }) {
  const a = getArchitect((await params).id);
  return a ? { title: a.name, description: a.tagline } : {};
}

export default async function ArchitectPage({ params }) {
  const a = getArchitect((await params).id);
  if (!a) notFound();
  const img = imageFor(a);
  const analysed = buildingsBy(a.id);
  const photos = galleryFor(a);
  const styles = movementsFor('a', a.id);
  const news = (await getNews()).items.filter((i) => i.topics.some((t) => t.type === 'architect' && t.id === a.id)).slice(0, 5);
  const host = a.website && new URL(a.website).hostname.replace(/^www\./, '');

  return (
    <article className="wrap page">
      <p className="crumbs"><Link href="/architects">Architects & studios</Link> / {a.kind}</p>
      <div className="profile-head">
        <div>
          <p className="eyebrow">{a.kind} · {a.country} · based in {a.base}</p>
          <h1>{a.name}</h1>
          <p className="credit">{a.life}{a.pritzker && ` · Pritzker Prize ${a.pritzker}`}</p>
          <p className="summary">{a.tagline}</p>
          {a.website && <a className="btn primary" href={a.website} target="_blank" rel="noopener noreferrer">{host} ↗</a>}
        </div>
        <figure>
          <Photo src={img?.thumb} alt={a.pictured || a.name} label={a.name} ratio="4 / 5" eager className="portrait" />
          {img && (
            <figcaption className="muted small">
              {a.pictured ? `Pictured: ${a.pictured}. ` : ''}Photo via Wikimedia Commons. <a href={img.page} target="_blank" rel="noopener noreferrer">Source ↗</a>
            </figcaption>
          )}
        </figure>
      </div>

      <div className="detail">
        <div className="prose">
          <section>
            <h2>Background</h2>
            <Paras text={a.bio} />
          </section>
          <section>
            <h2>Core ideas</h2>
            <ol>{a.ideas.map((i) => <li key={i}>{i}</li>)}</ol>
          </section>
          <section>
            <h2>Key works</h2>
            <table className="works">
              <tbody>
                {a.works.map((w) => (
                  <tr key={w.name}>
                    <td className="num">{w.year}</td>
                    <td>
                      {w.b ? <Link href={`/buildings/${w.b}`}>{w.name}</Link> : w.name}
                      {w.b && <span className="tag-accent inline">Analysis</span>}
                    </td>
                    <td className="muted">{w.place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="lessons">
            <h2>How to study {a.kind === 'Studio' ? 'this studio' : 'this architect'}</h2>
            <Paras text={a.study} />
          </section>
        </div>

        <aside className="side">
          <div className="side-block first">
            <h3>Approach</h3>
            <p className="tags">{a.tags.map((t) => <span key={t}>{t}</span>)}</p>
          </div>
          {styles.length > 0 && (
            <div className="side-block">
              <h3>Movements</h3>
              <p className="tags">{styles.map((m) => <Link key={m.id} href={`/movements#${m.id}`}>{m.name}</Link>)}</p>
            </div>
          )}
          <StudyControls id={`a:${a.id}`} />
        </aside>
      </div>

      {photos.length > 1 && (
        <section className="section">
          <h2>Work in photographs</h2>
          <p className="muted">{photos.length} photographs from the Wikipedia article on {a.name}. Select one to enlarge and read its caption.</p>
          <Gallery items={photos} subject={a.name} />
        </section>
      )}

      {analysed.length > 0 && (
        <section className="section">
          <h2>Analysed in the hub</h2>
          <div className="grid">{analysed.map((b) => <BuildingCard key={b.id} b={buildingCard(b)} />)}</div>
        </section>
      )}

      <section className="section">
        <h2>In the news</h2>
        {news.length ? (
          <div className="news-list">{news.map((i) => <NewsItem key={i.link} item={i} compact />)}</div>
        ) : (
          <p className="empty">
            No current headlines mention {a.name}. <Link href="/latest">See all the latest news →</Link>
          </p>
        )}
      </section>
    </article>
  );
}
