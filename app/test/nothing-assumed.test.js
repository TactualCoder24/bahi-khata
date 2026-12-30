import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newCase, hear } from '../src/interview.js';
import { buildPack } from '../src/pack.js';
import { LIMITS } from '../src/gst/limits.js';
import { decide } from '../src/gst/rules.js';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const c = newCase(); for (const l of ['Saree shop in Pune, saal ka 12 lakh, we send to Gujarat', 'taxable', 'no']) hear(c, l);

test('no paper list or draft until the owner says what kind of business and premises it is', () => {
  for (const known of [{}, { premises: 'owned' }, { constitution: 'proprietor' }]) {
    const p = buildPack(c, { ...known, papers: {} });
    assert.equal(p.registering, true); assert.equal(p.draft, null); assert.deepEqual(p.needed, []); assert.match(p.steps[0], /business type|premises/);
  }
});
test('the general paper answer does not assume the owner rents', () => assert.doesNotMatch(hear(c, 'kaunse documents chahiye?', null, { papers: {} }).text, /landlord|not registered/i));
test('legal amounts live only in limits.js', () => {
  const code = read('src/gst/rules.js').replace(/export const SOURCES[\s\S]*?\n};/, '') + read('src/pack.js');
  assert.doesNotMatch(code, /₹\s?\d|\d+ \* (LAKH|CRORE)/);
});
test('no made-up people or shops in the app itself', () => assert.doesNotMatch(['main.js', 'landing.js', 'index.html', 'app.html'].map(read).join(''), /Meena|Laxmi|Kulkarni/));
test('changing a limit changes both the decision and the wording', () => {
  const f = { state: 'Maharashtra', sells: 'goods', exempt: 'no', turnover: LIMITS.goods.amount + 1, interstate: false, online: false, specialGoods: false, composition: false };
  assert.equal(decide(f).path, 'REGULAR'); assert.match(decide(f).reasons[0].text, /₹40 lakh/);
});
