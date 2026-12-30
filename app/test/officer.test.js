import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPapers, sameAddress } from '../src/gst/officer.js';

const A = 'Shop 4, Laxmi Road, Pune 411030';
const ok = { premises: 'rented', registered: true, constitution: 'proprietor', address: A,
  papers: { photo: {}, agreement: { address: A }, ownership: { address: A } } };
const codes = (p) => checkPapers(p).findings.map(f => f.code);

test('complete papers raise nothing', () => assert.deepEqual(codes(ok), []));
test('abbreviations are not a mismatch', () => assert.ok(sameAddress('Shop No. 4, Laxmi Rd, Pune-411030', A)));
test('a different shop number is a mismatch', () => assert.ok(!sameAddress('Shop 14, Laxmi Road, Pune 411030', A)));
test('bill with another address is flagged', () => assert.deepEqual(codes({ ...ok, papers: { ...ok.papers, ownership: { address: 'Shop 14, Laxmi Road, Pune 411030' } } }), ['ADDRESS_MISMATCH']));
test('unregistered agreement needs landlord ID', () => assert.deepEqual(codes({ ...ok, registered: false }), ['MISSING']));
test('no landlord ID needed if the bill is in the tenant name', () => assert.deepEqual(codes({ ...ok, registered: false, billInMyName: true }), []));
test('blurred paper is flagged', () => assert.deepEqual(codes({ ...ok, papers: { ...ok.papers, agreement: { address: A, unclear: true } } }), ['UNCLEAR']));
test('address without a PIN is incomplete', () => assert.ok(codes({ ...ok, address: 'Laxmi Road, Pune' }).includes('ADDRESS_INCOMPLETE')));
test('partnership needs its deed', () => assert.deepEqual(codes({ ...ok, constitution: 'partnership' }), ['MISSING']));
test('family premises need consent letter and owner ID', () => {
  const need = checkPapers({ ...ok, premises: 'family', papers: {} }).needed.map(n => n.id);
  assert.ok(need.includes('consent') && need.includes('ownerId'));
});
test('cancelled GSTIN is flagged', () => assert.deepEqual(codes({ ...ok, cancelledGstin: true }), ['CANCELLED_GSTIN']));
import { addressDiff } from '../src/gst/officer.js';
test('the differing part of two addresses is marked', () => {
  const marked = addressDiff('Shop 14, Laxmi Rd, Pune 411030', 'Shop 4, Laxmi Road, Pune 411030').filter(p => p.differs).map(p => p.text);
  assert.deepEqual(marked, ['14,']);
});
