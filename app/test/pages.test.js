// The landing page, the guide and the files that must stay private.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { quickCheck } from '../src/quick.js';
import { LIMITS } from '../src/gst/limits.js';

const BASE = 'http://127.0.0.1:5197';
let server;
before(async () => {
  server = spawn(process.execPath, [fileURLToPath(new URL('../server.js', import.meta.url))], { env: { ...process.env, PORT: '5197' } });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', no); });
});
after(() => server.kill());
const get = (p) => fetch(BASE + p, { redirect: 'manual' });

test('the landing page comes first and leads to the guide', async () => {
  const html = await (await get('/')).text();
  for (const id of ['what', 'how', 'decides']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /href="\/app"/);
});
test('the guide opens at /app', async () => { const r = await get('/app'); assert.equal(r.status, 200); assert.match(await r.text(), /id="mic"/); });
test('the old demo link still works', async () => { const r = await get('/?demo'); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), '/app?demo'); });
test('private files are not served', async () => { for (const p of ['/.env', '/server.js', '/service.js', '/guard.js', '/api/hear.js', '/sources/cgst-act.txt', '/package.json', '/src/../.env', '/src/%2e%2e/.env']) assert.equal((await get(p)).status, 404, p); });
test('neither page names the AI provider or a made-up person', async () => {
  for (const p of ['/', '/app', '/landing.js', '/main.js', '/src/site.js']) assert.doesNotMatch(await (await get(p)).text(), /gemini|Meena/i, p);
});
test('the quick check uses the real limits', () => {
  const g = LIMITS.goods.amount, s = LIMITS.general.amount;
  assert.equal(quickCheck({ sells: 'goods', turnover: g, interstate: false }).path, 'NOT_REQUIRED');
  assert.equal(quickCheck({ sells: 'goods', turnover: g + 1, interstate: false }).path, 'REGULAR');
  assert.equal(quickCheck({ sells: 'services', turnover: s + 1, interstate: false }).path, 'REGULAR');
  const far = quickCheck({ sells: 'goods', turnover: 1e5, interstate: true });
  assert.equal(far.path, 'REGULAR'); assert.equal(far.limit, null);
});

test('every document in the footer can be opened', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8'), footer = readFileSync(new URL('../src/site.js', import.meta.url), 'utf8');
  for (const [, f] of footer.matchAll(/file: '([^']+)'/g)) { assert.ok(existsSync(new URL('../sources/' + f, import.meta.url)), f); assert.ok(f.endsWith('.pdf') || server.includes(f.replace('.', '\\.')), f); }
});
