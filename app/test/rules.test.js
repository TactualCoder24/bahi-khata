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
test('not sure whether goods are taxable goes to a person', () => assert.equal(path({ exempt: 'unsure' }), 'ESCALATE'));
test('states with different limits go to a person', () => assert.equal(path({ state: 'Telangana' }), 'ESCALATE'));
test('every reason names a known source', () => {
  for (const change of [{}, { interstate: true }, { online: true }, { exempt: 'yes' }, { composition: true, turnover: 9e6 }])
    for (const r of decide({ ...shop, ...change }).reasons) assert.ok(SOURCES[r.source], r.source);
});
test('composition does not matter below the limit, and does above it', () => {
  const { composition, ...rest } = shop;
  assert.equal(matters('composition', rest), false);
  assert.equal(matters('composition', { ...rest, turnover: 60e5 }), true);
});
test('restaurants and caterers asking for composition go to a person', () => {
  assert.equal(path({ sells: 'food', composition: true, turnover: 60e5 }), 'ESCALATE');
  assert.equal(path({ sells: 'food', turnover: 21e5 }), 'REGULAR');
});
import { limitsFor } from '../src/gst/rules.js';
test('the number line shows the limits that apply to this business', () => {
  assert.deepEqual(limitsFor({ sells: 'goods' }).map(l => l.at), [40e5, 1.5e7]);
  assert.deepEqual(limitsFor({ sells: 'services' }).map(l => l.at), [20e5, 50e5]);
  assert.deepEqual(limitsFor({ sells: 'goods', interstate: true }), []);
});
