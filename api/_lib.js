// Shared helpers for the Vercel functions. Nothing is stored server-side:
// the Hevy access token lives only in an encrypted, httpOnly cookie on the user's browser.
import crypto from 'node:crypto';

const env = (k, fallback) => {
  const v = process.env[k] ?? fallback;
  if (v === undefined || v === '') throw new Error(`Missing environment variable ${k}`);
  return v;
};

export const config = () => ({
  clientId: env('HEVY_CLIENT_ID'),
  clientSecret: env('HEVY_CLIENT_SECRET'),
  // Documented at developers.hevy.com/authentication. Scopes are chosen in the Hevy portal, not here.
  authorizeUrl: 'https://hevy.com/oauth/authorize',
  tokenUrl: 'https://hevy.com/api/token',
  apiBase: 'https://api.hevyapp.com',
  // Vercel fills in the live address; APP_URL overrides it (e.g. for a custom domain).
  appUrl: (process.env.APP_URL || `https://${env('VERCEL_PROJECT_PRODUCTION_URL')}`).replace(/\/$/, ''),
});

const key = () => crypto.createHash('sha256').update(`roast-lifter-cookie:${env('HEVY_CLIENT_SECRET')}`).digest();

export function seal(data) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(data), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}

export function unseal(text) {
  try {
    const raw = Buffer.from(text, 'base64url');
    const d = crypto.createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
  } catch {
    return null;
  }
}

export function readCookie(req, name) {
  const header = req.headers.cookie || '';
  const hit = header.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
}

export function cookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
