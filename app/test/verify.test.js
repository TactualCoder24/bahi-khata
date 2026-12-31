// Checking the papers themselves: which paper it is, whose it is, where, and how old.
import test from 'node:test';
import assert from 'node:assert/strict';
import { filePaper, SLOTS } from '../src/verify.js';
import { checkPapers, neededPapers, PREMISES, CONSTITUTIONS, PARA_QUOTES } from '../src/gst/officer.js';
import { newCase } from '../src/interview.js';
import { paperQuestion, takePapers } from '../src/intake.js';

const A = 'Shop 4, Station Road, Pune 411030', today = '2026-12-31';
const base = () => ({ applicant: 'Kavita More', address: A, constitution: 'proprietor', place: '', papers: {} });
const bill = { kind: 'electricity_bill', readable: true, name: 'Anil Deshpande', address: A, date: '2026-12-02' };
const rent = { kind: 'rent_agreement', readable: true, name: 'Anil Deshpande', tenant: 'Kavita More', address: A, validUntil: '2027-10-31', registered: false };
const codes = (papers, more) => checkPapers({ applicant: 'Kavita More', address: A, premises: 'rented', registered: false, constitution: 'proprietor', today, papers: { photo: {}, ...papers }, ...more }).findings.map(f => f.code);

test('each paper goes to its own place, whichever button was used', () => {
  const i = base(); assert.equal(filePaper(i, bill, true).slot, 'ownership'); assert.equal(filePaper(i, rent, true).slot, 'agreement');
  assert.equal(i.papers.agreement.tenant, 'Kavita More'); assert.equal(i.place, 'rented');
});
test('a registered agreement settles the premises', () => { const i = base(); filePaper(i, { ...rent, registered: true }, true); assert.equal(i.place, 'rentedRegistered'); });
test('an agreement does not overwrite what the owner said', () => { const i = { ...base(), place: 'family' }; filePaper(i, rent, true); assert.equal(i.place, 'family'); });
test('an ID card or another paper is not kept', () => { for (const kind of ['identity', 'other']) { const i = base(); assert.equal(filePaper(i, { kind, readable: true, name: 'X' }, true).slot, null); assert.deepEqual(i.papers, {}); } });
test('a blurred photo is marked unclear even if the AI could read it', () => { const i = base(); filePaper(i, bill, false); assert.equal(i.papers.ownership.unclear, true); });
test('good papers raise nothing', () => assert.deepEqual(codes({ agreement: rent, ownership: bill }), []));
test('an agreement in another person’s name is noticed', () => assert.deepEqual(codes({ agreement: { ...rent, tenant: 'Ramesh Patil' }, ownership: bill }), ['TENANT_MISMATCH']));
test('an expired agreement is noticed', () => assert.deepEqual(codes({ agreement: { ...rent, validUntil: '2026-10-31' }, ownership: bill }), ['EXPIRED']));
test('an old bill is noticed, a recent one is not', () => { assert.deepEqual(codes({ agreement: rent, ownership: { ...bill, date: '2026-03-02' } }), ['OLD_BILL']); assert.deepEqual(codes({ agreement: rent, ownership: { ...bill, date: 'last month' } }), []); });
test('a yearly tax receipt is not called old', () => assert.deepEqual(codes({ agreement: rent, ownership: { ...bill, kind: 'property_tax', date: '2026-03-02' } }), []));
test('every new finding quotes the Circular', () => {
  const f = checkPapers({ applicant: 'Kavita More', address: A, premises: 'rented', constitution: 'proprietor', today, papers: { photo: {}, agreement: { ...rent, tenant: 'Ramesh', validUntil: '2020-01-01' }, ownership: { ...bill, date: '2020-01-01' } } }).findings;
  assert.equal(f.length, 3); for (const x of f) assert.ok(PARA_QUOTES[x.para], x.para);
});
test('every needed paper except the owner’s photo can be shown to the camera', () => { const slots = new Set(Object.values(SLOTS)); for (const premises of Object.keys(PREMISES)) for (const constitution of Object.keys(CONSTITUTIONS)) for (const n of neededPapers({ premises, constitution })) if (n.id !== 'photo') assert.ok(slots.has(n.id), n.id); });
test('the address on a paper is offered, not assumed', () => {
  const c = newCase(), i = { ...base(), address: '', place: 'rentedUnregistered' }; c.result = { path: 'REGULAR' }; filePaper(i, bill, true);
  assert.equal(i.address, ''); const q = paperQuestion(c, i); assert.equal(q.key, 'confirmAddress'); assert.match(q.en, /Shop 4/);
  takePapers(c, i, 'haan'); assert.equal(i.address, A);
  const d = newCase(), j = { ...base(), address: '', place: 'rentedUnregistered', papers: { ownership: bill } }; d.result = c.result; paperQuestion(d, j); takePapers(d, j, 'nahi'); assert.equal(j.address, ''); assert.equal(paperQuestion(d, j).key, 'address');
});
