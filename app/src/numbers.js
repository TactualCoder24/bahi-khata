// Turns spoken Indian amounts into rupees, and lists what they could have been misheard as.

const HINDI = `ek do teen char paanch chhe saat aath nau das
gyarah barah terah chaudah pandrah solah satrah atharah unnis bees
ikkis bais teis chaubis pachees chhabbis sattais atthais untis tees
ikattis battis taintis chauntis paintis chhattis saintis adtis untalis chalis
iktalis bayalis taintalis chavalis paintalis chhiyalis saintalis adtalis unchas pachas
ikyavan bavan tirpan chauvan pachpan chhappan sattavan atthavan unsath saath
iksath basath tirsath chausath painsath chhiyasath sadsath adsath unhattar sattar
ikhattar bahattar tihattar chauhattar pachhattar chhihattar satahattar athhattar unasi assi
ikyasi bayasi tirasi chaurasi pachasi chhiyasi satasi athasi navasi nabbe
ikyanve banve tiranve chauranve pachanve chhiyanve sattanve atthanve ninyanve sau`.split(/\s+/);

const DEVANAGARI = `एक दो तीन चार पांच छह सात आठ नौ दस
ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस
इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस
इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस
इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास
इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ
इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर
इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी
इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे
इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे सौ`.split(/\s+/);

const ENGLISH = `one two three four five six seven eight nine ten eleven twelve thirteen
fourteen fifteen sixteen seventeen eighteen nineteen`.split(/\s+/);
const ENGLISH_TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

// Common other spellings. Speech engines are not consistent.
const SPELLINGS = {
  chaar: 4, panch: 5, chhah: 6, cheh: 6, baarah: 12, bara: 12, gyaarah: 11, pandra: 15, pandhra: 15, solha: 16,
  sattrah: 17, satra: 17, attharah: 18, athra: 18, unnees: 19, bis: 20, baees: 22, baais: 22, teees: 23, chaubees: 24,
  pachis: 25, pacchis: 25, pachhees: 25, untees: 29, tis: 30, battees: 32, paintees: 35, paitis: 35, chhattees: 36,
  adtees: 38, artis: 38, untaalis: 39, unchalis: 39, untaalees: 39, unchaalis: 39, unchaalees: 39, untaleess: 39, chaalis: 40, chalees: 40, chaalees: 40,
  paintaalis: 45, paitalis: 45, paintalees: 45, unchaas: 49, pachaas: 50, saat: 7, saath: 60, sath: 60, nabbe: 90,
  'पाँच': 5, 'छः': 6, 'पच्चिस': 25, 'उन्तालीस': 39, 'पैतालीस': 45, 'पैंतालिस': 45,
};

const UNITS = { lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, laakh: 1e5, 'लाख': 1e5,
  crore: 1e7, crores: 1e7, karod: 1e7, karor: 1e7, cr: 1e7, 'करोड़': 1e7,
  hazaar: 1e3, hazar: 1e3, thousand: 1e3, 'हजार': 1e3, 'हज़ार': 1e3 };
const FIXED = { dedh: 1.5, dedhh: 1.5, derh: 1.5, 'डेढ़': 1.5, dhai: 2.5, dhaai: 2.5, adhai: 2.5, 'ढाई': 2.5, 'अढ़ाई': 2.5, aadha: 0.5, half: 0.5, 'आधा': 0.5 };
const SHIFT = { saade: 0.5, sade: 0.5, sadhe: 0.5, saadhe: 0.5, 'साढ़े': 0.5, sava: 0.25, sawa: 0.25, 'सवा': 0.25, paune: -0.25, 'पौने': -0.25 };

const WORDS = new Map();
HINDI.forEach((w, i) => WORDS.set(w, i + 1));
DEVANAGARI.forEach((w, i) => WORDS.set(w.normalize('NFC'), i + 1));
ENGLISH.forEach((w, i) => WORDS.set(w, i + 1));
for (const [w, n] of [...Object.entries(ENGLISH_TENS), ...Object.entries(SPELLINGS)]) WORDS.set(w.normalize('NFC'), n);
const lookup = (table) => new Map(Object.entries(table).map(([k, v]) => [k.normalize('NFC'), v]));
const unitOf = lookup(UNITS), fixedOf = lookup(FIXED), shiftOf = lookup(SHIFT);

// Pairs that sound alike. The last four were real errors in the audio test on 31 Dec 2026; the rest are judgement.
const SOUND_ALIKE = [[1.5, 2.5], [19, 29], [29, 39], [39, 49], [25, 50], [7, 60], [13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90], [38, 48], [35, 45], [39, 40], [49, 50], [29, 30], [39.5, 49]];

const MONTH = /(per month|a month|monthly|every month|mahin\w*|maheen\w*|महीन\S*|माह)/;
const YEAR = /(per year|a year|yearly|annual\w*|saal\w*|salana|साल\S*|सालाना|वार्षिक)/;
const ABOUT = /(around|about|approx\w*|roughly|nearly|almost|lagbhag|kareeb|karib|takriban|लगभग|करीब|क़रीब)/;

function clean(text) {
  return text.normalize('NFC').toLowerCase()
    .replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d))
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/(\d)(?=[a-z\u0900-\u097f])/g, '$1 ')
    .replace(/₹|\brs\.?|rupees|rupaye/g, ' ')
    .replace(/[,;!?।()-]/g, ' ').replace(/\.(?!\d)/g, ' ');
}

// Reads the number that ends just before position `end`.
function multiplierBefore(tokens, end) {
  let i = end - 1;
  if (i < 0) return { value: 1, start: end };
  if (fixedOf.has(tokens[i])) {
    if (tokens[i] === 'half' && tokens[i - 1] === 'a' && tokens[i - 2] === 'and' && (WORDS.has(tokens[i - 3]) || /^\d+$/.test(tokens[i - 3])))
      return { value: (WORDS.get(tokens[i - 3]) ?? Number(tokens[i - 3])) + 0.5, start: i - 3 };
    return { value: fixedOf.get(tokens[i]), start: i };
  }
  let value;
  if (/^\d+(\.\d+)?$/.test(tokens[i])) value = Number(tokens[i]);
  else if (WORDS.has(tokens[i])) {
    value = WORDS.get(tokens[i]);
    if (tokens[i - 1] === 'point' && WORDS.has(tokens[i - 2])) { value = WORDS.get(tokens[i - 2]) + value / 10; i -= 2; }
    else if (value < 10 && ENGLISH_TENS[tokens[i - 1]]) { value += ENGLISH_TENS[tokens[i - 1]]; i -= 1; }
  } else if (shiftOf.has(tokens[i])) return { value: 1 + shiftOf.get(tokens[i]), start: i };
  else return null;
  if (shiftOf.has(tokens[i - 1])) return { value: value + shiftOf.get(tokens[i - 1]), start: i - 1, shifted: value };
  return { value, start: i };
}

export function parseAmount(text) {
  const said = clean(text);
  const tokens = said.split(/\s+/).filter(Boolean);
  const parts = [];
  let range = null;
  for (let i = 0; i < tokens.length; i++) {
    if (!unitOf.has(tokens[i])) continue;
    const m = multiplierBefore(tokens, i);
    if (!m) continue;
    // "18 to 22 lakh": the first number shares the unit of the second.
    if (/^(to|se|से)$/.test(tokens[m.start - 1] || '')) { const low = multiplierBefore(tokens, m.start - 1); if (low && low.start < m.start - 1 && low.value < m.value) range = { ...low, unit: unitOf.get(tokens[i]) }; }
    const last = parts.at(-1);
    // "ek crore bees lakh" is one amount; anything else starts a new one.
    if (last && last.end === m.start - 1 && unitOf.get(tokens[i]) < last.unit) last.more = m.value * unitOf.get(tokens[i]);
    else parts.push({ ...m, unit: unitOf.get(tokens[i]), end: i });
  }
  if (!parts.length) {
    // Skip years such as 2025, and 6-digit PIN codes unless money is mentioned.
    const money = /₹|\brs\b|rupees|rupaye|turnover|sales|bikri|बिक्री|रुपये/i.test(text);
    const plain = tokens.find(t => /^\d{4,}$/.test(t) && !/^(19|20)\d\d$/.test(t) && (t.length !== 6 || money));
    if (!plain) return null;
    parts.push({ value: Number(plain), unit: 1 });
  }

  if (range) parts.unshift(range);
  const p = parts[0];
  const period = MONTH.test(said) ? 'month' : YEAR.test(said) ? 'year' : null;
  const times = period === 'month' ? 12 : 1;
  const rupees = (n) => Math.round((n * p.unit + (p.more || 0)) * times);
  const value = rupees(p.value);

  const alternates = [];
  const add = (v, why) => { if (v !== value && !alternates.some(a => a.value === v)) alternates.push({ value: v, why }); };
  for (const [a, b] of SOUND_ALIKE) {
    if (p.value === a) add(rupees(b), 'sounds similar');
    if (p.value === b) add(rupees(a), 'sounds similar');
  }
  if (p.shifted) add(rupees(p.shifted), 'a small word may have been missed');
  if (ABOUT.test(said)) { add(Math.round(value * 0.9), 'you said "around"'); add(Math.round(value * 1.1), 'you said "around"'); }
  if (parts[1]) add(Math.round((parts[1].value * parts[1].unit + (parts[1].more || 0)) * times), 'you gave two amounts');
  if (!period) add(value * 12, 'it may be a monthly figure');
  return { value, period, alternates, monthly: period === 'month' ? value / 12 : null };
}

export function formatINR(n) {
  const short = (x) => String(Number(x.toFixed(2)));
  if (n >= 1e7) return `₹${short(n / 1e7)} crore`;
  if (n >= 1e5) return `₹${short(n / 1e5)} lakh`;
  return `₹${n.toLocaleString('en-IN')}`;
}
