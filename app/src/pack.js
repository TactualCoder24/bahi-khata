// Builds the regulatory-readiness decision pack from the case. Nothing here is sent anywhere.
import { PATHS, SOURCES, QUESTIONS, PREMISES, CONSTITUTIONS, LIMITS, checkPapers, letterFor, meterNumberNeeded } from './journey.js';
import { formatINR } from './numbers.js';
import { showFact } from './interview.js';

export function buildPack(c, papersInput) {
  if (!c.result) return null;
  const { path, reasons, question, compositionRefused, meanwhile } = c.result;
  const registering = ['REGULAR', 'COMPOSITION', 'CASUAL'].includes(path);
  const groups = { applicable: [], conditional: [], inapplicable: [], unresolved: [] };
  const put = (g, text, source) => groups[g].push({ text, source });

  if (path === 'ESCALATE') { put('unresolved', question, reasons[0].source); put('conditional', meanwhile, /25\(3\)/.test(meanwhile) ? 's25choice' : reasons[0].source); }
  if (path === 'ENROL') {
    put('applicable', 'Get an enrolment number from the GST portal before the first online sale.', 'n34');
    put('conditional', 'Register for GST if you sell goods to another state, or your turnover crosses the limit.', 'n34');
  }
  if (path === 'NOT_REQUIRED') {
    put('inapplicable', 'Compulsory GST registration, based on what you told us today.', reasons[0].source);
    put('conditional', 'Registration can be compulsory at any turnover if you sell for another business as an agent, pay GST under reverse charge, or sell at a temporary stall in another state.', 's24');
    put('conditional', 'Check again if you sell to another state, sell online, or your yearly sales go up.', 's24');
  }
  let check = null;
  if (registering) {
    if (path === 'CASUAL') {
      put('applicable', 'Apply in FORM GST REG-01 at least 5 days before the stall opens.', 's25casual');
      put('applicable', 'Deposit the estimated tax in advance, when you apply.', 's27');
      put('conditional', 'Ask for up to 90 more days, if you need the registration for longer than 90 days.', 's27');
      put('inapplicable', 'Composition scheme. It is not open to temporary sellers.', 's10');
    } else put('applicable', 'Apply in FORM GST REG-01 within 30 days of becoming liable.', 's25');
    put('applicable', 'Reply to any officer query (REG-03) in FORM GST REG-04 within 7 working days.', 'ins');
    if (path !== 'CASUAL') put('conditional', `Faster registration in 3 working days, if GST on sales to registered buyers is ${formatINR(LIMITS.fastTrackMonthlyTax.amount)} a month or less and Aadhaar is verified.`, 'r14a');
    put('conditional', 'A visit to your premises, if Aadhaar is not verified or the application is marked risky.', 'ins');
    if (meterNumberNeeded(c.facts.state)) put('applicable', `The name of your electricity board and the consumer number on the bill. The form asks for both in ${c.facts.state}.`, 'meter');
    if (path === 'COMPOSITION') put('applicable', 'Choose the composition scheme in the application.', 's10');
    else if (compositionRefused) put('inapplicable', `Composition scheme. ${reasons.at(-1).text}`, reasons.at(-1).source);
    if (papersInput?.premises && papersInput.constitution) check = checkPapers({ ...papersInput, state: c.facts.state });
  }
  const findings = check?.findings || [];
  if (findings.some(f => f.code.includes('MISMATCH'))) put('unresolved', 'Your papers and what you told me do not agree. Fix this before applying.', 'ins');

  const steps = path === 'ESCALATE' ? [meanwhile, 'Send the brief below to your GST officer or a CA. It asks one exact question.', 'Come back and tell me what they said, or if anything changes.'] : !registering ? [] : [
    !check ? 'Tell me your business type and premises, so I can list the papers you need.' : findings.length ? `Fix the ${findings.length} point${findings.length > 1 ? 's' : ''} found in your papers.` : 'Keep your papers ready.',
    'Fill in FORM GST REG-01 on the GST portal yourself, or with a CA. Bahi Khata does not file it.',
    'Verify Aadhaar. Without it, an officer has to visit your premises.',
    'Wait for the officer. The target is 7 working days, or 30 days if a visit is needed.',
    'If you get a REG-03 query, reply in REG-04 within 7 working days.'];
  const facts = Object.entries(c.facts).map(([k, v]) => ({ label: QUESTIONS[k].label, value: showFact(k, v) }));
  const draft = registering && check ? {
    ready: findings.length === 0,
    fields: [['Applicant', papersInput.applicant || 'Not given'], ['Constitution', CONSTITUTIONS[papersInput.constitution]], ['State', c.facts.state],
      ['Principal place of business', papersInput.address || 'Not given'], ['Premises', PREMISES[papersInput.premises]],
      ['Composition scheme', path === 'COMPOSITION' ? 'Yes' : 'No'],
      ['Reason to register', reasons[0].text]],
  } : null;
  const letter = registering && check ? letterFor(papersInput) : null;
  const brief = path === 'ESCALATE' ? { question, facts, meanwhile, source: SOURCES[reasons[0].source],
    ask: 'Please confirm which rule applies, and note the provision you relied on.' } : null;
  return { path, registering, headline: PATHS[path], steps, reasons, groups, facts, needed: check?.needed || [], notNeeded: check?.notNeeded || [],
    findings, reply: findings.map(f => ({ query: f.query, answer: f.reply, para: f.para })), draft, letter, brief, log: c.log };
}

export function packToText(p) {
  const L = ['GST REGISTRATION READINESS PACK', 'MOCK DOCUMENT. Not filed with any authority. Not an approval or tax advice.', '', `Path: ${p.headline}`, ''];
  const section = (title, rows) => { if (rows.length) L.push(title, ...rows.map(r => `- ${r}`), ''); };
  section('Why', p.reasons.map(r => `${r.text} [${SOURCES[r.source].name}]`));
  section('Business facts', p.facts.map(f => `${f.label}: ${f.value}`));
  for (const [g, title] of [['applicable', 'Applies'], ['conditional', 'Applies only if'], ['inapplicable', 'Does not apply'], ['unresolved', 'Not settled']])
    section(title, p.groups[g].map(r => `${r.text} [${SOURCES[r.source].name}]`));
  section('What to do next [CBIC Circular 257/03/2026-GST]', p.steps.map((s, i) => `${i + 1}. ${s}`));
  section('Papers needed', p.needed.map(n => `${n.label} (${n.para})`));
  section('What an officer may question', p.findings.map(f => `${f.query} Fix: ${f.fix} (${f.para})`));
  if (p.draft) section(`Mock application, FORM GST REG-01 (${p.draft.ready ? 'papers complete' : 'not ready, fix the points above'})`, p.draft.fields.map(([k, v]) => `${k}: ${v}`));
  if (p.letter) section(`${p.letter.title} (draft in the official format, ${SOURCES.ins.name}, ${p.letter.annex}). ${p.letter.how}`, p.letter.lines);
  section('Mock reply, FORM GST REG-04 (use only after fixing each point)', p.reply.map(r => `Query: ${r.query} Reply: ${r.answer}`));
  if (p.brief) section('Brief for a CA or GST officer', [`Question: ${p.brief.question}`, `Source: ${p.brief.source.name}`, `Safe step meanwhile: ${p.brief.meanwhile}`, p.brief.ask]);
  section('Record of the conversation', p.log.map(e => `${e.at.slice(11, 19)} ${e.type}: ${e.detail}`));
  return L.join('\n');
}
