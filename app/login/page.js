import { safeNext } from '@/lib/auth';

export const metadata = { title: 'Enter password' };

export default async function Login({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="wrap page">
      <div className="login">
        <p className="eyebrow">Private</p>
        <h1>Enter the password</h1>
        <form method="post" action="/api/login">
          <input type="hidden" name="next" value={safeNext(sp.next)} />
          <label htmlFor="password" className="muted small">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
          {sp.error && <p className="error small" role="alert">That password is not right. Try again.</p>}
          <button className="btn primary" type="submit">Enter</button>
        </form>
      </div>
    </div>
  );
}
