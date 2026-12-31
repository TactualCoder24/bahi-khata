// Problem Statement 3 asks for "a voice-first interaction and document intake experience": the papers part must work by speaking too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newCase, hear, next } from '../src/interview.js';
import { extract } from '../src/gst/listen.js';
import { takePapers, paperQuestion } from '../src/intake.js';

const fresh = () => ({ applicant: '', address: '', constitution: '', place: '', papers: {} });
const read = (text, asking = null) => { const c = newCase(), i = fresh(); c.askingPaper = asking; const learned = takePapers(c, i, text); return { ...i, learned, have: Object.keys(i.papers) }; };

test('"partnership" does not mean goods are shipped', () => assert.deepEqual(extract('a partnership of two brothers in Indore').facts, { state: 'Madhya Pradesh' }));
test('a pickle maker is not turned into a restaurant by the AI', () => {
  const c = newCase(); next(c); hear(c, 'We make mango pickle in Indore, 46 lakh a year', { facts: { sells: 'food' } });
  assert.notEqual(c.facts.sells, 'food');
});
for (const [line, place, constitution] of [
  ['Dukaan mere papa ke naam pe hai aur main akela maalik hoon', 'family', 'proprietor'],
  ['दुकान मेरे पिताजी के नाम पर है', 'family', ''],
  ['The unit runs from their mother’s house. It is a partnership of two brothers', 'family', 'partnership'],
  ['Kiraye ki dukaan hai, agreement registered hai', 'rentedRegistered', ''],
  ['kiraye pe hai, agreement register nahi hai', 'rentedUnregistered', ''],
  ['It is rented but there is no agreement', 'noAgreement', ''],
  ['किराये की दुकान है, एग्रीमेंट नहीं है', 'noAgreement', ''],
  ['Dukaan meri khud ki hai', 'owned', ''], ['I own the shop', 'owned', ''],
  ['Shop is still in my late grandfather name, he died', 'inherited', ''],
  ['co-working space mein desk hai', 'coworking', ''],
  ['Meri Pune mein saree ki dukaan hai', '', ''], ['Can the officer ask for a rent agreement?', '', ''],
]) test(`premises by voice: ${line}`, () => { const r = read(line); assert.equal(r.place, place); assert.equal(r.constitution, constitution); });
test('a rented shop is asked about its agreement', () => {
  const c = newCase(), i = fresh(); c.result = { path: 'REGULAR' };
  assert.equal(paperQuestion(c, i).key, 'place'); takePapers(c, i, 'kiraye ki hai');
  assert.equal(paperQuestion(c, i).key, 'agreement'); takePapers(c, i, 'nahi hua register');
  assert.equal(i.place, 'rentedUnregistered'); assert.equal(paperQuestion(c, i).key, 'constitution'); takePapers(c, i, 'sirf main');
  assert.equal(paperQuestion(c, i).key, 'address'); assert.equal(takePapers(c, i, 'Station Road Pune'), false);
  takePapers(c, i, 'Shop 4, Station Road, Pune 4 1 1 0 3 0'); assert.equal(i.address, 'Shop 4, Station Road, Pune 411030');
  assert.equal(paperQuestion(c, i).key, 'have'); takePapers(c, i, 'photo aur agreement hai, bijli ka bill nahi hai');
  assert.deepEqual(Object.keys(i.papers), ['photo', 'agreement']); assert.equal(paperQuestion(c, i), null);
});
test('no paper questions when registration is not needed', () => { const c = newCase(); c.result = { path: 'NOT_REQUIRED' }; assert.equal(paperQuestion(c, fresh()), null); });
test('"later" skips the address instead of blocking', () => { const c = newCase(), i = { ...fresh(), place: 'owned', constitution: 'proprietor' }; c.result = { path: 'REGULAR' }; paperQuestion(c, i); assert.equal(takePapers(c, i, 'nahi'), true); assert.equal(paperQuestion(c, i).key, 'have'); });
