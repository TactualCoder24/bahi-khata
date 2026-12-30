import test from 'node:test';
import assert from 'node:assert/strict';
import { sharpness } from '../src/sharp.js';
const w = 60, h = 60;
const stripes = Float32Array.from({ length: w * h }, (_, i) => (Math.floor((i % w) / 20) % 2 ? 230 : 30));
const soft = stripes.map((_, i) => { let s = 0, n = 0; for (let d = -6; d <= 6; d++) { const x = (i % w) + d; if (x >= 0 && x < w) { s += stripes[Math.floor(i / w) * w + x]; n++; } } return s / n; });
test('sharp print scores far above blurred print', () => assert.ok(sharpness(stripes, w, h) > 5 * sharpness(soft, w, h)));
test('a blank photo scores zero', () => assert.equal(sharpness(new Float32Array(w * h).fill(200), w, h), 0));
