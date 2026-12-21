// Read-only proxy to the Hevy API. Only the endpoints the roast needs are allowed.
import { config, unseal, readCookie } from './_lib.js';

const ALLOWED = new Set(['/v1/workouts', '/v1/workouts/count', '/v1/exercise_templates', '/v1/user/info']);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  const c = config();
  const q = new URL(req.url, c.appUrl).searchParams;
  const path = q.get('path') || '';
  if (!ALLOWED.has(path)) return res.status(400).json({ error: 'path' });
  const session = unseal(readCookie(req, 'rl_session') || '');
  if (!session?.t) return res.status(401).json({ error: 'not_connected' });

  const target = new URL(path, c.apiBase);
  for (const k of ['page', 'pageSize']) if (q.get(k)) target.searchParams.set(k, q.get(k));
  const r = await fetch(target, { headers: { Authorization: `Bearer ${session.t}`, Accept: 'application/json' } });
  const body = await r.text();
  res.status(r.status).setHeader('Content-Type', 'application/json').send(body || '{}');
}
