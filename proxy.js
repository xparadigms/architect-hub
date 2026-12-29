import { NextResponse } from 'next/server';
import { AUTH_COOKIE, tokenFor } from '@/lib/auth';

// Every page needs the shared password. Fails closed if SITE_PASSWORD is not configured.
export async function proxy(request) {
  const password = process.env.SITE_PASSWORD;
  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (password && cookie && cookie === (await tokenFor(password))) return NextResponse.next();
  const url = request.nextUrl.clone();
  const next = url.pathname + url.search;
  url.pathname = '/login';
  url.search = next === '/' ? '' : `?next=${encodeURIComponent(next)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/((?!login|api/login|_next/static|_next/image|icon.svg|favicon.ico).*)'] };
