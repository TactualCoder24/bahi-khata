// Answers to owners' questions must come from the official documents.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPassages, search, problemWith, numbersIn } from '../ask.js';
const lib = loadPassages(new URL('../../sources/', import.meta.url));
const finds = (q, re) => assert.ok(search(lib, q).some(p => re.test(p.text)), q);

test('search finds the right part of the law', () => {
  finds('penalty for not registering failure to obtain registration', /fails to obtain registration/i);
  finds('display certificate of registration name board principal place of business', /certificate of registration in a prominent location|display/i);
  finds('casual taxable person ninety days validity', /ninety days/i);
  finds('composition rate tax manufacturer half per cent', /half per cent/i);
});
const passages = [{ name: 'Act', text: 'a certificate valid for ninety days from the effective date of registration', file: 'x.pdf' }];
const answer = { answered: true, passage: 1, quote: 'valid for ninety days from the effective date', answer: 'It lasts 90 days.' };
test('a proved answer is shown', () => assert.equal(problemWith(answer, passages, ''), null));
test('an invented quote is held back', () => assert.match(problemWith({ ...answer, quote: 'valid for one full year from today onwards' }, passages, ''), /word for word/));
test('an invented number is held back', () => assert.match(problemWith({ ...answer, answer: 'It lasts 120 days.' }, passages, ''), /120/));
test('sending the owner to a CA is held back', () => assert.match(problemWith({ ...answer, answer: 'It lasts 90 days. Please consult a CA.' }, passages, ''), /CA/));
test('numbers in words count', () => { const n = numbersIn('twenty-five thousand rupees or forty lakh, 2.5 lakh'); for (const x of [25000, 40, 2.5]) assert.ok(n.has(x), String(x)); });

import { newCase, hear, knownFor } from '../src/interview.js';
test('the AI is told what the rules already decided', () => {
  const c = newCase(); for (const l of ['Saree shop in Pune, saal ka 28 lakh, only in Maharashtra', 'no', 'no', 'ab Gujarat bhi bhejte hain', 'no']) hear(c, l);
  assert.match(knownFor(c), /Regular GST registration/); assert.match(knownFor(c), /Composition scheme: not open to them/);
});
test('common questions find their section', () => {
  finds('GST nahi liya toh penalty kitni lagegi', /fails to obtain registration/); finds('PAN zaroori hai kya', /shall have a Permanent Account Number/i);
  finds('Meri do dukaan hain same state', /single\s+registration/); finds('shop band karni hai cancel', /REG-16/); finds('saree pe GST rate', /woven fabrics of cotton/i);
  assert.equal(search(lib, 'Meri registration cancel ho gayi, wapas kaise chalu karun? revocation of cancellation')[0].head, 'rule 23');
  finds('notice ka reply nahi diya', /REG-05/); finds('GST return kab', /3B/);
});
test('the wording in force today is used, not the replaced one', () => {
  const rule = (h) => lib.passages.filter(p => p.head === h).map(p => p.text).join(' ');
  assert.match(rule('rule 23'), /within a period of ninety days from/); assert.match(rule('rule 9'), /within thirty days/);
  assert.match(rule('rule 20'), /death of a sole proprietor/); assert.match(rule('rule 14B'), /warehouse/);
  assert.ok(!lib.passages.some(p => /not later than sixty days from the date of application|prior to its substitution/i.test(p.text)));
  assert.ok(!lib.passages.some(p => p.head === 'rule 22' && /REG-38/.test(p.text)), 'rules that start in April 2027 are not used yet');
});
test('each rule carries its own number', () => {
  const holds = (h, re) => { const own = lib.passages.filter(p => re.test(p.text)); assert.ok(own.length); assert.deepEqual([...new Set(own.map(p => p.head))], [h]); };
  holds('rule 18', /name board exhibited at the entry/i); holds('rule 16', /pursuant to any survey, enquiry/); holds('section 122', /but fails to obtain registration/); assert.ok(lib.passages.some(p => p.head === 'rule 25' && /REG-30/.test(p.text)));
});
test('footnote marks do not fail an honest quote', () => assert.equal(problemWith({ ...answer, quote: 'within a period of seven working days', answer: '7 working days.' }, [{ name: 'Rules', text: 'within a period of [seven]11working days' }], ''), null));
test('an amount in the document may be written in digits', () => assert.equal(problemWith({ ...answer, quote: 'subject to a maximum amount of five thousand rupees', answer: 'At most ₹5,000.' }, [{ name: 'Act', text: 'subject to a maximum amount of five thousand rupees' }], ''), null));
