// The five situations the EY brief says the demonstration must include.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newCase, hear } from '../src/interview.js';
import { buildPack, packToText } from '../src/pack.js';

const A = 'Shop 4, Laxmi Road, Pune 411030';
const papers = { premises: 'rented', registered: false, constitution: 'proprietor', address: A, applicant: 'Meena Joshi',
  papers: { photo: {}, agreement: { address: A }, ownership: { address: A } } };
const talk = (c, ...lines) => { for (const l of lines) hear(c, l); return c; };
const meena = () => talk(newCase(), 'Meri Pune mein saree ki dukaan hai, saal ka 28 lakh, sirf Maharashtra mein', 'nahi', 'taxable', 'no');

test('1. a changed fact changes the path', () => {
  const c = meena(); assert.equal(c.result.path, 'NOT_REQUIRED');
  talk(c, 'ab Gujarat bhi bhejte hain', 'no'); assert.equal(c.result.path, 'REGULAR');
});
test('2. missing landlord ID is found and the draft is held back', () => {
  const p = buildPack(talk(meena(), 'ab Gujarat bhi bhejte hain', 'no'), papers);
  assert.ok(p.findings.some(f => f.code === 'MISSING')); assert.equal(p.draft.ready, false);
  assert.ok(p.reply.length > 0);
});
test('3 and 5. an unclear rule becomes a brief for a person', () => {
  const p = buildPack(talk(meena(), 'ab Amazon pe bhi bechte hain'), papers);
  assert.equal(p.path, 'ESCALATE'); assert.ok(p.brief.question); assert.equal(p.draft, null);
  assert.ok(p.groups.unresolved.length > 0);
});
test('4. composition is refused with a reason', () => {
  const p = buildPack(talk(meena(), 'ab Gujarat bhi bhejte hain', 'haan composition chahiye'), papers);
  assert.equal(p.path, 'REGULAR'); assert.ok(p.groups.inapplicable.some(g => /composition/i.test(g.text)));
});
test('the pack never claims approval and says it is a mock', () => {
  const t = packToText(buildPack(talk(meena(), 'ab Gujarat bhi bhejte hain', 'no'), papers));
  assert.match(t, /MOCK/); assert.match(t, /not filed/i); assert.doesNotMatch(t, /\b(is|been) approved\b/i);
});
test('no pack before the facts are known', () => assert.equal(buildPack(talk(newCase(), 'saree shop'), papers), null));
