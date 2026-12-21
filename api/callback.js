import { config, seal, unseal, readCookie, cookie } from './_lib.js';

export default async function handler(req, res) {
  const c = config();
  const q = new URL(req.url, c.appUrl).searchParams;
  const pending = unseal(readCookie(req, 'rl_oauth') || '');
  const fail = (reason) => res.writeHead(302, { Location: `/?error=${reason}` }).end();

  if (q.get('error')) return fail('denied');
  if (!pending || !q.get('code') || q.get('state') !== pending.state) return fail('state');

  const r = await fetch(c.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: q.get('code'),
      client_id: c.clientId,
      client_secret: c.clientSecret,
    }),
  });
  const token = r.ok ? await r.json().catch(() => null) : null;
  if (!token?.access_token) return fail('token');

  const maxAge = Math.min(Number(token.expires_in) || 3600, 3600);
  res.setHeader('Set-Cookie', [
    cookie('rl_session', seal({ t: token.access_token }), maxAge),
    cookie('rl_oauth', '', 0),
  ]);
  res.setHeader('Cache-Control', 'no-store');
  res.writeHead(302, { Location: '/?connected=1' }).end();
}
