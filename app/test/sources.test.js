import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOURCES } from '../src/gst/rules.js';
const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
for (const [id, s] of Object.entries(SOURCES))
  test(`${id}: the quote is really in the official document`, () => {
    const text = readFileSync(new URL('../../sources/' + s.file.replace('.pdf', '.txt'), import.meta.url), 'utf8');
    assert.ok(s.quote && flat(text).includes(flat(s.quote)), s.quote);
  });

import { PARA_QUOTES } from '../src/gst/officer.js';
const instruction = flat(readFileSync(new URL('../../sources/ins-03-2025.txt', import.meta.url), 'utf8').replace(/Page \d of 8/g, ''));
for (const [para, quote] of Object.entries(PARA_QUOTES)) test(`${para}: quote is exact`, () => assert.ok(instruction.includes(flat(quote)), quote));
