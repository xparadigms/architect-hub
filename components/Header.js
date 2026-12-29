'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  ['/buildings', 'Architecture'],
  ['/architects', 'Architects & Studios'],
  ['/movements', 'Movements'],
  ['/awards', 'Awards'],
  ['/map', 'Map'],
  ['/latest', 'Latest'],
];

// Global navigation: a vertical panel on the right (a drop-down list on small screens).
export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const locked = path === '/login';
  return (
    <header className="site-header">
      <div className="header-row">
        <Link href="/" className="brand" aria-label="Architect Hub home" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true" />
          Architect Hub
        </Link>
        {!locked && (
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
        )}
      </div>
      {!locked && (
        <nav id="main-nav" aria-label="Main" className={open ? 'open' : undefined}>
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
