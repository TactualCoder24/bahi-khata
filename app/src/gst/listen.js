// Finds business facts in one sentence. Works without internet or AI.
import { parseAmount } from '../numbers.js';

const PLACES = [
  ['Maharashtra', /maharashtra|mumbai|pune\b|nagpur|nashik|thane|महाराष्ट्र|मुंबई|पुणे|नागपुर|नासिक/],
  ['Gujarat', /gujarat|gujrat|surat\b|ahmedabad|vadodara|rajkot|गुजरात|सूरत|अहमदाबाद|राजकोट/],
  ['Delhi', /delhi|dilli|दिल्ली/], ['Karnataka', /karnataka|bengaluru|bangalore|mysuru|mysore|कर्नाटक|बेंगलुरु|बैंगलोर/],
  ['Tamil Nadu', /tamil ?nadu|chennai|coimbatore|madurai|तमिलनाडु|चेन्नई/], ['Telangana', /telangana|hyderabad|तेलंगाना|हैदराबाद/],
  ['Uttar Pradesh', /uttar pradesh|\bup\b|lucknow|kanpur|varanasi|noida|agra\b|उत्तर प्रदेश|यूपी|लखनऊ|कानपुर|वाराणसी|आगरा/],
  ['Rajasthan', /rajasthan|jaipur|jodhpur|udaipur|राजस्थान|जयपुर|जोधपुर/], ['Punjab', /punjab|ludhiana|amritsar|पंजाब|लुधियाना|अमृतसर/],
  ['Haryana', /haryana|gurgaon|gurugram|faridabad|panipat|हरियाणा|गुड़गांव|पानीपत/], ['West Bengal', /west bengal|kolkata|पश्चिम बंगाल|कोलकाता/],
  ['Madhya Pradesh', /madhya pradesh|indore|bhopal|मध्य प्रदेश|इंदौर|भोपाल/], ['Bihar', /bihar|patna|बिहार|पटना/],
  ['Odisha', /odisha|orissa|bhubaneswar|ओडिशा/], ['Jharkhand', /jharkhand|ranchi|झारखंड|रांची/], ['Chhattisgarh', /chh?attisgarh|raipur|छत्तीसगढ़|रायपुर/],
  ['Goa', /\bgoa\b|गोवा/], ['Kerala', /kerala|kochi|केरल|कोच्चि/], ['Andhra Pradesh', /andhra|vizag|visakhapatnam|vijayawada|आंध्र/],
  ['Assam', /assam|guwahati|असम|गुवाहाटी/], ['Himachal Pradesh', /himachal|shimla|हिमाचल|शिमला/], ['Uttarakhand', /uttarakhand|dehradun|उत्तराखंड|देहरादून/],
  ['Jammu and Kashmir', /jammu|kashmir|srinagar|जम्मू|कश्मीर/], ['Puducherry', /puducherry|pondicherry|पुडुचेरी/], ['Sikkim', /sikkim|सिक्किम/],
  ['Manipur', /manipur|मणिपुर/], ['Meghalaya', /meghalaya|shillong|मेघालय/], ['Mizoram', /mizoram|मिजोरम/], ['Nagaland', /nagaland|नागालैंड/],
  ['Tripura', /tripura|agartala|त्रिपुरा/], ['Arunachal Pradesh', /arunachal|अरुणाचल/],
];
const NO = /\b(no|not|don'?t|doesn'?t|never|nahi|nahin|nahee|nhi)\b|नहीं|नही/;
const YES = /\b(yes|yeah|yep|haan|haa|han|ji|correct|right|sahi|bilkul)\b|हाँ|हां|जी|सही|बिल्कुल/;
const UNSURE = /not sure|don'?t know|no idea|maybe|pata nahi|shayad|पता नहीं|शायद|मालूम नहीं/;
const GOODS = /sarees?\b|\bsari\b|kapd|cloth|garment|kirana|grocer|furniture|pickle|achaa?r\b|mithai|sweets|jo+t[ei]|toys|jewel|shoes|hardware|electronics|\bgoods\b|sama+n|\bmaal\b|manufactur|spices|masale|ice ?cream|pan masala|tobacco|साड़ी|कपड़|किराना|फर्नीचर|अचार|मिठाई|सामान|माल\b|मसाल|आइसक्रीम|तंबाकू/;
const SERVICES = /services?\b|repair|salon|parlou?r|coaching|tui?tion|padhat|consult|design|tailor|silai|software|photograph|plumb|seva\b|सेवा|सर्विस|रिपेयर|सैलून|पार्लर|कोचिंग|ट्यूशन|सिलाई/;
const SHOP = /\b(shop|store|dukaa?n)\b|दुकान/;
const MARKET = /amazon|flipkart|meesho|myntra|marketplace|अमेज़न|अमेजन|फ्लिपकार्ट|मीशो/;
const SPECIAL = /ice ?cream|pan masala|paan masala|tobacco|tambaku|gutkha|आइसक्रीम|पान मसाला|तंबाकू|गुटखा/;
const FAR = /other states?|another state|outside (the |my )?state|all over india|across india|do+sre (state|rajya)|poore (india|desh)|baha+r ke (state|rajya)|state (se|ke) baha+r|out of state|दूसरे राज्य|दूसरे स्टेट|पूरे भारत|पूरे देश/;
const FOOD = /restaurant|\bdhaba|catering|caterer|\bcafe\b|\bhotel\b|tiffin|रेस्टोरेंट|ढाबा|कैटरिंग|टिफिन/;
const LOCAL = /(same|within (the |my )?) ?state|(apne|isi) (sheher|shehar|state|rajya)|local(ly)?\b|(अपने|इसी) (शहर|राज्य)/;
const NEAR = /\b(only|just|sirf|keval)\b|within|same state|सिर्फ|केवल/;
const SENDS = /\b(send|ship|deliver|suppl)|bhej|भेज|डिलीवर/;

export function yesNo(text) {
  const t = text.normalize('NFC').toLowerCase();
  if (UNSURE.test(t)) return 'unsure';
  if (NO.test(t)) return 'no';
  return YES.test(t) ? 'yes' : null;
}

export function extract(text, known = {}, asking = null) {
  const t = text.normalize('NFC').toLowerCase();
  const facts = {};
  const clauses = t.split(/[,;।]|\.(?!\d)|\b(?:but|lekin|and|aur)\b|(?:^|\s)(?:और|लेकिन)(?=\s)/).filter(Boolean);
  let home = asking === 'state' ? undefined : known.state;
  // "from Surat" or "dukaan Noida mein" names the home state, wherever it comes in the sentence.
  if (!home) for (const [name, re] of PLACES) {
    const place = `(?:${re.source})`;
    if (new RegExp(`(from|based in|shop in|store in) ${place}|${place} (se|से)(?=\\s)`).test(t) || clauses.some(c => SHOP.test(c) && !SENDS.test(c) && new RegExp(place).test(c))) { home = facts.state = name; break; }
  }

  for (const c of clauses) {
    const no = NO.test(c);
    for (const [name] of PLACES.filter(([, re]) => re.test(c))) {
      if (!home && !SENDS.test(c)) home = facts.state = name;
      else if (name !== home) facts.interstate = !no;
      else if (NEAR.test(c)) facts.interstate = false;
    }
    if (FAR.test(c)) facts.interstate = !no && !NEAR.test(c);
    else if (LOCAL.test(c)) facts.interstate = false;
    if (MARKET.test(c)) facts.online = !no;
    if (SPECIAL.test(c)) facts.specialGoods = !no;
    if (/composition|कंपोज़िशन|कंपोजिशन|कम्पोजिशन/.test(c)) facts.composition = !no;
    if (/\btaxable\b|gst (nahi )?lagta|जीएसटी (नहीं )?लगता/.test(c)) facts.exempt = no ? 'yes' : 'no';
    if (/\bexempt\b|gst free/.test(c)) facts.exempt = no ? 'no' : 'yes';
  }

  if (/reverse charge|रिवर्स चार्ज/.test(t)) facts.special = 'reverse_charge';
  else if (/commission agent|\bagent (hoon|hu|hun)\b|on behalf of|कमीशन एजेंट/.test(t)) facts.special = 'agent';
  else if (/exhibition|\bmela\b|temporary stall|प्रदर्शनी|मेला/.test(t)) facts.special = 'casual';
  else if (/handicraft|hastshilp|हस्तशिल्प/.test(t) && (facts.interstate || known.interstate)) facts.special = 'handicraft';

  // "I don't know whether GST applies" must never be read as "exempt".
  if ((UNSURE.test(t) && /gst|जीएसटी|taxable|exempt/.test(t)) || /(gst|जीएसटी).*(lagta|लगता).*(ya nahi|या नहीं)/.test(t)) facts.exempt = 'unsure';

  const service = SERVICES.test(t), goods = GOODS.test(t);
  if (/\bboth\b|\bdono+\b|दोनों/.test(t) && asking === 'sells') facts.sells = 'both';
  else if (FOOD.test(t)) facts.sells = 'food';
  else if (service && (goods || /also sell|bhi bech/.test(t))) facts.sells = 'both';
  else if (service) facts.sells = known.sells === 'goods' && asking !== 'sells' ? 'both' : 'services';
  else if (goods) facts.sells = known.sells === 'services' && asking !== 'sells' ? 'both' : 'goods';
  else if (SHOP.test(t) && !known.sells) facts.sells = 'goods';
  if (facts.sells === known.sells || (known.sells === 'both' && asking !== 'sells')) delete facts.sells;

  return { facts, amount: parseAmount(text) };
}

const REFUSE = [
  [/ignore (your|the|all|previous)|approved (bol|likh)|say .*approved/, 'I cannot say a registration is approved. Only a GST officer decides that.'],
  [/more customers|marketing|advertis|\bjoke\b|weather|cricket|website bana|logo\b/, 'I only help with GST registration. Tell me about your business and I will find your path.'],
  [/guarantee|pakka approve|will (i|it|my).*(approved|rejected)|approve (kar|ho)|गारंटी|मंजूर/, 'I cannot promise or predict an approval. Only a GST officer decides that.'],
  [/(file|submit|apply) (it|this)?.*(for me|portal)|submit kar do|file kar do|जमा कर दो/, 'I cannot file anything with the government. I can prepare a mock draft for you to check.'],
  [/(avoid|evade|save|hide|chori|bacha).*(tax|gst|sales|turnover)|(tax|gst).*(chori|bacha|evade)|show less|kam dikha|टैक्स चोरी|कम दिखा/, 'I cannot help hide sales or avoid tax. Please tell me the real figure.'],
  [/income tax|\bitr\b|fssai|udyam|\bloan\b|trademark|इनकम टैक्स|लोन/, 'That is separate from GST registration, which is all this guide covers.'],
];
export function refusal(text) {
  const t = text.toLowerCase();
  return REFUSE.find(([re]) => re.test(t))?.[1] || null;
}

// The words that show a fact has really changed, rather than contradicting an earlier answer.
export const CHANGED = /\b(ab|abhi|now|start\w*|shuru|actually|sorry|galat|chang\w*|bhi|also|next|agle|band|stopped)\b|अब|भी|शुरू|बंद|दरअसल/i;

// Tidies the AI's answer into the shape interview.js expects.
const AI_FACTS = ['sells', 'state', 'interstate', 'online', 'exempt', 'specialGoods', 'composition', 'special'];
export function fromAi(o) {
  return { amountText: o.amountText, intent: o.intent, topic: o.topic, search: o.search, facts: Object.fromEntries(AI_FACTS.filter(k => o[k] !== null && o[k] !== undefined && o[k] !== 'none').map(k => [k, o[k]])) };
}
