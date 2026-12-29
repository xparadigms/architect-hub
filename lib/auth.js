// Shared-password gate. The password comes from the SITE_PASSWORD environment variable
// (never commit it). The cookie holds a hash, so the password itself is not stored in the browser.
export const AUTH_COOKIE = 'hub_auth';

export async function tokenFor(password) {
  const data = new TextEncoder().encode(`architect-hub:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Only allow same-site paths as the post-login destination.
export const safeNext = (next) => (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/');
