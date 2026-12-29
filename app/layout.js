import { Inter, Fraunces } from 'next/font/google';
import Link from 'next/link';
import Header from '@/components/Header';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Fraunces({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });

export const metadata = {
  title: { default: 'Architect Hub — study architecture and follow what’s new', template: '%s — Architect Hub' },
  description: 'Analyses of landmark buildings, profiles of 30 architects and studios, movements, study tracks and a live feed of architecture news.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-row">
            <p>Architect Hub. A study companion for architecture.</p>
            <p className="muted small">
              Photographs are loaded from Wikimedia Commons under their respective licences; each analysis links to its source page.
              News headlines link to the original publishers. <Link href="/study">Your study record</Link> is stored only in your browser.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
