import test from 'node:test';
import assert from 'node:assert/strict';
import { newCase, hear } from '../src/interview.js';
import { extract } from '../src/gst/listen.js';

const talk = (...lines) => { const c = newCase(); let r; for (const l of lines) r = hear(c, l); return { c, r }; };

test('one Hinglish sentence fills several facts', () => {
  const f = extract('Meri Pune mein saree ki dukaan hai, saal ka 45 lakh ka turnover, sirf Maharashtra mein bechte hain').facts;
  assert.equal(f.state, 'Maharashtra'); assert.equal(f.sells, 'goods'); assert.equal(f.interstate, false);
});
test('Devanagari speech is understood', () => {
  const x = extract('मेरी पुणे में साड़ी की दुकान है, साल का पैंतालीस लाख');
  assert.equal(x.facts.state, 'Maharashtra'); assert.equal(x.facts.sells, 'goods'); assert.equal(x.amount.value, 45e5);
});
test('naming a second state means selling across states', () => {
  assert.equal(extract('shop in Pune, we also send sarees to Gujarat').facts.interstate, true);
});
test('"we do not sell on Amazon" is a no', () => assert.equal(extract('we do not sell on Amazon').facts.online, false));
test('a risky number is confirmed before the result', () => {
  const { c, r } = talk('Saree shop in Pune, saal ka untaalis lakh, only in Maharashtra', 'no amazon', 'taxable');
  assert.equal(r.kind, 'ask'); assert.equal(hear(c, 'no').kind, 'confirm');
  assert.equal(hear(c, 'haan').kind, 'done');
  assert.equal(c.result.path, 'NOT_REQUIRED');
});
test('a safe number is not confirmed', () => {
  const { r } = talk('Saree shop in Pune, saal ka pachees lakh, we send to Gujarat', 'taxable', 'no');
  assert.equal(r.kind, 'done');
});
test('a changed fact changes the path and is recorded', () => {
  const { c } = talk('Saree shop in Pune, saal ka 12 lakh, only in Maharashtra', 'no', 'taxable', 'no');
  assert.equal(c.result.path, 'NOT_REQUIRED');
  hear(c, 'ab hum Gujarat bhi bhejte hain'); if (!c.result) hear(c, 'no');
  assert.equal(c.result.path, 'REGULAR');
  assert.ok(c.log.some(e => e.type === 'path-changed'));
});
test('requests outside its authority are refused', () => {
  assert.equal(talk('can you guarantee my approval').r.kind, 'refuse');
  assert.equal(talk('file it on the portal for me').r.kind, 'refuse');
});
test('unclear speech keeps the same question', () => {
  const { c, r } = talk('Saree shop in Pune', 'blah blah');
  assert.equal(r.kind, 'ask'); assert.match(r.text, /didn't catch/i); assert.equal(c.asking, 'turnover');
});
test('the shop location is home, even if customers are named first', () => {
  const f = extract('Customers Delhi mein hain, dukaan Noida mein hai').facts;
  assert.equal(f.state, 'Uttar Pradesh'); assert.equal(f.interstate, true);
});
test('"from Surat" is home', () => assert.equal(extract('hum Surat se poore India mein kapda supply karte hain').facts.state, 'Gujarat'));
test('if the AI and the built-in rules disagree, the owner is asked', () => {
  const c = newCase();
  hear(c, 'Saree shop in Pune, saal ka 12 lakh, only in Maharashtra');
  c.asking = null;
  const r = hear(c, 'Amazon band kar diya hai', { facts: { online: false } });
  assert.equal(c.facts.online, undefined); assert.equal(r.kind, 'ask'); assert.equal(c.asking, 'online');
  assert.ok(c.log.some(e => e.type === 'disagreement'));
});
test('the spoken result says why registration is needed, even when composition is refused', () => {
  const { r } = talk('Saree shop in Pune, saal ka 12 lakh, we send to Gujarat', 'taxable', 'haan');
  assert.equal(r.kind, 'done'); assert.match(r.text, /other states\. That makes registration compulsory/); assert.match(r.text, /composition scheme is not open/i);
});
test('"I don\'t know if GST applies" is unsure, never exempt', () => {
  assert.equal(extract('Mujhe pata nahi ki mere saamaan pe GST lagta hai ya nahi').facts.exempt, 'unsure');
  assert.equal(extract('मुझे पता नहीं कि मेरे सामान पे जीएसटी लगता है या नहीं').facts.exempt, 'unsure');
  assert.equal(extract('mere saamaan pe GST nahi lagta').facts.exempt, 'yes');
});
