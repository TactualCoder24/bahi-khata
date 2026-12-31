import { finished } from './src/quiet.js';
import { bestVoice } from './src/voice.js';
import { formatINR } from './src/numbers.js';
import { el } from './src/dom.js';
import { newCase, hear, next, showFact, knownFor } from './src/interview.js';
import { QUESTIONS, PATHS, SOURCES, PREMISES, CONSTITUTIONS, PARA_QUOTES, limitsFor, addressDiff, checkPapers, showDate, fromAi, yesNo, refusal, extract } from './src/journey.js';
import { takePapers, paperQuestion, papersFor, PAPER_CHOICES, sayFindings } from './src/intake.js';
import { filePaper, findingsFor, KINDS, SLOTS } from './src/verify.js';
import { thread } from './src/thread.js';
import { sharpness, SHARP_ENOUGH } from './src/sharp.js';
import { buildPack, packToText } from './src/pack.js';

const $ = (id) => document.getElementById(id);

let ai = false, c = newCase(), busy = false;
let input = freshPapers();
function freshPapers() { return { applicant: '', address: '', constitution: '', place: '', billInMyName: false, cancelledGstin: false, papers: {} }; }

// Made-up examples exist only at /app?demo.
const demo = new URLSearchParams(location.search).has('demo') ? await import('./src/demo.js') : null;

const PLACES = { '': 'Choose one', owned: PREMISES.owned, rented: 'Rented', rentedRegistered: 'Rented, registered agreement', rentedUnregistered: 'Rented, agreement not registered', noAgreement: PREMISES.noAgreement, family: PREMISES.family, inherited: PREMISES.inherited, coworking: PREMISES.coworking };

// Keep the newest message in view when the phone turns or its keyboard opens.
new ResizeObserver(() => { $('talk').scrollTop = $('talk').scrollHeight; }).observe($('talk'));
function bubble(who, text, kind = '') { const li = el('li', { className: `${who} ${kind}` }, text); $('talk').append(li); $('talk').scrollTop = $('talk').scrollHeight; return li; }

const line = thread($('thread')); // the stitch above the microphone
let lastSaid = ['', 'en-IN'];
function speak(text, lang) {
  lastSaid = [text, lang];
  if (!$('aloud').checked || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = lang;
  const voice = bestVoice(speechSynthesis.getVoices(), lang); if (voice) u.voice = voice;
  u.onstart = () => { if (!recorder && !recognition) line.mode('speak'); }; u.onend = u.onerror = () => { if (!recorder && !recognition && !busy) line.mode('rest'); };
  speechSynthesis.speak(u);
}
$('again').onclick = () => speak(...lastSaid);

// Buttons for noisy places, or for anyone who would rather not speak.
const YES_NO = [['Yes', 'yes'], ['No', 'no']];
function quick() {
  const choices = c.askingPaper ? PAPER_CHOICES[c.askingPaper] : c.conflict ? [['Yes, change it', 'yes'], ['No, keep the first', 'no']] : c.confirming ? [['Yes, that is right', 'yes'], ['No, ask again', 'no']]
    : { sells: [['Goods', 'goods'], ['Services', 'services'], ['Both', 'both']], exempt: [...YES_NO, ['Not sure', 'not sure']], state: null, turnover: null }[c.asking] ?? (c.asking && !['state', 'turnover', 'product'].includes(c.asking) ? YES_NO : null);
  const hint = { state: 'Say the city or the state', turnover: 'A yearly or monthly figure is fine' }[c.asking];
  $('quick').replaceChildren(...(choices ? choices.map(([label, say]) => el('button', { type: 'button', onclick: () => answer(say) }, label))
    : hint ? [el('p', {}, hint)] : c.result ? [el('p', {}, 'Has something changed? Just say it.')] : []));
  $('talk').scrollTop = $('talk').scrollHeight; // the buttons change how much room the chat has
}
function reply(r) {
  const hindi = $('reply').value === 'hi' && r.hi;
  const text = hindi ? r.hi : r.text;
  const li = bubble('app', text, r.kind); const s = SOURCES[r.source] || r.source;
  if (s) { if (r.quote) li.append(el('q', {}, r.quote)); li.append(el('a', { href: s.url || `/sources/${s.file}`, target: '_blank', rel: 'noopener' }, s.name)); }
  speak(text, hindi ? 'hi-IN' : 'en-IN');
}

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = await res.json(); if (!res.ok) throw new Error(out.error); return out;
}

const thinking = (on) => { line.mode(on ? 'think' : 'rest'); $('say').querySelector('.send').disabled = on; $('say').querySelector('.send').textContent = on ? 'Wait' : 'Send'; };
async function answer(text, fromAudio = null) {
  text = text.trim(); if (!text || busy) return;
  busy = true; bubble('me', text); thinking(true);
  let help = fromAudio;
  // The papers part of the talk needs no AI. Said earlier, for example inside a business profile, it is kept for later.
  const address = c.askingPaper === 'address', aboutPapers = takePapers(c, input, text);
  const news = !address && Object.entries(extract(text, c.facts).facts).some(([k, v]) => c.facts[k] !== v); // a change in the business still goes to the rules
  if (aboutPapers && c.result && !news) { c.log.push({ at: new Date().toISOString(), type: 'heard', detail: text }); thinking(false); busy = false; draw(); reply(paperReply()); quick(); return; }
  // A typed question is looked up while it is still being understood, so nobody waits for two steps in a row.
  const early = !fromAudio && ai && QUESTION.test(text) && !refusal(text) ? ask(text, '') : null;
  // Short answers need no AI. Longer ones get a second reading.
  if (!help && ai && !refusal(text) && (text.split(/\s+/).length > 3 || !yesNo(text)))
    try { help = fromAi(await post('/api/hear', { text, question: c.asking && QUESTIONS[c.asking].en })); } catch { /* carry on without AI */ }
  const r = hear(c, text, help, papersFor(input));
  if (r.unclear && aboutPapers) { const q = c.asking && QUESTIONS[c.asking]; Object.assign(r, { text: `Noted for your papers. ${q ? q.en : ''}`, hi: q && `कागज़ों के लिए लिख लिया। ${q.hi}` }); }
  const q = c.result && r.kind !== 'explain' && r.kind !== 'refuse' && paperQuestion(c, input);
  if (q) Object.assign(r, r.unclear ? { text: `I didn't catch that. ${q.en}`, hi: q.hi } : { text: `${r.text} ${q.en}`, hi: r.hi && `${r.hi} ${q.hi}` });
  if (r.lookup && ai) { const wait = bubble('app', 'Let me check the law.', 'wait'); if (fromAudio) speak('Let me check the law.', 'en-IN'); await lookUp(r, text, early); wait.remove(); }
  thinking(false); reply(r); busy = false; draw();
}

// ---- Papers shown to the camera ----
const card = (title, o, preview, lines) => { const li = el('li', { className: 'card' }, preview ? el('img', { src: preview, alt: '' }) : el('span', { className: 'pdf' }, 'PDF'), el('strong', {}, title),
  el('p', {}, [o.name, o.tenant && `for ${o.tenant}`].filter(Boolean).join(', ')), el('p', {}, [o.address, showDate(o.date)].filter(Boolean).join('. ')), el('ul', {}, lines.map(([ok, text]) => el('li', { className: ok ? '' : 'bad' }, text))));
  $('talk').append(li); $('talk').scrollTop = $('talk').scrollHeight; };
async function readPaper(file) {
  const pdf = file.type === 'application/pdf';
  if (pdf && file.size > 3e6) return { say: 'That PDF is too large. Use one under 3 MB, or take a photo of the page.' };
  const photo = pdf ? null : await preparePhoto(file);
  const o = await post('/api/paper', { file: await toFile(pdf ? file : photo.blob) }), clear = pdf || photo.sharp >= SHARP_ENOUGH;
  const preview = pdf ? null : URL.createObjectURL(photo.blob), { slot, learned } = filePaper(input, o, clear, preview);
  c.log.push({ at: new Date().toISOString(), type: 'paper-read', detail: slot ? `${KINDS[o.kind]}: ${o.address || 'no address'}, ${o.name || 'no name'}, ${clear && o.readable ? 'clear' : 'unclear'}${photo ? `, sharpness ${photo.sharp.toFixed(2)}` : ', PDF'}` : `${KINDS[o.kind]}: not used and not kept` });
  if (!slot) return { say: o.kind === 'identity' ? 'That is an identity card. It is not one of the papers for the business place, so I have not kept it.' : 'That is not one of the papers for GST registration. Show a bill, tax receipt, rent agreement or consent letter.' };
  const doc = input.papers[slot], p = papersFor(input), found = findingsFor(slot, checkPapers({ ...p, premises: p.premises || (slot === 'ownership' ? 'owned' : 'rented'), state: c.facts.state }).findings);
  const same = [!doc.unclear && 'Clear enough to read', input.address && doc.address && !found.some(f => f.code === 'ADDRESS_MISMATCH') && 'Address matches your application', doc.tenant && input.applicant && !learned.some(x => x.includes('applicant')) && !found.some(f => f.code === 'TENANT_MISMATCH') && 'It is in the applicant\u2019s name',
    doc.validUntil && !found.some(f => f.code === 'EXPIRED') && `Valid until ${showDate(doc.validUntil)}`, /bill/.test(o.kind) && doc.date && !found.some(f => f.code === 'OLD_BILL') && 'Recent enough'].filter(Boolean);
  card(KINDS[o.kind], doc, preview, [...same.map(x => [true, x]), ...found.map(f => [false, f.compare ? `The address is different from your application: ${f.compare[1]}` : f.query])]);
  c.papersAsked = true;
  return { slot, say: `I read your ${KINDS[o.kind].toLowerCase()}. ${learned.length ? `From it, I noted that ${learned.join(' and ')}. ` : ''}${found.length ? `${found[0].compare ? 'Its address does not match your application.' : found[0].query} ${found[0].fix}` : 'I found no problem in it.'}`,
    hi: `मैंने आपका कागज़ पढ़ लिया। ${found.length ? 'इसमें एक बात ठीक करनी है। स्क्रीन पर देखिए।' : 'इसमें कोई दिक्कत नहीं मिली।'}` };
}
async function takeFiles(files) {
  if (busy || !files.length) return;
  busy = true; $('show').disabled = $('mic').disabled = true; let last = null;
  for (const f of files) {
    const wait = bubble('app', 'Reading your paper.', 'wait'); line.mode('think');
    try { last = await readPaper(f); } catch { last = { say: 'That paper could not be read. Try a new photo in daylight, or type what is printed on it.' }; }
    wait.remove(); if (files.length > 1 && f !== files[files.length - 1]) bubble('app', last.say);
  }
  busy = false; $('show').disabled = $('mic').disabled = false; line.mode('rest'); draw();
  // Then carry on with whatever was being asked.
  const left = (buildPack(c, papersFor(input))?.findings || []).filter(f => f.code !== 'MISSING' && f.slot !== last.slot).length;
  if (left) last.say += ` ${left} point${left > 1 ? 's' : ''} from the other papers still need${left > 1 ? '' : 's'} fixing.`;
  const q = c.result ? paperQuestion(c, input) : c.asking ? QUESTIONS[c.asking] : null;
  reply({ kind: 'explain', text: `${last.say} ${q ? q.en : ''}`.trim(), hi: last.hi && `${last.hi} ${q ? q.hi : ''}`.trim() }); quick();
}
$('show').onclick = () => $('paper-file').click();
$('paper-file').onchange = async (e) => { const files = [...e.target.files]; e.target.value = ''; await takeFiles(files); };

// After something about the papers: the next question, or what the officer check found.
function paperReply() {
  const q = paperQuestion(c, input);
  return q ? { kind: 'ask', text: q.key === 'have' && input.address ? `Address: ${input.address}. ${q.en}` : q.en, hi: q.hi } : { kind: 'done', ...sayFindings(buildPack(c, papersFor(input))?.findings || []) };
}

// The owner's own question, answered from the official documents. The server rejects any answer it cannot prove.
const QUESTION = /\?|^(what|when|how|why|can|do|does|is|are|will|which)\b|\b(kya|kitn[aie]|kab|kaise|kyu?n|kaun|kahan)\b|क्या|कितन|कब|कैसे|क्यों|कौन/i;
const ask = (question, search) => post('/api/ask', { question, search, known: knownFor(c), hindi: $('reply').value === 'hi' }).catch(() => ({ answered: false, problem: 'no reply' }));
async function lookUp(r, question, early) {
  const hindi = $('reply').value === 'hi';
  try {
    let o = await early; if (!o?.answered) o = await ask(question, r.search);
    c.log.push({ at: new Date().toISOString(), type: 'answered', detail: o.answered ? `${o.answer} [${o.name}: "${o.quote}"]` : `held back: ${o.problem}` });
    if (!o.answered) return;
    Object.assign(r, { text: o.answer + (hindi ? '' : r.again), source: { name: o.name, file: o.file, url: o.url }, quote: o.quote });
    if (hindi) r.hi = o.answer;
  } catch { /* the built-in answer stays */ }
}

// ---- Microphone ----
let recorder = null, recognition = null;
function stopWhenQuiet(stream, mine) {
  const sound = new AudioContext(), meter = sound.createAnalyser(), slice = new Float32Array(meter.fftSize), done = finished();
  sound.createMediaStreamSource(stream).connect(meter);
  const timer = setInterval(() => {
    if (recorder !== mine) { clearInterval(timer); return sound.close(); }
    meter.getFloatTimeDomainData(slice);
    const loud = Math.sqrt(slice.reduce((s, x) => s + x * x, 0) / slice.length);
    $('mic').style.setProperty('--level', line.level(loud));
    if (done(loud, 60)) mine.stop();
  }, 60);
}
const micState = (on, label) => { line.mode(on ? 'listen' : label ? 'think' : 'rest'); $('mic').classList.toggle('on', on); $('mic-label').textContent = label || (on ? 'Listening. Tap to stop' : 'Tap and speak'); $('mic').setAttribute('aria-pressed', on); };
const toFile = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok({ type: blob.type.split(';')[0], data: r.result.split(',')[1] }); r.readAsDataURL(blob); });

// Browsers record in different formats. Plain 16 kHz WAV is small and widely accepted.
async function toWav(blob) {
  const ctx = new OfflineAudioContext(1, 1, 16000);
  const sound = await ctx.decodeAudioData(await blob.arrayBuffer()); // also resamples to 16 kHz
  const samples = sound.getChannelData(0), out = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at, t) => [...t].forEach((ch, i) => out.setUint8(at + i, ch.charCodeAt(0)));
  text(0, 'RIFF'); out.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt '); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, 16000, true); out.setUint32(28, 32000, true);
  out.setUint16(32, 2, true); out.setUint16(34, 16, true); text(36, 'data'); out.setUint32(40, samples.length * 2, true);
  samples.forEach((v, i) => out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return new Blob([out], { type: 'audio/wav' });
}

async function sendRecording(file) {
  $('mic').disabled = true; micState(false, 'Understanding');
  try {
    const o = await post('/api/hear', { file, question: c.asking && QUESTIONS[c.asking].en });
    if (o.transcript?.trim()) await answer(o.transcript, fromAi(o)); else bubble('app', "I couldn't hear anything. Try again closer to the microphone.");
  } catch {
    // Keep the recording, so nobody has to repeat themselves.
    bubble('app', 'The speech service is busy. Your recording is saved.');
    $('quick').replaceChildren(el('button', { type: 'button', onclick: () => sendRecording(file) }, 'Send it again'));
  }
  $('mic').disabled = false; const talking = window.speechSynthesis?.speaking; micState(false); if (talking) line.mode('speak');
}

$('mic').onclick = async () => {
  window.speechSynthesis?.cancel();
  if (recorder) return recorder.stop();
  if (recognition) return recognition.stop();
  if (ai) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const bits = []; recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => bits.push(e.data);
      recorder.onstop = async () => {
        const type = recorder.mimeType; recorder = null; $('mic').disabled = true; micState(false, 'Understanding'); stream.getTracks().forEach(t => t.stop());
        await sendRecording(await toFile(await toWav(new Blob(bits, { type }))));
      };
      recorder.start(); micState(true, 'Listening. Stops when you do');
      stopWhenQuiet(stream, recorder);
      const mine = recorder; setTimeout(() => { if (recorder === mine) mine.stop(); }, 90e3); // longer recordings are too big to send
    } catch { recorder = null; bubble('app', 'The microphone is blocked. Allow it in the browser, or type your answer.'); }
    return;
  }
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) return bubble('app', 'This browser cannot listen. Open the page in Chrome, or type your answer.');
  recognition = new Speech(); recognition.lang = $('speech').value; recognition.interimResults = true;
  let live = null;
  recognition.onresult = (e) => {
    const r = e.results[e.results.length - 1], heard = r[0].transcript;
    live ??= bubble('me', '', 'live'); live.textContent = heard; $('talk').scrollTop = $('talk').scrollHeight;
    if (r.isFinal) { live.remove(); live = null; answer(heard); }
  };
  recognition.onerror = (e) => bubble('app', e.error === 'not-allowed' ? 'The microphone is blocked. Allow it in the browser, or type your answer.' : "I couldn't hear that. Try again, or type your answer.");
  recognition.onend = () => { live?.remove(); recognition = null; micState(false); };
  recognition.start(); micState(true);
};
$('say').onsubmit = (e) => { e.preventDefault(); if (busy) return; const t = $('text').value; $('text').value = ''; answer(t); };

// Shrinks large phone photos and measures blur before anything is sent.
export async function preparePhoto(file) {
  const img = await createImageBitmap(file), draw = (width) => {
    const s = Math.min(1, width / img.width), cv = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s)), g = cv.getContext('2d');
    g.drawImage(img, 0, 0, cv.width, cv.height); return [cv, g];
  };
  const [small, g] = draw(900), px = g.getImageData(0, 0, small.width, small.height).data, gray = new Float32Array(small.width * small.height);
  for (let i = 0; i < gray.length; i++) gray[i] = 0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2];
  return { sharp: sharpness(gray, small.width, small.height), blob: await draw(1600)[0].convertToBlob({ type: 'image/jpeg', quality: 0.85 }) };
}

// ---- Case file ----
function save(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  el('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function source(id, para) {
  const s = SOURCES[id];
  return el('details', { className: 'src' }, el('summary', {}, para ? `${s.name}, ${para}` : s.name),
    el('blockquote', { lang: 'en' }, `“…${PARA_QUOTES[para] || s.quote}…”`), el('a', { href: `/sources/${s.file}`, target: '_blank', rel: 'noopener' }, 'Open the official document'));
}
const block = (id, title, ...kids) => el('section', { className: 'part', id }, el('h2', {}, title), ...kids);
function svg(d, attrs = {}) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d);
  for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v); s.append(p); return s;
}
const ICONS = { // shape as well as colour, so it works for colour-blind readers
  applicable: ['M4 12.5l5 5L20 6.5', '#14603f'], conditional: ['M12 3v9m0 0l-7 8m7-8l7 8', '#1d2b5c'],
  inapplicable: ['M5 12h14', '#47517a'], unresolved: ['M8 8.5a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.2-1.5 2.3M12 19v.5', '#9c1c2e'] };

// A log scale keeps ₹20 lakh and ₹1.5 crore readable on one line.
function numberLine() {
  const v = c.facts.turnover, maybe = c.confirming?.value;
  let limits = limitsFor(c.facts);
  // While checking a number, zoom in on the limits that lie between the two readings.
  if (maybe) { const near = limits.filter(l => l.at >= Math.min(v, maybe) && l.at <= Math.max(v, maybe)); if (near.length) limits = near; }
  if (v === undefined || !limits.length) return null;
  const all = [v, maybe, ...limits.map(l => l.at)].filter(Boolean);
  const low = Math.log(Math.min(...all) / (maybe ? 1.12 : 2.2)), high = Math.log(Math.max(...all) * (maybe ? 1.18 : 1.7)), at = (n) => `${((Math.log(n) - low) / (high - low)) * 100}%`;
  const mark = (n, label, cls) => el('div', { className: `mark ${cls}`, style: `left:${at(n)}` }, el('i'), el('span', {}, el('strong', {}, formatINR(n)), label));
  const summary = `Yearly sales ${formatINR(v)}. ${limits.map(l => `${l.label} ${formatINR(l.at)}`).join('. ')}.${maybe ? ` Possible mishearing ${formatINR(maybe)}.` : ''}`;
  return el('div', { className: 'line', role: 'img', 'aria-label': summary }, el('div', { className: 'track' }, el('div', { className: 'fill', style: `width:${at(v)}` }),
    limits.map(l => el('div', { className: 'limit', style: `left:${at(l.at)}` }, el('span', {}, el('strong', {}, formatINR(l.at)), l.label))),
    maybe && mark(maybe, 'or did you say this?', `maybe ${maybe > v ? 'right' : 'left'}`), mark(v, maybe ? 'I heard this' : 'Your yearly sales', maybe && maybe < v ? 'right' : 'left')));
}
const field = (label, key, attrs = {}) => el('label', {}, label, el('input', { key, value: input[key], onchange: (e) => { input[key] = e.target.value; draw(); }, ...attrs }));
const tick = (label, key) => el('label', { className: 'tick' }, el('input', { key, type: 'checkbox', checked: input[key], onchange: (e) => { input[key] = e.target.checked; draw(); } }), label);
const choose = (label, key, options) => el('label', {}, label, el('select', { key, onchange: (e) => { input[key] = e.target.value; draw(); } }, Object.entries(options).map(([v, t]) => el('option', { value: v, selected: input[key] === v }, t))));

// The owner's own photo beside the officer's question, so they can see it for themselves.
const photoOf = (f) => { const doc = Object.values(input.papers).find(d => d.photo && d.address === f.compare[0]); return doc && el('img', { className: 'proof', src: doc.photo, alt: `Your photo of the paper that shows ${doc.address}` }); };
function paperRow(n) {
  const doc = input.papers[n.id];
  const set = (k, v) => { input.papers[n.id] = { ...input.papers[n.id], [k]: v }; draw(); };
  const row = el('div', { className: 'paper' },
    el('label', { className: 'tick' }, el('input', { key: `${n.id}-have`, type: 'checkbox', checked: Boolean(doc), onchange: (e) => { if (e.target.checked) input.papers[n.id] = {}; else delete input.papers[n.id]; draw(); } }), n.label),
    el('span', { className: 'src' }, n.para, doc?.kind ? ` Read from your ${KINDS[doc.kind].toLowerCase()}.` : ''));
  if (doc && ['ownership', 'agreement', 'consent', 'membership'].includes(n.id)) {
    row.append(el('div', { className: 'form' },
      el('label', {}, doc.fromPhoto ? `Address read from the photo. Correct it if wrong.${doc.printed ? ` Printed as: ${doc.printed}` : ''}` : 'Address printed on it', el('input', { key: `${n.id}-address`, value: doc.address || '', onchange: (e) => set('address', e.target.value) })),
      el('label', {}, n.id === 'agreement' ? "Landlord's name on it" : 'Name printed on it', el('input', { key: `${n.id}-name`, value: doc.name || '', onchange: (e) => set('name', e.target.value) })),
      el('label', { className: 'tick' }, el('input', { key: `${n.id}-unclear`, type: 'checkbox', checked: Boolean(doc.unclear), onchange: (e) => set('unclear', e.target.checked) }), 'Blurred or cut off')));
  }
  return row;
}
// Every paper beside the application, with the words that differ marked.
function matchTable(findings) {
  const has = (code) => findings.some(f => f.code === code), flag = (code, text) => (has(code) ? el('mark', {}, text) : text);
  const rows = Object.values(input.papers).filter(d => d.fromPhoto); if (!rows.length) return null;
  const differ = (x, y) => (x && y ? addressDiff(x, y).map(w => [w.differs ? el('mark', {}, w.text) : w.text, ' ']).flat() : x || 'Not found');
  return el('div', { className: 'scroll' }, el('table', { className: 'match' }, el('thead', {}, el('tr', {}, ['Paper', 'Name', 'Address', 'Date'].map(x => el('th', { scope: 'col' }, x)))),
    el('tbody', {}, el('tr', {}, el('td', {}, 'Your application'), el('td', { 'data-of': 'Name' }, input.applicant || 'Not given yet'), el('td', { 'data-of': 'Address' }, input.address || 'Not given yet'), el('td', {}, '')),
      rows.map(d => el('tr', {}, el('td', {}, KINDS[d.kind]), el('td', { 'data-of': 'Name' }, d.name ? flag(d.kind in SLOTS && SLOTS[d.kind] === 'ownership' ? 'NAME_MISMATCH' : '', d.name) : 'Not found', d.tenant && ', for ', d.tenant && flag('TENANT_MISMATCH', d.tenant)), el('td', { 'data-of': 'Address' }, differ(d.address, input.address)), el('td', { 'data-of': 'Date' }, d.validUntil ? flag('EXPIRED', `Valid until ${showDate(d.validUntil)}`) : d.date ? flag(SLOTS[d.kind] === 'ownership' ? 'OLD_BILL' : '', showDate(d.date)) : 'Not found'))))),
    el('p', { className: 'src' }, 'This compares what is printed. It cannot tell whether a paper is genuine.'));
}

function draw() {
  const page = $('page'), p = buildPack(c, papersFor(input)), out = [];
  $('new').hidden = !Object.keys(c.facts).length;
  const focused = page.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  quick();
  const facts = Object.entries(c.facts);
  if (!facts.length) {
    out.push(el('p', { className: 'path' }, 'Find your GST path by talking about your shop.'),
      el('p', { className: 'lead' }, 'Tap the microphone and tell me these three things in your own words. You can also paste a business profile or ask a question.'),
      el('ol', { className: 'steps start' }, ['What you sell, and in which city', 'How much you sell in a month or a year', 'Whether you sell to other states or online'].map(x => el('li', {}, x))),
      demo && el('div', { className: 'examples' }, el('h2', {}, 'Demo examples'), demo.EXAMPLES.map(([name, line]) => el('button', { type: 'button', onclick: () => answer(line) }, el('strong', {}, name), `“${line}”`))));
    page.replaceChildren(...out.filter(Boolean)); return;
  }
  if (p) out.push(el('nav', { className: 'jump', 'aria-label': 'Case file' }, [['result', 'Result'], ['needs', 'Requirements'], ...(p.steps.length ? [['next', 'Next steps']] : []), ...(p.registering ? [['papers', 'Papers'], ['officer', 'Officer check', p.findings.length], ['draft', 'Mock application']].slice(0, p.draft ? 3 : 1) : p.brief ? [['brief', 'Your one question']] : [])]
    .map(([id, label, n]) => el('a', { href: `#${id}` }, label, n > 0 && el('span', { className: 'count' }, String(n))))));
  if (p && c.changedFrom) out.push(el('div', { className: 'change' }, el('s', {}, PATHS[c.changedFrom]), svg('M3 12h17m-6-6l6 6-6 6'), el('strong', {}, `Now: ${p.headline}`)));
  out.push(el('p', { className: 'path', id: 'result' }, p ? p.headline : c.confirming ? 'One number needs checking.' : 'A few facts are still missing.'));
  if (!p) out.push(el('p', { className: 'lead' }, c.confirming ? `These two figures sound alike but lead to different results: ${formatINR(c.facts.turnover)} and ${formatINR(c.confirming.value)}.` : 'I only ask what can change your result.'));
  if (p) p.reasons.forEach(r => out.push(el('p', { className: 'lead' }, r.text), source(r.source)));
  out.push(numberLine());
  out.push(block('told', 'What you told me', el('dl', { className: 'facts' }, facts.map(([k, v]) => el('div', {}, el('dt', {}, QUESTIONS[k].label), el('dd', {}, showFact(k, v)),
    el('button', { type: 'button', className: 'link no-print', 'aria-label': `Change ${QUESTIONS[k].label}`, onclick: () => { delete c.facts[k]; if (k === 'turnover') c.amount = null; reply(next(c)); draw(); } }, 'Change'))))));

  if (p) {
    const names = { applicable: 'Applies to you', conditional: 'Applies only if', inapplicable: 'Does not apply', unresolved: 'Not settled yet' };
    out.push(block('needs', 'Requirements', el('div', { className: 'reqs' }, Object.entries(names).filter(([g]) => p.groups[g].length).map(([g, title]) =>
      el('div', { className: 'req' }, el('h3', {}, svg(ICONS[g][0], { stroke: ICONS[g][1], fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round' }), title), el('ul', { className: 'plain' }, p.groups[g].map(r => el('li', {}, r.text, source(r.source)))))))));
    if (p.steps.length) out.push(block('next', 'What to do next', el('ol', { className: 'steps' }, p.steps.map(x => el('li', {}, x))), source('ins')));
    if (p.registering) {
      out.push(block('papers', 'Your papers',
        ai && el('p', { className: 'lead' }, 'Show me your papers and I will check them against your application and each other.'),
        ai && el('button', { type: 'button', className: 'main no-print', onclick: () => $('show').click() }, 'Show photos or PDFs'), matchTable(p.findings),
        demo && el('button', { type: 'button', className: 'link no-print', onclick: () => { input = { ...freshPapers(), ...structuredClone(demo.SAMPLE_PAPERS) }; draw(); } }, 'Fill in the sample papers'),
        el('div', { className: 'form' }, field('Your name', 'applicant'), field('Business address with PIN code', 'address'),
          choose('Business type', 'constitution', { '': 'Choose one', ...CONSTITUTIONS }), choose('Premises', 'place', PLACES),
          input.place === 'rentedUnregistered' && tick('The electricity or water bill is in my name', 'billInMyName'),
          tick('A GSTIN on my PAN was cancelled before', 'cancelledGstin')),
        p.draft ? el('h3', {}, 'Tick what you have') : el('p', { className: 'lead' }, 'Choose your business type and premises, and I will list the papers you need.'), p.needed.map(paperRow)));
    }
    if (p.draft) {
      out.push(block('officer', 'What an officer may question',
        p.findings.length ? p.findings.map(f => el('div', { className: 'query' }, el('p', { className: 'q' }, f.compare ? `${f.paper} and your application show different addresses.` : f.query),
          f.compare && el('dl', { className: 'compare' }, [['On the paper', f.compare[0], f.compare[1]], ['In the application', f.compare[1], f.compare[0]]].map(([label, x, y]) => [el('dt', {}, label), el('dd', {}, addressDiff(x, y).map(w => [w.differs ? el('mark', {}, w.text) : w.text, ' ']).flat())]).flat()),
          f.compare && photoOf(f), el('p', {}, f.fix), source('ins', f.para)))
          : el('p', { className: 'good' }, 'Nothing in these papers matches the official grounds for a query. The officer still makes the decision.'),
        el('h3', {}, 'You should not be asked for'), el('ul', { className: 'plain' }, p.notNeeded.map(n => el('li', {}, n.text, el('div', { className: 'src' }, `${SOURCES.ins.name}, ${n.para}`))))));
      out.push(block('draft', 'Mock application, FORM GST REG-01', el('div', { className: 'sheet' }, el('div', { className: 'stamp' }, 'MOCK', el('br'), 'Not filed'), el('strong', {}, p.draft.ready ? 'Papers complete' : `Fix ${p.findings.length} point${p.findings.length > 1 ? 's' : ''} before using this`),
        el('dl', {}, p.draft.fields.map(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]).flat()))));
      if (p.letter) out.push(block('letter', p.letter.title, el('p', {}, p.letter.how), source('ins', p.letter.annex),
        el('div', { className: 'sheet letter' }, el('div', { className: 'stamp' }, 'DRAFT', el('br'), 'Not signed'), p.letter.lines.map(x => el('p', {}, x.split(/(\[[^\]]+\])/).map(t => t.startsWith('[') ? el('mark', {}, t.slice(1, -1)) : t)))),
        el('button', { type: 'button', className: 'link no-print', onclick: () => save('gst-letter.txt', p.letter.lines.join('\n\n')) }, 'Download this letter')));
      if (p.reply.length) out.push(block('reply04', 'Mock reply if the officer asks, FORM GST REG-04', el('p', {}, 'Use each line only after you have fixed that point. The reply is due within 7 working days.'), el('ul', { className: 'plain' }, p.reply.map(r => el('li', {}, r.answer)))));
    }
    if (p.brief) out.push(block('brief', 'Brief for a CA or GST officer', el('div', { className: 'sheet' }, el('div', { className: 'stamp' }, 'MOCK', el('br'), 'Not sent'), el('strong', {}, p.brief.question), el('p', {}, `Safe step meanwhile: ${p.brief.meanwhile}`), el('p', {}, p.brief.ask), el('dl', {}, p.brief.facts.map(f => [el('dt', {}, f.label), el('dd', {}, f.value)]).flat()))));
    out.push(el('section', { className: 'part no-print' }, el('button', { type: 'button', className: 'main', onclick: () => save('gst-readiness-pack.txt', packToText(buildPack(c, papersFor(input)))) }, 'Download decision pack')));
  }
  const wasOpen = page.querySelector('.log-box')?.open;
  out.push(el('section', { className: 'part' }, el('details', { className: 'log-box', open: Boolean(wasOpen) }, el('summary', {}, `Record of this case, ${c.log.length} entries`), el('ol', { className: 'log' }, c.log.map(e => el('li', {}, `${e.type}: ${e.detail}`))))));
  page.replaceChildren(...out.filter(Boolean));
  // Redrawing must not throw keyboard users back to the top.
  if (focused) page.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}
$('new').onclick = () => { window.speechSynthesis?.cancel(); c = newCase(); input = freshPapers(); $('talk').replaceChildren(); reply(next(c)); draw(); scrollTo(0, 0); $('text').focus(); };

// Leaving the page loses the case, so ask first.
addEventListener('beforeunload', (e) => { if (Object.keys(c.facts).length) e.preventDefault(); });

fetch('/api/status').then(r => r.json()).then(s => { ai = s.ai; $('show').hidden = !ai; $('service').textContent = ai ? 'AI speech is on' : 'Using browser speech'; draw(); }).catch(() => {}).then(() => {
  // A line written on the landing page's label starts the case.
  const line = sessionStorage.getItem('first-line'); sessionStorage.removeItem('first-line'); if (line) answer(line);
});
{ const first = next(c); lastSaid = [first.text, 'en-IN']; bubble('app', first.text); draw(); }
