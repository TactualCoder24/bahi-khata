// The papers part of the conversation, by voice: whose place it is, who runs the business, the address and which papers are ready.
import { neededPapers } from './gst/officer.js';

const FAMILY = /\b(papa|pita(ji)?|father|dad|mummy|mother|maa|bhai|brother|sister|behen|wife|husband|pati|patni|uncle|chacha|family|friend|dost|relative)\b|पापा|पिता|माँ|मां |माता|भाई|बहन|पत्नी|पति|चाचा|दोस्त|परिवार/;
const THEIRS = /naam|name|house|ghar|own|dukaan|shop|place|property|ki hai|ka hai|नाम|घर|मकान|दुकान/;
const DEAD = /\b(late|died|death|dead|expired|dehant|guzar|nahi rahe)\b|स्वर्गीय|देहांत|निधन|गुज़र|गुजर|नहीं रहे/;
const RENT = /\b(rent(ed)?|kira[yi]\w*|lease[d]?|bhada|landlord|makaan malik|makan malik)\b|किराय|किराए|भाड़े|मकान मालिक/;
const OWN = /\b(khud k[ie]|apn[ie] (khud ki |hi )?(dukaan|dukan|shop|jagah|property|hai)|i own|we own|own (shop|place|property|it)|owned by me|mere (hi )?naam|my (own )?name)\b|खुद की|ख़ुद की|अपनी (ही )?(दुकान|जगह|है)|मेरे (ही )?नाम/;
const NO = /\b(no|not|nahi|nahin|nhi|without|don'?t|isn'?t|unregistered)\b|नहीं|बिना/;
const AGREEMENT = /agreement|\bdeed\b|contract|एग्रीमेंट|एग्रिमेंट|करार|अनुबंध/, REGISTERED = /regist|रजिस्ट|पंजीकृत/;
const ASKS = /\?|^(what|when|how|why|can|do|does|is|are|will|which)\b|\b(kya|kitn[aie]|kab|kaise|kyu?n|kaun)\b|क्या|कितन|कब |कैसे|क्यों|कौन/;
const WORDS = { photo: /photo|tasveer|फोटो|फ़ोटो|तस्वीर/, ownership: /\bbill\b|bijli|electric|water|property tax|tax receipt|khata\b|बिल|बिजली|पानी|रसीद|खाता/, agreement: AGREEMENT, consent: /consent|noc\b|sahmati|सहमति|एनओसी/, undertaking: /undertaking|अंडरटेकिंग/,
  death: /death cert|mrityu|मृत्यु/, affidavit: /affidavit|halafnama|हलफ/, membership: /membership|मेंबरशिप/, deed: /\bdeed\b|registration certificate|डीड/ };
const NAMES = { photo: 'photo', ownership: 'electricity bill or tax receipt', agreement: 'rent agreement', consent: 'consent letter', undertaking: 'undertaking', death: 'death certificate', affidavit: 'affidavit', membership: 'membership agreement', deed: 'partnership deed or registration certificate' };

export const premisesOf = (place) => (place.startsWith('rented') ? 'rented' : place);
export const papersFor = (i) => ({ ...i, premises: premisesOf(i.place), registered: i.place === 'rentedRegistered' });

function placeIn(t, asking) {
  if (/co-?working|को-?वर्किंग/.test(t)) return 'coworking';
  if (FAMILY.test(t) || /dada|grandfather|grandmother|दादा|दादी/.test(t)) { if (DEAD.test(t) && /naam|name|shop|dukaan|house|place|नाम|दुकान/.test(t)) return 'inherited'; if (FAMILY.test(t) && (asking || THEIRS.test(t)) && !RENT.test(t)) return familyOwns(t, asking); }
  const rented = RENT.test(t);
  if (rented || asking === 'agreement') {
    for (const c of t.split(/[,.;।]|\b(?:but|lekin|aur|and)\b|लेकिन|और/)) {
      if (REGISTERED.test(c)) return NO.test(c) ? 'rentedUnregistered' : 'rentedRegistered';
      if (AGREEMENT.test(c) && NO.test(c)) return 'noAgreement';
    }
    if (asking === 'agreement') return /^\W*(yes|haan|haa|ji|हाँ|हां|जी)/.test(t) ? 'rentedRegistered' : NO.test(t) ? 'rentedUnregistered' : null;
    return 'rented';
  }
  return OWN.test(t) || (asking === 'place' && /\b(own|apni|khud|meri|mera|mine)\b|अपनी|मेरी|खुद/.test(t)) ? 'owned' : null;
}
// "Two brothers run it" is about who runs the business. "In my brother's name" is about the place.
const familyOwns = (t, asking) => (asking === 'place' || /(naam|name|नाम)/.test(t) || new RegExp(`(${FAMILY.source})\\S{0,3}( s)? (k[aie] |के |की |का )?(own |apni )?(house|home|ghar|shop|dukaan|dukan|place|property|makaan|घर|दुकान|मकान)`).test(t) || /owned by|owns/.test(t) ? 'family' : null);

function constitutionIn(t, asking) {
  if (/\bpartner(s|ship)?\b|sajhedar|पार्टनर|साझेदार/.test(t)) return 'partnership';
  if (/\b(society|trust|club)\b|सोसाइटी|ट्रस्ट|संस्था/.test(t)) return 'other';
  if (/proprietor|akel[aie]|\balone\b|only me|just me|sole owner|sirf main|प्रोपराइटर|अकेल|सिर्फ मैं|सिर्फ़ मैं/.test(t)) return 'proprietor';
  return asking === 'constitution' && /\b(main|me|myself|khud)\b|मैं|खुद/.test(t) ? 'proprietor' : null;
}

const add = (c, detail) => c.log.push({ at: new Date().toISOString(), type: 'papers', detail });
// Puts what was said into `input`, the same record the form edits. Returns whether anything was learned.
export function takePapers(c, input, text) {
  const t = text.normalize('NFC').toLowerCase().replace(/’/g, "'"), asking = c.askingPaper; let learned = false;
  if (ASKS.test(t)) return false;
  const place = placeIn(t, asking), constitution = constitutionIn(t, asking);
  if (place && place !== input.place) { input.place = place; add(c, `Premises: ${place} (from speech)`); learned = true; }
  if (constitution && constitution !== input.constitution) { input.constitution = constitution; add(c, `Business type: ${constitution} (from speech)`); learned = true; }
  if (asking === 'confirmAddress') {
    if (NO.test(t)) { c.addressOther = true; learned = true; }
    else if (/\b(yes|haan|haa|ji|sahi|correct|right)\b|हाँ|हां|जी|सही/.test(t)) { input.address = c.seenAddress; add(c, `Business address: ${input.address} (from the paper, confirmed)`); learned = true; }
  }
  if (asking === 'address') {
    const said = text.replace(/\b(\d)[ -]?(\d)[ -]?(\d)[ -]?(\d)[ -]?(\d)[ -]?(\d)\b/, '$1$2$3$4$5$6').trim();
    if (/\b[1-9]\d{5}\b/.test(said)) { input.address = said; add(c, `Business address: ${said} (from speech)`); learned = true; }
    else if (/later|skip|baad m|बाद में/.test(t) || /^\W*(no|nahi|nahin|नहीं)\W*$/.test(t)) { c.addressLater = true; learned = true; }
  }
  if (asking === 'have' || /\b(paas|have|ready|taiyar)\b|पास|तैयार/.test(t)) {
    const all = asking === 'have' && /\b(all|everything|sab|sabhi|saare)\b|सब|सभी/.test(t) && !NO.test(t);
    const ids = new Set(input.place && input.place !== 'rented' ? neededPapers(papersFor(input)).map(n => n.id) : Object.keys(WORDS));
    for (const clause of t.split(/[,.;।]|\b(?:but|lekin|par)\b|लेकिन/)) for (const id of ids)
      if ((all || (WORDS[id].test(clause) && !NO.test(clause))) && !input.papers[id]) { input.papers[id] = {}; add(c, `Ready: ${NAMES[id]} (from speech)`); learned = true; }
    if (asking === 'have' && (learned || NO.test(t) || /later|baad|बाद/.test(t))) { c.papersAsked = true; learned = true; }
  }
  return learned;
}

// The next thing to ask about the papers, or null. It also remembers what was asked, so a short answer makes sense.
export function paperQuestion(c, input) {
  c.askingPaper = null;
  if (!c.result || !['REGULAR', 'COMPOSITION', 'CASUAL'].includes(c.result.path)) return null;
  const q = (key, en, hi) => { c.askingPaper = key; return { key, en, hi }; };
  if (!input.place) return q('place', 'Now your papers. Is the business place your own, rented, or owned by family?', 'अब आपके कागज़। काम की जगह आपकी अपनी है, किराये की है, या परिवार की है?');
  if (input.place === 'rented') return q('agreement', 'Is your rent agreement registered, not registered, or is there no agreement?', 'किराये का एग्रीमेंट रजिस्टर्ड है, रजिस्टर्ड नहीं है, या एग्रीमेंट ही नहीं है?');
  if (!input.constitution) return q('constitution', 'Do you run the business alone, in partnership, or as a society or trust?', 'आप काम अकेले करते हैं, पार्टनरशिप में, या सोसाइटी या ट्रस्ट है?');
  const seen = Object.values(input.papers).find(d => d.fromPhoto !== false && !d.unclear && /\b\d{6}\b/.test(d.address || ''))?.address;
  c.seenAddress = seen;
  if (!input.address && seen && !c.addressOther) return q('confirmAddress', `Your paper says: ${seen}. Is this the business address?`, `आपके कागज़ पर लिखा है: ${seen}। क्या यही काम की जगह का पता है?`);
  if (!input.address && !c.addressLater) return q('address', 'Tell me the full address of the place, with the shop number and the PIN code. Or say later.', 'जगह का पूरा पता बताइए, दुकान नंबर और पिन कोड के साथ। या बोलिए, बाद में।');
  const missing = neededPapers(papersFor(input)).filter(n => !input.papers[n.id]);
  if (missing.length && !c.papersAsked) return q('have', `You need: ${missing.map(n => NAMES[n.id]).join(', ')}. Which of these do you have ready?`, 'पेज पर ज़रूरी कागज़ों की सूची है। इनमें से आपके पास क्या-क्या तैयार है?');
  return null;
}
export const PAPER_CHOICES = { place: [['My own', 'khud ki hai'], ['Rented', 'rented'], ['Family owns it', 'family ki hai']], agreement: [['Registered', 'registered'], ['Not registered', 'not registered'], ['No agreement', 'no agreement']],
  constitution: [['Only me', 'only me'], ['Partnership', 'partnership'], ['Society or trust', 'trust']], address: [['Later', 'later']], confirmAddress: [['Yes, that is it', 'yes'], ['No, a different one', 'no']], have: [['I have all of them', 'all'], ['None yet', 'no']] };

// What an officer would raise, said aloud in one or two sentences.
export function sayFindings(findings) {
  if (!findings.length) return { text: 'I checked your papers. Nothing in them matches the official grounds for a query. The officer still makes the decision.', hi: 'मैंने कागज़ देखे। अफ़सर के पूछने लायक कोई बात नहीं मिली। फ़ैसला अफ़सर का ही होगा।' };
  const n = findings.length, first = findings.find(f => f.code.includes('MISMATCH')) || findings[0];
  return { text: `I checked your papers. An officer may question ${n} point${n > 1 ? 's' : ''}. ${n > 1 ? 'First: ' : ''}${first.query} ${first.fix}`, hi: `मैंने कागज़ देखे। अफ़सर ${n} बात पर सवाल कर सकते हैं। पेज पर हर बात और उसका हल लिखा है।` };
}
