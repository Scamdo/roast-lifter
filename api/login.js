import crypto from 'node:crypto';
import { config, seal, cookie } from './_lib.js';

export default function handler(req, res) {
  const c = config();
  const state = crypto.randomBytes(16).toString('base64url');
  const url = new URL(c.authorizeUrl);
  url.search = new URLSearchParams({
    client_id: c.clientId,
    redirect_uri: `${c.appUrl}/api/callback`,
    state,
  }).toString();
  res.setHeader('Set-Cookie', cookie('rl_oauth', seal({ state }), 600));
  res.setHeader('Cache-Control', 'no-store');
  res.writeHead(302, { Location: url.toString() }).end();
}
