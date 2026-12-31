// The landing page's game must agree with the guide's real check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASE, SPOTS } from '../src/desk.js';
import { checkPapers } from '../src/gst/officer.js';
import { bestVoice } from '../src/voice.js';

test('the officer check finds exactly the mistakes in the game', () => assert.deepEqual(checkPapers(CASE).findings.map(f => f.code).sort(), Object.keys(SPOTS).sort()));
test('with the mistakes fixed, nothing is left to question', () => {
  const good = structuredClone(CASE); good.address = 'Shop 4, Station Road, Pune 411030'; good.papers.ownership = { address: good.address, name: 'Anil Deshpande' };
  assert.deepEqual(checkPapers(good).findings, []);
});
test('the most natural voice in the right language is used', () => {
  const v = [{ name: 'Microsoft Heera', lang: 'en-IN' }, { name: 'Microsoft Neerja Online (Natural)', lang: 'en-IN' }, { name: 'Google US English', lang: 'en-US' }, { name: 'Google \u0939\u093f\u0928\u094d\u0926\u0940', lang: 'hi_IN' }];
  assert.match(bestVoice(v, 'en-IN').name, /Neerja/); assert.match(bestVoice(v, 'hi-IN').name, /Google/); assert.equal(bestVoice([], 'hi-IN'), null);
});
