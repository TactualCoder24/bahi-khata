// Short answers to the owner's own questions. Each one points to an official document.
// If there is no source in our set, Bahi Khata says so instead of guessing.
import { neededPapers } from './officer.js';

const ASKING = /\?|\b(kya|kyun|kyu|kyon|kaise|kitn[aei]|kaun\w*|matlab|what|why|how|which|when|explain|samjha\w*|bata\w*)\b|क्या|क्यों|कैसे|कितन|कौन|मतलब|समझा|बताइ/;
const TOPICS = [
  ['composition', /composition|कंपोज़िशन|कंपोजिशन|कम्पोजिशन/],
  ['penalty', /penalt|\bfine\b|jurmana|जुर्माना|fees?\b|\bfee\b|kharcha|फीस|tax rate|kitna tax|gst rate/],
  ['papers', /document|paper|kaga[zj]|dastavez|दस्तावेज|कागज|डॉक्यूमेंट/],
  ['time', /how long|kitne din|kab tak|kitna time|when will|how many days|कितने दिन|कब तक/],
  ['officer', /officer|notice|reg-?03|अफसर|नोटिस/],
  ['enrolment', /enrol/],
  ['turnover', /turnover|sales ka matlab|बिक्री का मतलब|टर्नओवर/],
  ['who', /sab ?ko|everyone|every (business|shop)|kis ?ko|सबको|सब को|किसको/],
  ['why', /^\W*(why|kyun|kyu|kyon|क्यों)|why (do|don'?t|is|not)|(kyun|kyu|kyon) (nahi|chahiye|zaroor)|क्यों/],
];
export const TOPIC_NAMES = TOPICS.map(([n]) => n);

export function topicOf(text) {
  const t = text.normalize('NFC').toLowerCase();
  return ASKING.test(t) ? TOPICS.find(([, re]) => re.test(t))?.[0] || null : null;
}

export function explain(topic, result, papersInput) {
  switch (topic) {
    case 'composition': return { source: 's10', text: 'Composition is a simpler GST scheme for small businesses. You pay a small percentage of your sales. It is not open to a business selling goods to other states.' };
    case 'turnover': return { source: 's22', text: 'Turnover means your total sales in the financial year, from everything you supply, before taking out your costs. It is not your profit.' };
    case 'enrolment': return { source: 'n34', text: 'An enrolment number lets a small seller sell goods on an online marketplace within one state without GST registration. You get it on the GST portal using your PAN.' };
    case 'who': return { source: 's22', text: 'No, not every business. It depends on what you sell, whether you sell to other states or online, and your yearly sales. Tell me those and I will check.' };
    case 'time': return { source: 'ins', text: 'If your papers are complete and the application is not marked risky, officers should approve it within 7 working days. If a visit to your premises is needed, it can take up to 30 days.' };
    case 'officer': return { source: 'ins', text: 'An officer can ask for clarification in Form REG-03. You reply in Form REG-04 within 7 working days. If you do not reply, the application can be rejected.' };
    case 'papers': return { source: 'ins', text: !papersInput?.premises || !papersInput.constitution
      ? 'If you register, you need a photo, one proof of your business place, and for a partnership, society or trust, proof of how it was formed. The exact list depends on whether the place is owned, rented or shared by family. Choose that under Your papers and I will list them.'
      : `If you register, you need: ${neededPapers(papersInput).map(n => n.label.replace(/^One /, 'one ')).join('; ')}. This changes with your premises and business type.` };
    case 'why': return result ? { source: result.reasons[0].source, text: result.reasons.map(r => r.text).join(' ') } : { source: 's22', text: 'I ask only for facts that can change your result. Registration depends on what you sell, where you sell it, and your yearly sales.' };
    default: return { source: null, text: 'I could not find an answer to that in the official documents I have, so I will not guess. The GST help desk is on the GST portal, under Help.' };
  }
}
