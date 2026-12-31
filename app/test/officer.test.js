import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPapers, sameAddress, neededPapers, PREMISES, CONSTITUTIONS, PARA_QUOTES } from '../src/gst/officer.js';
import { letterFor } from '../src/gst/letters.js';

const A = 'Shop 4, Laxmi Road, Pune 411030';
const ok = { premises: 'rented', registered: false, constitution: 'proprietor', address: A,
  papers: { photo: {}, agreement: { address: A }, ownership: { address: A } } };
const codes = (p) => checkPapers(p).findings.map(f => f.code);

test('complete papers raise nothing', () => assert.deepEqual(codes(ok), []));
test('abbreviations are not a mismatch', () => assert.ok(sameAddress('Shop No. 4, Laxmi Rd, Pune-411030', A)));
test('a different shop number is a mismatch', () => assert.ok(!sameAddress('Shop 14, Laxmi Road, Pune 411030', A)));
test('bill with another address is flagged', () => assert.deepEqual(codes({ ...ok, papers: { ...ok.papers, ownership: { address: 'Shop 14, Laxmi Road, Pune 411030' } } }), ['ADDRESS_MISMATCH']));
const without = (p, id) => { const papers = { ...p.papers }; delete papers[id]; return { ...p, papers }; };
test('a registered agreement is enough on its own', () => assert.deepEqual(codes(without({ ...ok, registered: true }, 'ownership')), []));
test('an agreement that is not registered needs a landlord paper too', () => assert.deepEqual(codes(without(ok, 'ownership')), ['MISSING']));
test("nobody is asked for the landlord's identity proof", () => { for (const premises of Object.keys(PREMISES)) assert.ok(!neededPapers({ premises }).some(n => /identity proof/i.test(n.label))); });
test('every paper points to a quoted paragraph', () => { for (const premises of Object.keys(PREMISES)) for (const registered of [true, false]) for (const billInMyName of [true, false]) for (const constitution of Object.keys(CONSTITUTIONS)) {
  const r = checkPapers({ premises, registered, billInMyName, constitution, address: 'Pune', cancelledGstin: true, state: 'Gujarat' });
  assert.ok(r.needed.length >= 2); for (const x of [...r.needed, ...r.notNeeded, ...r.findings]) assert.ok(PARA_QUOTES[x.para], x.para);
} });
test('letters are filled with what is known and keep the other blanks', () => {
  const l = letterFor({ premises: 'family', applicant: 'Asha', address: A, papers: { ownership: { name: 'Ravi' } } }).lines.join(' ');
  assert.match(l, /I\/We, Ravi/); assert.match(l, /permitted Asha/); assert.ok(l.includes(A)); assert.match(l, /\[Owner’s PAN\]/);
  assert.equal(letterFor({ premises: 'owned' }), null);
});
test('a bill in the tenant name replaces the landlord paper', () => assert.deepEqual(codes({ ...ok, registered: false, billInMyName: true }), []));
test('blurred paper is flagged', () => assert.deepEqual(codes({ ...ok, papers: { ...ok.papers, agreement: { address: A, unclear: true } } }), ['UNCLEAR']));
test('address without a PIN is incomplete', () => assert.ok(codes({ ...ok, address: 'Laxmi Road, Pune' }).includes('ADDRESS_INCOMPLETE')));
test('partnership needs its deed', () => assert.deepEqual(codes({ ...ok, constitution: 'partnership' }), ['MISSING']));
test('family premises need a consent letter and a paper in the owner name', () => {
  const need = checkPapers({ ...ok, premises: 'family', papers: {} }).needed.map(n => n.id);
  assert.ok(need.includes('consent') && need.includes('ownership'));
});
test('cancelled GSTIN is flagged', () => assert.deepEqual(codes({ ...ok, cancelledGstin: true }), ['CANCELLED_GSTIN']));
import { addressDiff } from '../src/gst/officer.js';
test('the differing part of two addresses is marked', () => {
  const marked = addressDiff('Shop 14, Laxmi Rd, Pune 411030', 'Shop 4, Laxmi Road, Pune 411030').filter(p => p.differs).map(p => p.text);
  assert.deepEqual(marked, ['14,']);
});
