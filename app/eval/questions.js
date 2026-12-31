// Real questions owners ask, answered by the running app from the official documents. Usage: node eval/questions.js [port]
import { newCase, hear, knownFor } from '../src/interview.js';
const B = `http://localhost:${process.argv[2] || 5173}`;
const post = (p, b) => fetch(B + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
const shop = newCase(); for (const l of ['Saree shop in Pune, saal ka 28 lakh, only in Maharashtra', 'no', 'no', 'ab Gujarat bhi bhejte hain', 'no']) hear(shop, l);
const known = knownFor(shop);
// Words a correct answer must contain, checked by hand against the documents. 'none' = the saved documents do not answer it.
export const QUESTIONS = [
  ['GST nahi liya toh penalty kitni lagegi?', /10,?000|ten thousand/i], ['Kya mujhe GST number dukaan ke board pe likhna padega?', /board|entrance/i],
  ['Composition scheme mein kitna tax dena padta hai?', /not (open|available|eligible)|cannot|half|one per/i], ['Can I register even if my sales are below the limit?', /^yes/i],
  ['Meri do dukaan hain same state mein, do registration chahiye?', /^No\b/i], ['If I shut the shop, how do I cancel the registration?', /REG-16/i],
  ['PAN zaroori hai kya?', /yes|PAN/i], ['Officer kitne din mein approve karega?', /7|seven/i], ['Registration certificate kab se valid hota hai?', /30|date/i],
  ['Kya officer mera ghar ka rent agreement maang sakta hai agar bijli ka bill mere naam pe hai?', /^No|enough|sufficient|no (additional|other|extra)/i], ['Saree pe GST rate kitna hai?', /5/],
  ['Address badal gaya toh kya karna hai?', /REG-14|15/i], ['Aadhaar nahi diya toh kya hoga?', /30|thirty|visit/i, /60|sixty/i], ['What happens if I do not reply to the officer notice?', /reject/i],
  ['GST return kab bharna hota hai?', /20|month|quarter/i], // Added after the search was tuned, and not tuned to.
  ['Achaar bechta hoon, GST rate kya hai?', /5/], ['GST milne ke baad certificate dukaan mein lagana padta hai kya?', /^yes/i], ['Kya main GST ke bina dusre state mein maal bhej sakta hoon?', /^No/i],
  ['Mere paas do state mein dukaan hai, kitne registration?', /each|two|separate|2/i], ['Registration ke liye kitni fees hai?', 'none'], ['Meri registration cancel ho gayi, wapas kaise chalu karun?', /REG-21|90/i, /\b30 days (of|from) the (order|cancel)/i],
  ['Exhibition stall ke liye registration kitne din chalta hai?', /90|ninety/i], ['Officer visit karega toh kya hoga?', /photo|verif|REG-30/i],
  ['Which bank gives the best business loan?', 'none'],
  // A third set, written after the current law text was added, and not tuned to.
  ['Bank account ki details kab deni hoti hain?', /30|thirty/i], ['Number aane se pehle customer se GST le sakta hoon?', /^No/i], ['How fast is the simplified registration under rule 14A?', /3|three/i],
  ['Return late bhara toh kitni late fee lagegi?', /100|hundred/i], ['Composition wale dukandar ko bill pe kya likhna hota hai?', /composition taxable person|bill of supply/i], ['My father who owned the shop died. What about his registration?', /cancel|legal heir|transfer|fresh|REG/i],
  // Added with CBIC Circular 257/03/2026-GST.
  ['Dukaan mere papa ke naam pe hai, kya chahiye?', /consent|sahmati/i], ['Registered rent agreement hai, makaan malik ka bijli bill bhi chahiye kya?', /^No/i, /undertaking/i], ['Rent agreement nahi hai toh kya doon?', /undertaking/i],
  ['Can I crop my photo from my Aadhaar card for the form?', /^No/i], ['Is a Udyam certificate needed as address proof?', /^No/i], ['Co-working space ka address de sakta hoon?', /member/i],
];
const run = async ([q, want, never]) => {
  // The same order as the page: look it up at once, and again with better search words only if that fails.
  const t = Date.now(), early = post('/api/ask', { question: q, search: '', known }), h = await post('/api/hear', { text: q });
  let a = await early; const quick = a.answered; if (!quick) a = await post('/api/ask', { question: q, search: h.search, known });
  return { q, quick, ok: want === 'none' ? !a.answered : Boolean(a.answered && want.test(a.answer) && !never?.test(a.answer)), a, search: h.search, s: ((Date.now() - t) / 1000).toFixed(1) };
};
const only = process.argv[3]?.split(',').map(Number); // for example: node eval/questions.js 5173 0,4,10
const out = []; for (const q of QUESTIONS.filter((_, i) => !only || only.includes(i))) { out.push(await run(q)); await new Promise(r => setTimeout(r, 3000)); } // the free tier allows a few calls a minute
for (const r of out) console.log(`${r.ok ? 'right' : 'CHECK'} ${r.s}s  ${r.q}\n   ${r.a.answered ? `${r.a.answer}\n   "${r.a.quote}" [${r.a.name}]` : `held back: ${r.a.problem || r.a.error}`}\n   searched: ${r.search}`);
console.log(`${out.filter(r => r.ok).length} of ${out.length} as expected, ${out.filter(r => /\bCA\b|accountant/.test(r.a.answer || '')).length} sent to a CA`);
console.log('quick path', out.filter(r => r.quick).length, 'median seconds', out.map(r => +r.s).sort((a, b) => a - b)[out.length >> 1]);
