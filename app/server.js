// Serves Bahi Khata on your own computer: npm start. Online, Vercel serves the pages and the files in api/ instead.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, ready } from './service.js';
import { MAX_BODY } from './guard.js';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.pdf': 'application/pdf', '.txt': 'text/plain' };

async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX_BODY) throw new Error('File is too large'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const server = http.createServer(async (req, res) => {
  const send = (code, data, type = 'application/json') => { res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' }); res.end(type === 'application/json' ? JSON.stringify(data) : data); };
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/') && (req.method === 'POST' || url.pathname === '/api/status')) return send(...await run(url.pathname.slice(5), req.method === 'POST' ? await readBody(req) : {}));
    // Only these can be downloaded. In particular, .env cannot.
    if (url.pathname === '/' && url.searchParams.has('demo')) { res.writeHead(302, { Location: '/app?demo' }); return res.end(); }
    const path = { '/': '/index.html', '/app': '/app.html' }[url.pathname] ?? decodeURIComponent(url.pathname);
    const allowed = /^\/((index|app)\.html|(style|landing)\.css|(main|landing)\.js|src\/[\w/]+\.js)$/.test(path) ? HERE : /^\/sources\/([\w-]+\.pdf|law-now\.txt)$/.test(path) ? HERE : null;
    const file = allowed && normalize(join(allowed, path));
    if (!file || !file.startsWith(normalize(allowed + sep).replace(/[\\/]+$/, ''))) return send(404, 'Not found', 'text/plain');
    return send(200, await readFile(file), TYPES[extname(file)]);
  } catch (e) {
    if (e.code === 'ENOENT') return send(404, 'Not found', 'text/plain');
    console.error(e.message); return send(502, { error: e.message });
  }
});
const PORT = process.env.PORT || 5173;
server.listen(PORT, '127.0.0.1', () => console.log(`Open http://localhost:${PORT}  (AI ${ready ? 'on' : 'off, using browser speech'})`));
