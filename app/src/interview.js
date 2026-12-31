// Runs the conversation: what to ask, what to confirm, and what changed.
import { formatINR } from './numbers.js';
import { QUESTIONS, FACTS, PATHS, decide, matters, extract, yesNo, refusal, topicOf, explain, CHANGED, PATHS_HI, gstFree, limitsFor } from './journey.js';

export function newCase() {
  return { facts: {}, amount: null, asking: null, confirming: null, result: null, lastResult: null, asked: 0, confirmed: 0, log: [] };
}
const note = (c, type, detail) => c.log.push({ at: new Date().toISOString(), type, detail });
const YES_NO = new Set(['interstate', 'online', 'specialGoods', 'composition', 'stallAway', 'ownBill', 'goodsFar', 'makes', 'fewServices']);

export function showFact(key, value) {
  if (key === 'turnover') return formatINR(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return { goods: 'Goods', services: 'Services', casual: 'Temporary stall or exhibition', agent: 'Sells for another business', reverse_charge: 'Pays under reverse charge', handicraft: 'Handicrafts to other states', both: 'Goods and services', food: 'Food service', yes: 'Yes', no: 'No', unsure: 'Not sure' }[value] || value;
}

export function setFact(c, key, value, from = 'speech') {
  if (value === undefined || c.facts[key] === value) return false;
  note(c, 'fact', `${QUESTIONS[key].label}: ${c.facts[key] === undefined ? '' : showFact(key, c.facts[key]) + ' changed to '}${showFact(key, value)} (from ${from})`);
  c.facts[key] = value;
  return true;
}

// Mishearings that would still change the result, given everything known so far.
export function riskyAlternates(c) {
  if (!c.amount || c.amount.trusted) return [];
  return c.amount.alternates.filter(a => matters('turnover', c.facts, [c.facts.turnover, a.value]));
}

function ask(c, key) {
  c.asking = key; c.asked++;
  note(c, 'asked', QUESTIONS[key].label);
  return { kind: 'ask', text: QUESTIONS[key].en, hi: QUESTIONS[key].hi };
}

export function next(c) {
  c.asking = null; c.confirming = null; c.conflict = null; c.result = null;
  // "Not sure" about GST-free goods: settle it from the rate list now, if it could change the result.
  if (c.facts.exempt === 'unsure' && !c.facts.product) {
    const { exempt, ...rest } = c.facts;
    if (matters('exempt', rest, ['yes', 'no'])) return ask(c, 'product');
  }
  for (const key of FACTS) {
    if (c.facts[key] !== undefined || !matters(key, c.facts)) continue;
    return ask(c, key);
  }
  const { needs } = decide(c.facts);
  if (needs) return ask(c, needs);
  const risky = riskyAlternates(c)[0];
  if (risky) {
    c.confirming = risky; c.confirmed++;
    const heard = formatINR(c.facts.turnover), other = formatINR(risky.value);
    const monthly = c.amount.monthly ? ` (${formatINR(c.amount.monthly)} a month)` : '';
    note(c, 'confirm', `${heard} or ${other}: ${risky.why}`);
    return { kind: 'confirm', text: `I heard ${heard} a year${monthly}. Is that right? I'm checking because ${other} would change your result.`,
      hi: `मैंने साल का ${heard} सुना। क्या यह सही है? ${other} होने पर नतीजा बदल जाएगा।` };
  }
  c.result = decide(c.facts);
  const before = c.lastResult;
  if (before && before.path !== c.result.path) note(c, 'path-changed', `${PATHS[before.path]} → ${PATHS[c.result.path]}`);
  else if (!before) note(c, 'path', PATHS[c.result.path]);
  c.changedFrom = before && before.path !== c.result.path ? before.path : null;
  c.lastResult = c.result;
  return { kind: 'done', text: `${c.changedFrom ? 'Your path has changed. ' : ''}${PATHS[c.result.path]}. ${c.result.reasons.map(r => r.text).join(' ')}${c.result.meanwhile ? ` Meanwhile: ${c.result.meanwhile}` : ''}`, hi: PATHS_HI[c.result.path] };
}

// `ai` holds facts from the optional AI helper: { facts, amountText }.
export function hear(c, text, ai = null, papersInput = null) {
  note(c, 'heard', text);
  const no = refusal(text);
  if (no) { note(c, 'refused', no); return { kind: 'refuse', text: no }; }

  if (ai?.intent === 'off_topic') {
    note(c, 'refused', 'Not about GST registration');
    return { kind: 'refuse', text: 'I only help with GST registration. Tell me about your business and I will find your path.' };
  }
  if (c.conflict) {
    const said = yesNo(text), { key, value, amount } = c.conflict;
    if (said === 'yes' || said === 'no') {
      if (said === 'yes') { setFact(c, key, value); if (amount) c.amount = amount; }
      note(c, 'conflict-settled', `${QUESTIONS[key].label}: ${showFact(key, c.facts[key])}`);
      return next(c);
    }
    c.conflict = null;
  }

  const { facts, amount: local } = extract(text, c.facts, c.asking);
  // Naming a customer's state must not move the shop.
  if (ai?.facts?.state && c.facts.state && c.asking !== 'state') delete ai.facts.state;

  const topic = topicOf(text) || (ai?.intent === 'question' ? ai.topic || 'other' : null);
  if (topic) {
    if (topic === 'composition') { delete facts.composition; if (ai?.facts) delete ai.facts.composition; }
    if (!Object.keys({ ...facts, ...ai?.facts }).length && !local) {
      const e = explain(topic, c.result, papersInput);
      note(c, 'explained', topic);
      const again = c.confirming ? ` Now, is ${formatINR(c.facts.turnover)} a year right?` : c.asking ? ` Now, ${QUESTIONS[c.asking].en[0].toLowerCase()}${QUESTIONS[c.asking].en.slice(1)}` : '';
      // `lookup` asks the server for an answer from the official documents. This text is the fallback.
      const lookup = topic !== 'papers' && !(topic === 'why' && c.result);
      return { kind: 'explain', text: e.text + again, source: e.source, lookup, again, search: ai?.search || '' };
    }
  }
  const amount = local || (ai?.amountText ? extract(ai.amountText).amount : null);
  let learned = false;
  for (const [k, v] of Object.entries(ai?.facts || {})) {
    if (facts[k] === undefined || facts[k] === v) continue;
    if (k === c.asking && v !== 'food') { delete facts[k]; continue; } // a direct answer: trust the fuller reading
    note(c, 'disagreement', `${QUESTIONS[k].label}: two readings of the same words, so I will ask`);
    delete facts[k]; delete ai.facts[k]; delete c.facts[k]; learned = true;
  }
  // A different answer with no sign of a change is a contradiction. Raise it.
  if (!CHANGED.test(text) && !c.confirming) {
    const clash = Object.entries({ ...(ai?.facts || {}), ...facts, ...(amount ? { turnover: amount.value } : {}) })
      .find(([k, v]) => QUESTIONS[k] && k !== c.asking && c.facts[k] !== undefined && v !== null && c.facts[k] !== v);
    if (clash) {
      const [key, value] = clash; c.conflict = { key, value, amount: key === 'turnover' ? amount : null };
      const was = showFact(key, c.facts[key]), now = showFact(key, value);
      note(c, 'conflict', `${QUESTIONS[key].label}: first ${was}, then ${now}`);
      return { kind: 'confirm', text: `Earlier you told me "${QUESTIONS[key].label}: ${was}". Now I hear "${now}". Should I change it to ${now}?` };
    }
  }
  for (const [k, v] of Object.entries({ ...(ai?.facts || {}), ...facts })) if (QUESTIONS[k] && v !== null) { setFact(c, k, v, k in facts ? 'speech' : 'AI reading of speech'); learned = true; }

  // A shop that names clothes sells something taxed, so there is no need to ask whether everything is GST-free.
  const goods = gstFree(text);
  if (c.asking === 'product') {
    if (goods) setFact(c, 'exempt', goods.value, `the GST rate list: ${goods.names.join(', ')}`);
    else setFact(c, 'product', text.trim());
    learned = true;
  } else if (goods?.value === 'no' && [undefined, 'unsure'].includes(c.facts.exempt) && c.facts.sells !== 'services') setFact(c, 'exempt', 'no', `the GST rate list: ${goods.names.join(', ')}`);

  const answer = yesNo(text);
  if (c.confirming) {
    if (amount) {
      // Saying the same number twice settles it.
      amount.trusted = amount.value === c.facts.turnover;
      c.amount = amount; setFact(c, 'turnover', amount.value); learned = true;
    } else if (answer === 'yes') { c.amount.trusted = true; note(c, 'confirmed', formatINR(c.facts.turnover)); learned = true; }
    else if (answer === 'no') { delete c.facts.turnover; c.amount = null; note(c, 'corrected', 'Yearly sales will be asked again'); learned = true; }
  } else {
    if (amount) { c.amount = amount; setFact(c, 'turnover', amount.value); learned = true; }
    if (c.asking && facts[c.asking] === undefined && answer) {
      if (c.asking === 'exempt') { setFact(c, 'exempt', answer); learned = true; }
      else if (YES_NO.has(c.asking) && answer !== 'unsure') { setFact(c, c.asking, answer === 'yes'); learned = true; }
    }
  }

  if (!learned) {
    note(c, 'not-understood', text);
    if (c.confirming) return { kind: 'confirm', text: `I didn't catch that. Is ${formatINR(c.facts.turnover)} a year right? Say yes or no.`, unclear: true };
    if (c.asking) return { kind: 'ask', text: `I didn't catch that. ${QUESTIONS[c.asking].en}`, hi: QUESTIONS[c.asking].hi, unclear: true };
    if (c.result) return { kind: 'done', text: 'Nothing changed. Tell me if something about your business is different.', unclear: true };
  }
  return next(c);
}

// Current procedure, where the saved Rules are easy to misread.
const SETTLED = [
  'Time for approval: 7 working days if papers are complete. 30 days if a visit is needed, which happens without Aadhaar authentication or for a risky application. Any longer period in the Rules is out of date.',
  'Proof of the place (CBIC Circular 257/03/2026-GST): if the owner owns it, one document in their name, such as the latest electricity bill, is enough. If it is rented with a registered agreement, that agreement alone is enough. If the agreement is not registered, the agreement and one paper in the landlord\'s name. With no agreement, an undertaking (Annexure V) and a bill in the owner\'s own name. If family owns it, a consent letter on plain paper (Annexure VI) and one paper in that person\'s name. Questions about a rent agreement: a bill in the owner\'s own name for their own home or shop means no rent agreement is needed. Start with that, then give the rented case.',
  'One registration in a state covers all shops in that state. Separate registrations for each shop are optional (section 25(2)).',
  'The owner applies on the GST portal. Bahi Khata files nothing.',
];
// What the fixed rules already settled, given to the AI so its answers fit this owner and never contradict the rules.
export function knownFor(c) {
  const f = c.facts, lines = Object.entries(f).map(([k, v]) => `${QUESTIONS[k].label}: ${showFact(k, v)}`);
  lines.push(c.result ? `Decided by the rules: ${PATHS[c.result.path]}. ${c.result.reasons.map(r => r.text).join(' ')}` : 'Whether they must register: not decided yet');
  for (const l of limitsFor(f)) lines.push(`${l.label} for them: ${formatINR(l.at)}`);
  if (c.result && f.state && f.sells) {
    const d = decide({ ...f, composition: true });
    if (d.compositionRefused) lines.push(`Composition scheme: not open to them. ${d.reasons.at(-1).text}`);
    if (d.path === 'COMPOSITION') lines.push('Composition scheme: open to them if they choose it.');
  }
  return [...lines, ...SETTLED].join('\n');
}
