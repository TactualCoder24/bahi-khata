// Compares three ways of handling misheard numbers. This is a SIMULATION: mishearings come from the
// app's own sound-alike list, so it shows the logic works, not how real microphones perform.
import { parseAmount } from '../src/numbers.js';
import { decide, matters } from '../src/gst/rules.js';

const base = { state: 'Maharashtra', sells: 'goods', exempt: 'no', specialGoods: false, interstate: false, online: false, composition: false };
const kinds = [{}, { sells: 'services' }, { sells: 'both' }, { interstate: true }, { composition: true }, { composition: true, interstate: true }, { sells: 'services', composition: true }];
const said = ['pandrah', 'unnis', 'pachees', 'untis', 'paintis', 'untalis', 'unchas', 'pachas', 'saath', 'saade untalis', 'nabbe'].map(w => `saal ka ${w} lakh`).concat(['saal ka dedh crore', 'saal ka dhai crore']);
const key = (f) => { const d = decide(f); return d.path + Boolean(d.compositionRefused); };
const stats = { never: { wrong: 0, asked: 0 }, always: { wrong: 0, asked: 0 }, smart: { wrong: 0, asked: 0 } };
let total = 0; const missed = [];
for (const k of kinds) for (const phrase of said) {
  const truth = parseAmount(phrase).value;
  for (const a of parseAmount(phrase).alternates.concat({ value: truth })) {
    total++;
    // The app hears `a.value`; the owner meant `truth`.
    const f = { ...base, ...k }, bad = key({ ...f, turnover: a.value }) !== key({ ...f, turnover: truth });
    stats.never.wrong += bad;
    stats.always.asked++;
    // The app only knows the number it heard, so its doubts come from that number, not from the truth.
    const asks = parseAmount(a.value >= 1e7 ? `saal ka ${a.value / 1e7} crore` : `saal ka ${a.value / 1e5} lakh`).alternates.some(x => matters('turnover', f, [a.value, x.value]));
    stats.smart.asked += asks; if (bad && !asks) { stats.smart.wrong++; missed.push(`meant ${truth / 1e5} lakh, heard ${a.value / 1e5} lakh, ${JSON.stringify(k)}`); }
  }
}
console.log(`Simulated number tests: ${total}`);
console.table(Object.fromEntries(Object.entries(stats).map(([n, s]) => [{ never: 'Never confirms', always: 'Always confirms', smart: 'Confirms only when it matters' }[n], { 'Wrong path': s.wrong, 'Extra questions': s.asked }])));
if (missed.length) console.log('Missed by the smart version:\n' + missed.join('\n'));
