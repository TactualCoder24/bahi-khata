// Whole businesses, with the expected path worked out by reading the documents in sources/, not by running the code. Not checked by a chartered accountant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decide } from '../src/gst/rules.js';

const rows = readFileSync(new URL('../eval/cases.csv', import.meta.url), 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.match(/("[^"]*"|[^,]*)(?:,|$)/g).map(x => x.replace(/,$/, '').replace(/^"|"$/g, '')));
for (const [n, business, state, sells, lakh, facts, path, rule] of rows) test(`case ${n}, ${business} in ${state}: ${path} (${rule})`, () => {
  const f = { state, sells, turnover: lakh * 1e5, interstate: false, online: false, exempt: 'no', specialGoods: false, composition: false };
  for (const x of facts.split(' ').filter(Boolean)) { const [k, v] = x.split('='); f[k] = v || (k === 'exempt' ? 'yes' : true); }
  assert.equal(decide(f).path, path);
});
