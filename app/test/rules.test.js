import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, matters, SOURCES } from '../src/gst/rules.js';

const shop = { state: 'Maharashtra', sells: 'goods', exempt: 'no', specialGoods: false,
  turnover: 30e5, interstate: false, online: false, composition: false };
const path = (change) => decide({ ...shop, ...change }).path;

test('local goods shop at exactly 40 lakh need not register', () => assert.equal(path({ turnover: 40e5 }), 'NOT_REQUIRED'));
test('one rupee over 40 lakh must register', () => assert.equal(path({ turnover: 40e5 + 1 }), 'REGULAR'));
test('services use the 20 lakh limit', () => {
  assert.equal(path({ sells: 'services', turnover: 20e5 }), 'NOT_REQUIRED');
  assert.equal(path({ sells: 'services', turnover: 21e5 }), 'REGULAR');
});
test('goods plus services use the 20 lakh limit', () => assert.equal(path({ sells: 'both' }), 'REGULAR'));
test('pan masala loses the 40 lakh limit', () => assert.equal(path({ specialGoods: true }), 'REGULAR'));
test('sending goods to another state means registering at any turnover', () => assert.equal(path({ interstate: true, turnover: 1e5 }), 'REGULAR'));
test('services to another state stay exempt under 20 lakh', () => assert.equal(path({ sells: 'services', interstate: true, turnover: 15e5 }), 'NOT_REQUIRED'));
test('small online goods seller needs an enrolment number', () => assert.equal(path({ online: true, turnover: 15e5 }), 'ENROL'));
test('online goods between 20 and 40 lakh is unclear', () => assert.equal(path({ online: true }), 'ESCALATE'));
test('composition is allowed up to 1.5 crore of goods', () => {
  assert.equal(path({ composition: true, turnover: 1.5e7 }), 'COMPOSITION');
  const over = decide({ ...shop, composition: true, turnover: 1.6e7 });
  assert.equal(over.path, 'REGULAR');
  assert.equal(over.compositionRefused, true);
});
test('composition is refused for inter-state goods', () => assert.equal(decide({ ...shop, composition: true, interstate: true }).compositionRefused, true));
test('service composition stops at 50 lakh', () => {
  assert.equal(path({ sells: 'services', composition: true, turnover: 50e5 }), 'COMPOSITION');
  assert.equal(path({ sells: 'services', composition: true, turnover: 51e5 }), 'REGULAR');
});
const needs = (change) => decide({ ...shop, ...change }).needs;
test('not sure about GST-free goods: no fuss when the result is the same either way', () => assert.equal(path({ exempt: 'unsure' }), 'NOT_REQUIRED'));
test('not sure about GST-free goods: asks what is sold when it matters, then gives both outcomes', () => {
  assert.equal(needs({ exempt: 'unsure', turnover: 60e5 }), 'product');
  const d = decide({ ...shop, exempt: 'unsure', turnover: 60e5, product: 'widgets' });
  assert.equal(d.path, 'ESCALATE'); assert.match(d.question, /Regular GST registration.*need not register/s); assert.ok(d.meanwhile);
});
test('every state has its own limit', () => {
  for (const state of ['Kerala', 'Andhra Pradesh', 'Assam', 'Himachal Pradesh', 'Jammu and Kashmir']) { assert.equal(path({ state, turnover: 40e5 }), 'NOT_REQUIRED', state); assert.equal(path({ state, turnover: 41e5 }), 'REGULAR', state); }
  for (const state of ['Telangana', 'Puducherry', 'Uttarakhand', 'Sikkim', 'Meghalaya', 'Arunachal Pradesh']) { assert.equal(path({ state, turnover: 20e5 }), 'NOT_REQUIRED', state); assert.equal(path({ state, turnover: 21e5 }), 'REGULAR', state); }
  for (const state of ['Manipur', 'Mizoram', 'Nagaland', 'Tripura']) { assert.equal(path({ state, turnover: 10e5 }), 'NOT_REQUIRED', state); assert.equal(path({ state, turnover: 11e5 }), 'REGULAR', state); }
});
test('composition stops at 75 lakh in the eight named states', () => {
  assert.equal(path({ state: 'Uttarakhand', composition: true, turnover: 75e5 }), 'COMPOSITION');
  assert.equal(path({ state: 'Uttarakhand', composition: true, turnover: 76e5 }), 'REGULAR');
  assert.equal(path({ state: 'Telangana', composition: true, turnover: 1e7 }), 'COMPOSITION');
});
test('one more question settles agents, stalls, mixed sellers and makers', () => {
  assert.equal(needs({ special: 'agent' }), 'ownBill');
  assert.equal(path({ special: 'agent', ownBill: true, turnover: 1e5 }), 'REGULAR');
  assert.equal(path({ special: 'agent', ownBill: false, turnover: 15e5 }), 'NOT_REQUIRED');
  assert.equal(needs({ special: 'casual' }), 'stallAway');
  assert.equal(path({ special: 'casual', stallAway: true, turnover: 1e5 }), 'CASUAL');
  assert.equal(path({ special: 'casual', stallAway: false }), 'NOT_REQUIRED');
  assert.equal(path({ special: 'reverse_charge', turnover: 1e5 }), 'REGULAR');
  const mixed = { sells: 'both', interstate: true, turnover: 15e5 };
  assert.equal(needs(mixed), 'goodsFar'); assert.equal(path({ ...mixed, goodsFar: true }), 'REGULAR'); assert.equal(path({ ...mixed, goodsFar: false }), 'NOT_REQUIRED');
  const icecream = { specialGoods: true, composition: true, turnover: 60e5 };
  assert.equal(needs(icecream), 'makes'); assert.equal(decide({ ...shop, ...icecream, makes: true }).compositionRefused, true); assert.equal(path({ ...icecream, makes: false }), 'COMPOSITION');
  const repair = { sells: 'both', composition: true, turnover: 60e5 };
  assert.equal(needs(repair), 'fewServices'); assert.equal(path({ ...repair, fewServices: true }), 'COMPOSITION'); assert.equal(path({ ...repair, fewServices: false }), 'REGULAR');
});
test('online services and composition on a marketplace are settled by notifications', () => {
  assert.equal(path({ sells: 'services', online: true, turnover: 20e5 }), 'NOT_REQUIRED');
  assert.equal(path({ online: true, composition: true, turnover: 60e5 }), 'COMPOSITION');
});
test('everything sent to a person comes with a safe step', () => {
  for (const change of [{ online: true }, { special: 'handicraft', interstate: true, turnover: 5e5 }, { exempt: 'yes', special: 'reverse_charge' }, { sells: 'food', online: true, composition: true, turnover: 60e5 }]) {
    const d = decide({ ...shop, ...change }); assert.equal(d.path, 'ESCALATE'); assert.ok(d.meanwhile.length > 30);
  }
});
test('every reason names a known source', () => {
  for (const change of [{}, { interstate: true }, { online: true }, { exempt: 'yes' }, { composition: true, turnover: 9e6 }])
    for (const r of decide({ ...shop, ...change }).reasons) assert.ok(SOURCES[r.source], r.source);
});
test('composition does not matter below the limit, and does above it', () => {
  const { composition, ...rest } = shop;
  assert.equal(matters('composition', rest), false);
  assert.equal(matters('composition', { ...rest, turnover: 60e5 }), true);
});
test('restaurants and caterers can choose composition', () => {
  assert.equal(path({ sells: 'food', composition: true, turnover: 60e5 }), 'COMPOSITION');
  assert.equal(path({ sells: 'food', turnover: 21e5 }), 'REGULAR');
});
import { limitsFor } from '../src/gst/rules.js';
test('the number line shows the limits that apply to this business', () => {
  assert.deepEqual(limitsFor({ sells: 'goods' }).map(l => l.at), [40e5, 1.5e7]);
  assert.deepEqual(limitsFor({ sells: 'services' }).map(l => l.at), [20e5, 50e5]);
  assert.deepEqual(limitsFor({ sells: 'goods', interstate: true }), []);
});
