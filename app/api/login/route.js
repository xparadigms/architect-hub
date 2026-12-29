import { NextResponse } from 'next/server';
import { AUTH_COOKIE, tokenFor, safeNext } from '@/lib/auth';

export async function POST(request) {
  const form = await request.formData();
  const next = safeNext(form.get('next'));
  const password = process.env.SITE_PASSWORD;
  const origin = new URL(request.url).origin;
  if (!password || form.get('password') !== password) {
    const back = new URL('/login', origin);
    back.searchParams.set('error', '1');
    if (next !== '/') back.searchParams.set('next', next);
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(new URL(next, origin), 303);
  res.cookies.set(AUTH_COOKIE, await tokenFor(password), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
