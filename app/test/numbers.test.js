import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, formatINR } from '../src/numbers.js';

const cases = [
  ['dedh crore', 1.5e7], ['dhai lakh', 2.5e5], ['adhai crore', 2.5e7],
  ['saade baarah lakh', 12.5e5], ['sava karod', 1.25e7], ['paune do lakh', 1.75e5],
  ['untaalis lakh', 39e5], ['ek crore bees lakh', 1.2e7], ['45 lakh', 45e5],
  ['1.5 crore', 1.5e7], ['forty five lakhs', 45e5], ['one and a half crore', 1.5e7], ['1 and a half lakhs', 1.5e5],
  ['Rs 38,00,000 a year', 38e5], ['डेढ़ करोड़', 1.5e7], ['साढ़े अठारह लाख', 18.5e5], ['३५ लाख', 35e5],
];
for (const [said, value] of cases) {
  test(`"${said}" is ${value}`, () => assert.equal(parseAmount(said).value, value));
}
test('monthly turnover is converted to a year', () => {
  const a = parseAmount('mahine ka teen lakh');
  assert.equal(a.value, 36e5);
  assert.equal(a.period, 'month');
});
test('dedh can be misheard as dhai', () => {
  assert.ok(parseAmount('saal ka dedh crore').alternates.some(x => x.value === 2.5e7));
});
test('"around" adds values on both sides', () => {
  const v = parseAmount('around 38 lakh a year').alternates.map(x => x.value);
  assert.ok(v.some(x => x > 40e5) && v.some(x => x < 38e5));
});
test('no period means it might be monthly', () => {
  assert.ok(parseAmount('3 lakh').alternates.some(x => x.value === 36e5));
});
test('text without an amount gives null', () => {
  assert.equal(parseAmount('I do sell sarees'), null);
  assert.equal(parseAmount('I have 2 shops'), null);
});
test('Indian money format', () => {
  assert.equal(formatINR(1.5e7), '₹1.5 crore');
  assert.equal(formatINR(38e5), '₹38 lakh');
});
test('a range keeps both ends', () => {
  const a = parseAmount('18 to 22 lakhs yearly');
  assert.equal(a.value, 18e5); assert.ok(a.alternates.some(x => x.value === 22e5));
});
