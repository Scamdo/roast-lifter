import { cookie } from './_lib.js';

export default function handler(req, res) {
  res.setHeader('Set-Cookie', [cookie('rl_session', '', 0), cookie('rl_oauth', '', 0)]);
  res.setHeader('Clear-Site-Data', '"cookies", "storage"');
  res.writeHead(302, { Location: '/' }).end();
}
