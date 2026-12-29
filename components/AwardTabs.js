'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Paras from '@/components/Paras';

// One award at a time. The open tab is kept in the address (?award=) so Back returns to it.
export default function AwardTabs({ awards, most }) {
  const sp = useSearchParams();
  const tabs = [...awards.map((a) => ({ id: a.id, label: a.short })), { id: 'most-honoured', label: 'Most honoured in this hub' }];
  const initial = tabs.some((t) => t.id === sp.get('award')) ? sp.get('award') : tabs[0].id;
  const [tab, setTab] = useState(initial);
  useEffect(() => {
    const url = tab === tabs[0].id ? window.location.pathname : `${window.location.pathname}?award=${tab}`;
    window.history.replaceState(null, '', url);
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const aw = awards.find((a) => a.id === tab);
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Awards">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="award-panel" className="tab" onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div id="award-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="tab-panel award">
        {aw ? (
          <>
            <h2>{aw.name}</h2>
            <p className="muted small">Since {aw.since} · {aw.by} · <a href={aw.url} target="_blank" rel="noopener noreferrer">Official site ↗</a></p>
            <Paras style={{ maxWidth: '46rem' }} text={aw.about} />
            <table className="works">
              <thead><tr><th>Year</th><th>Recipient</th><th>{aw.col || ''}</th></tr></thead>
              <tbody>
                {aw.rows.map((r) => (
                  <tr key={r.year}>
                    <td>{r.year}</td>
                    <td>{r.a ? <Link href={`/architects/${r.a}`}>{r.who}</Link> : r.who}</td>
                    <td>{r.b ? <Link href={`/buildings/${r.b}`}>{r.note}</Link> : r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <>
            <h2>Most honoured in this hub</h2>
            <p className="muted">Architects in the hub who hold two or more of the four lifetime honours listed here.</p>
            <ul className="plain honours">
              {most.map((m) => <li key={m.id}><Link href={`/architects/${m.id}`}>{m.name}</Link> <span className="muted small">{m.list.join(' · ')}</span></li>)}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
