// "Be the GST officer": a made-up shop's papers with mistakes in them. The mistakes are found by the same check as the guide.
import { checkPapers } from './gst/officer.js';
import { SOURCES } from './gst/rules.js';
import { el } from './dom.js';

const address = 'Shop 4, Station Road, Pune 380009', onBill = 'Shop 14, Station Road, Pune 411030';
export const CASE = { applicant: 'Kavita More', address, state: 'Maharashtra', constitution: 'proprietor', premises: 'rented', registered: false,
  papers: { photo: {}, agreement: { name: 'Anil Deshpande' }, ownership: { address: onBill, name: 'Suresh Pawar' } } };
// Which words on the papers belong to which finding, and how to say it in one line.
export const SPOTS = {
  ADDRESS_MISMATCH: { words: ['14', '4'], title: 'The shop number is different.', text: 'The bill says Shop 14. The application says Shop 4.' },
  STATE_MISMATCH: { words: ['380009', '411030', 'Maharashtra'], title: 'The PIN code is in another state.', text: 'The form says Maharashtra, but 380009 is a Gujarat PIN code.' },
  NAME_MISMATCH: { words: ['Suresh Pawar', 'Anil Deshpande'], title: 'The landlord has two names.', text: 'The rent agreement names Anil Deshpande. The bill is in the name of Suresh Pawar.' },
};
const PAPERS = [
  ['bill', 'Electricity bill', [['Name', ['Suresh Pawar']], ['Supply address', ['Shop', '14', 'Station Road', 'Pune', '411030']], ['Amount due', ['₹1,840']]]],
  ['stamp-paper', 'Rent agreement', [['Landlord', ['Anil Deshpande']], ['Tenant', ['Kavita More']], ['Rent', ['₹15,000 a month']]]],
  ['form-paper', 'GST application', [['Name', ['Kavita More']], ['State', ['Maharashtra']], ['Business address', ['Shop', '4', 'Station Road', 'Pune', '380009']]]],
];

export function desk(root) {
  let shown = false;
  const findings = checkPapers(CASE).findings, left = new Set(findings.map(f => f.code));
  const papers = root.querySelector('.papers'), notes = root.querySelector('.notes'), say = root.querySelector('.tally'), all = root.querySelector('.reveal'), done = root.querySelector('.done');
  const tally = (extra = '') => { say.textContent = `${extra}${left.size ? `${left.size} mistake${left.size > 1 ? 's' : ''} left` : shown ? 'All three are marked' : 'You found them all'}`; };
  const find = (code) => {
    if (!left.delete(code)) return;
    const f = findings.find(x => x.code === code), s = SPOTS[code];
    for (const b of papers.querySelectorAll(`[data-code="${code}"]`)) { b.classList.add('ringed'); b.setAttribute('aria-pressed', 'true'); }
    notes.append(el('li', {}, el('strong', {}, s.title), el('p', {}, s.text), el('p', {}, `Fix: ${f.fix}`), el('a', { href: `/sources/${SOURCES.ins.file}`, target: '_blank', rel: 'noopener' }, `Read the rule: Circular 257, ${f.para}`)));
    tally(); if (!left.size) { all.hidden = true; done.hidden = false; }
  };
  papers.replaceChildren(...PAPERS.map(([kind, title, rows]) => el('article', { className: `sheet-paper ${kind}` }, el('h3', {}, title), el('dl', {}, rows.map(([label, words]) => [el('dt', {}, label), el('dd', {}, words.map((w, i) => {
    const code = Object.keys(SPOTS).find(k => SPOTS[k].words.includes(w)), last = words[i + 1] === undefined;
    const b = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!code) return tally('That one is fine. '); find(code); } }, w);
    if (code) b.dataset.code = code;
    return [b, last ? '' : /^(Shop|Pune)$/.test(w) ? ' ' : ', '];
  }).flat())]).flat()))));
  all.onclick = () => { shown = true; [...left].forEach(find); };
  tally();
}
