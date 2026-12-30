// The online version: what is published, and what protects the shared AI allowance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { guarded, limiter, MAX_BODY } from '../guard.js';

const at = (p) => new URL('../' + p, import.meta.url);
const ask = (body, headers = {}) => new Request('https://bahi.example/api/hear', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { host: 'bahi.example', origin: 'https://bahi.example', 'x-real-ip': '1.1.1.1', ...headers } });
const works = (name = 'hear', may = () => true) => guarded(name, async (n, b) => [200, { n, b }], may);

test('a normal request goes through', async () => { const r = await works()(ask({ text: 'saree shop' })); assert.equal(r.status, 200); assert.equal((await r.json()).b.text, 'saree shop'); });
test('other websites cannot use the AI allowance', async () => {
  assert.equal((await works()(ask({}, { origin: 'https://other.example' }))).status, 403);
  assert.equal((await works()(ask({}, { origin: 'null' }))).status, 403);
});
test('one visitor is limited, others are not', () => {
  const may = limiter(3, 5);
  assert.deepEqual([1, 2, 3, 4].map(t => may('a', t)), [true, true, true, false]); assert.ok(may('b', 4));
  assert.deepEqual([70e3, 71e3, 72e3].map(t => may('a', t)), [true, true, false], 'the daily limit');
  assert.ok(may('a', 9e7), 'the next day');
});
test('a blocked visitor gets a clear answer', async () => assert.equal((await works('hear', () => false)(ask({}))).status, 429));
test('bad and oversized requests are refused', async () => {
  assert.equal((await works()(ask('not json'))).status, 400); assert.equal((await works()(ask('null'))).status, 400);
  assert.equal((await works()(ask({ text: 'x'.repeat(MAX_BODY) }))).status, 413);
  assert.equal((await works('paper')(ask({}))).status, 400); assert.equal((await works('paper')(ask({ file: { type: 'text/html', data: '' } }))).status, 400);
});
test('90 seconds of speech fits in one request', () => assert.ok(90 * 32000 * 4 / 3 + 5000 < MAX_BODY));
test('only public files are published', () => {
  execFileSync(process.execPath, [fileURLToPath(at('build.js'))]);
  assert.deepEqual(readdirSync(at('dist')).sort(), ['app.html', 'index.html', 'landing.css', 'landing.js', 'main.js', 'sources', 'src', 'style.css']);
  assert.ok(existsSync(at('dist/sources/cgst-act.pdf'))); assert.ok(existsSync(at('dist/sources/law-now.txt')));
});
test('every function on Vercel has its file', async () => {
  for (const n of ['hear', 'ask', 'paper']) assert.equal(typeof (await import(at(`api/${n}.js`))).POST, 'function');
  assert.equal((await (await import(at('api/status.js'))).GET()).status, 200); JSON.parse(readFileSync(at('vercel.json'), 'utf8'));
});
