'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  ['/buildings', 'Architecture'],
  ['/architects', 'Architects & Studios'],
  ['/movements', 'Movements'],
  ['/latest', 'Latest'],
  ['/study', 'Study'],
];

export default function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="Architect Hub home">
          <span className="brand-mark" aria-hidden="true" />
          Architect Hub
        </Link>
        <nav aria-label="Main">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
