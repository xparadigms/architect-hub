import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap page">
      <p className="eyebrow">404</p>
      <h1>That page isn’t in the hub</h1>
      <p className="lede">The link may be out of date. Try the <Link href="/buildings">building analyses</Link> or the <Link href="/architects">architects and studios</Link>.</p>
    </div>
  );
}
