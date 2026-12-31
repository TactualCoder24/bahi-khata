import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOURCES } from '../src/gst/rules.js';
const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
for (const [id, s] of Object.entries(SOURCES))
  test(`${id}: the quote is really in the official document`, () => {
    const text = readFileSync(new URL('../sources/' + s.file.replace('.pdf', '.txt'), import.meta.url), 'utf8');
    assert.ok(s.quote && flat(text).includes(flat(s.quote)), s.quote);
  });

import { PARA_QUOTES } from '../src/gst/officer.js';
const circular = flat(readFileSync(new URL('../sources/circular-257-2026.txt', import.meta.url), 'utf8'));
for (const [para, quote] of Object.entries(PARA_QUOTES)) test(`${para}: quote is exact`, () => assert.ok(circular.includes(flat(quote)), quote));

import { LETTERS } from '../src/gst/letters.js';
for (const l of Object.values(LETTERS)) test(`${l.annex}: every line is the official wording`, () => { for (const x of l.lines) assert.ok(circular.includes(flat(x)), x); });

import { ITEMS, gstFree } from '../src/gst/items.js';
const rates = flat(readFileSync(new URL('../sources/gst-rates-2026.txt', import.meta.url), 'utf8'));
test('every everyday item is really in the official rate chart', () => { for (const i of ITEMS) assert.ok(rates.includes(flat(i.quote)), i.name); });
test('unknown goods are not guessed', () => { assert.equal(gstFree('kirana store'), null); assert.equal(gstFree('khadi kapda'), null); assert.equal(gstFree('vegetables and clothes').value, 'no'); });

const today = flat(readFileSync(new URL('../sources/law-now.txt', import.meta.url), 'utf8')).replace(/[^a-z0-9]/g, '');
for (const [id, s] of Object.entries(SOURCES)) if (/^cgst-(act|rules)/.test(s.file))
  test(`${id}: the quote is still the law today`, () => assert.ok(today.includes(flat(s.quote).replace(/[^a-z0-9]/g, '')), s.quote));
