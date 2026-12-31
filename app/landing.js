// Everything on the landing page that looks like a result comes from the same rules as the guide.
import { formatINR } from './src/numbers.js';
import { quickCheck } from './src/quick.js';
import { newCase, hear, showFact } from './src/interview.js';
import { PATHS, SOURCES, LIMITS, addressDiff } from './src/journey.js';
import { el } from './src/dom.js';
import { desk } from './src/desk.js';

const $ = (id) => document.getElementById(id);

// ---- The label on the cover ----
$('first').onsubmit = (e) => {
  e.preventDefault(); const line = $('line').value.trim();
  if (line) sessionStorage.setItem('first-line', line); // kept out of the web address
  location.href = '/app';
};
$('line').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('first').requestSubmit(); } };

desk($('desk'));

// ---- The balance ----
const form = $('quick-check'), sales = $('sales'), STEP = 1e5;
Object.assign(sales, { min: STEP, max: LIMITS.goods.amount * 1.5, step: STEP });
sales.value = (LIMITS.general.amount + LIMITS.goods.amount) / 2; // between the two limits, where goods and services differ
function weigh() {
  const turnover = Number(sales.value), r = quickCheck({ sells: form.elements.sells.value, turnover, interstate: $('far').checked });
  $('amount').textContent = $('chosen').textContent = formatINR(turnover); sales.setAttribute('aria-valuetext', formatINR(turnover));
  $('path').textContent = PATHS[r.path]; $('why').textContent = r.reason.text;
  const s = SOURCES[r.reason.source]; $('rule').textContent = s.name; $('rule').href = `/sources/${s.file}`;
  $('limit').textContent = r.limit ? formatINR(r.limit) : 'No limit'; $('limit-cap').textContent = r.limit ? 'registration limit' : 'applies to you';
  $('scale').classList.toggle('none', !r.limit);
  // Level exactly at the limit. Any amount over it visibly tips the beam.
  const over = r.limit ? (turnover - r.limit) / r.limit : 1;
  $('scale').style.setProperty('--tilt', `${over ? -(Math.sign(over) * 2 + Math.max(-1, Math.min(1, over)) * 11) : 0}deg`);
  const bundles = Math.ceil(turnover / 5e5), ns = 'http://www.w3.org/2000/svg';
  $('notes').replaceChildren(...Array.from({ length: bundles }, (_, i) => {
    const b = document.createElementNS(ns, 'rect'); for (const [k, v] of Object.entries({ x: 68 + (i % 2) * 63, y: 330 - Math.floor(i / 2) * 20, width: 60, height: 18, rx: 2 })) b.setAttribute(k, v); return b;
  }));
}
form.addEventListener('input', weigh); form.addEventListener('submit', (e) => e.preventDefault()); weigh();

// ---- The written page ----
const c = newCase(), lines = { shop: 'Meri kapde ki dukaan hai Jaipur mein, saal ka 28 lakh', answers: ['nahi', 'nahi', 'no'], news: 'Ab Gujarat bhi bhejte hain' };
hear(c, lines.shop); const heard = ['sells', 'state', 'turnover'].map(k => showFact(k, c.facts[k]));
lines.answers.forEach(l => hear(c, l)); const first = c.result;
hear(c, lines.news); hear(c, 'no'); const second = c.result;
const roomy = (t) => t.replaceAll('₹', '₹\u2009'); // the handwriting font sets ₹ too close to the number
const paper = 'Shop 14, MI Road, Jaipur 302001', typed = 'Shop 4, MI Road, Jaipur 302001';
const rows = [
  [`“${lines.shop}”`, roomy(`${heard[0]}, ${heard[1]}, ${heard[2]} a year.`)],
  [[`“${lines.answers.map((x) => x[0].toUpperCase() + x.slice(1)).join('. ')}.”`, el('small', {}, `Answers to ${lines.answers.length} short questions`)], [el('s', {}, el('strong', {}, `${PATHS[first.path]}.`)), roomy(first.reasons[0].text)]],
  [`“${lines.news}”`, [el('strong', { className: 'new' }, `${PATHS[second.path]}.`), roomy(second.reasons[0].text)]],
  ['Shows the electricity bill', [el('strong', {}, 'An officer may question this address.'), 'The bill says ', addressDiff(paper, typed).map(w => [w.differs ? el('span', { className: 'ring-mark' }, w.text.replace(',', '')) : w.text, ' ']), `but the application says ${typed}.`].flat(2)],
];
$('ledger').append(...rows.map(([says, writes], i) => { const li = el('li', {}, el('div', { className: 'says' }, says), el('div', { className: 'writes' }, writes)); [...li.children].forEach((d, k) => d.style.setProperty('--i', i * 2 + k)); return li; }));
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $('ledger').classList.add('ready');
  new IntersectionObserver((seen, o) => { if (seen.some(x => x.isIntersecting)) { $('ledger').classList.add('seen'); o.disconnect(); } }, { threshold: .15 }).observe($('ledger'));
}
