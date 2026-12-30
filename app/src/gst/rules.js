// The only file that decides the GST path. No AI here.
// Another registration would get its own folder like this one, and journey.js would point to it.

import { formatINR } from '../numbers.js';
import { LIMITS } from './limits.js';

const L = Object.fromEntries(Object.entries(LIMITS).map(([k, v]) => [k, v.amount]));
const GENERAL = formatINR(L.general), GOODS = formatINR(L.goods), COMP_GOODS = formatINR(L.compositionGoods), COMP_SERVICES = formatINR(L.compositionServices);

export const SOURCES = {
  s10: { name: 'CGST Act 2017, section 10', about: 'Composition scheme', file: 'cgst-act.pdf',
    quote: 'he is not engaged in making any inter-State outward supplies of goods' },
  s22: { name: 'CGST Act 2017, section 22', about: 'Who must register', file: 'cgst-act.pdf',
    quote: 'turnover in a financial year exceeds twenty lakh rupees' },
  s23: { name: 'CGST Act 2017, section 23', about: 'Who need not register', file: 'cgst-act.pdf',
    quote: 'any person engaged exclusively in the business of supplying goods or services or both that are not liable to tax or wholly exempt from tax' },
  s24: { name: 'CGST Act 2017, section 24', about: 'Compulsory registration', file: 'cgst-act.pdf',
    quote: 'persons making any inter-State taxable supply' },
  s25: { name: 'CGST Act 2017, section 25', about: 'When to apply', file: 'cgst-act.pdf',
    quote: 'within thirty days from the date on which he becomes liable to registration' },
  n10: { name: 'Notification 10/2019-Central Tax', about: '₹40 lakh limit for goods only', file: 'notif-10-2019.pdf',
    quote: 'engaged in exclusive supply of goods and whose aggregate turnover in the financial year does not exceed forty lakh rupees' },
  n14: { name: 'Notification 14/2019-Central Tax', about: 'Composition limit of ₹1.5 crore', file: 'notif-14-2019.pdf',
    quote: 'preceding financial year did not exceed one crore and fifty lakh rupees' },
  n34: { name: 'Notification 34/2023-Central Tax', about: 'Small sellers on online marketplaces', file: 'notif-34-2023.pdf',
    quote: 'such persons have been granted an enrolment number on the common portal' },
  i10: { name: 'Notification 10/2017-Integrated Tax', about: 'Services to other states', file: 'notif-10-2017-igst.pdf',
    quote: 'not exceeding an amount of twenty lakh rupees in a financial year' },
  r14a: { name: 'GSTN advisory on Rule 14A, 1 Nov 2025', about: 'Faster registration', file: 'gstn-rule14a.pdf',
    quote: 'will not exceed Rs.2.5 lakh per month' },
  ins: { name: 'CBIC Instruction 03/2025-GST', about: 'What officers may ask for', file: 'ins-03-2025.pdf',
    quote: 'should not ask any presumptive query which is not related to the documents or information submitted by the applicant' },
};

export const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Puducherry',
  'Sikkim', 'Tripura', 'Jammu and Kashmir'];
// States checked for this version. Every other state is passed to a person.
const COVERED = new Set(['Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Jharkhand', 'Karnataka',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal']);

export const PATHS = {
  NOT_REQUIRED: 'GST registration does not look compulsory',
  ENROL: 'No GST registration, but an enrolment number is needed before selling online',
  REGULAR: 'Regular GST registration',
  COMPOSITION: 'GST registration under the composition scheme',
  ESCALATE: 'A CA or GST officer needs to settle one point first',
};

const why = (text, source) => ({ text, source });

export function decide(f) {
  const escalate = (question, source) => ({ path: 'ESCALATE', question, reasons: [why(question, source)] });

  if (!COVERED.has(f.state)) return escalate(`The limits for ${f.state} have not been checked in this version.`, 'n10');
  if (f.special && f.special !== 'none') return escalate({
    casual: 'The business sells at a temporary stall or exhibition, perhaps in another state. Casual sellers have their own registration, with different timing.',
    agent: 'The owner sells on behalf of another business. Agents may have to register at any turnover.',
    reverse_charge: 'The owner pays GST under reverse charge. That can make registration compulsory at any turnover.',
    handicraft: 'Handicrafts sent to other states may have a separate exemption, which this version does not cover.',
  }[f.special], 's24');
  if (f.exempt === 'unsure') return escalate('It is not clear whether everything sold is exempt from GST. This decides whether registration applies at all.', 's23');
  if (f.exempt === 'yes') return { path: 'NOT_REQUIRED', reasons: [why('Everything sold is exempt from GST, so registration is not required.', 's23')] };

  const goodsOnly = f.sells === 'goods';
  const over20 = f.turnover > L.general;
  let reason;

  if (f.interstate && goodsOnly) reason = why('Taxable goods are sent to customers in other states. That makes registration compulsory at any turnover.', 's24');
  else if (goodsOnly && f.specialGoods && over20) reason = why(`Ice cream, pan masala and tobacco do not get the ${GOODS} limit, and turnover is above ${GENERAL}.`, 'n10');
  else if (goodsOnly && f.turnover > L.goods) reason = why(`Turnover is above ${GOODS}, the limit for businesses selling only goods.`, 'n10');
  else if (!goodsOnly && over20) reason = why(`Turnover is above ${GENERAL}, the limit when services are supplied.`, 's22');

  if (!reason) {
    if (f.online && !goodsOnly) return escalate('Services sold through an online platform have separate rules that this version does not cover.', 's24');
    if (f.online && over20) return escalate(`Goods are sold on an online marketplace and turnover is between ${GENERAL} and ${GOODS}. Notification 34/2023 points to the section 22(1) limit, and it is not clear that the ${GOODS} limit applies here.`, 'n34');
    if (f.online) return { path: 'ENROL', reasons: [why(`Turnover is within ${GENERAL} and goods are sold online within one state. An enrolment number from the GST portal is needed first.`, 'n34')] };
    if (f.interstate && f.sells === 'both') return escalate('The business sells goods and services, and some go to other states. Goods sent out of state make registration compulsory, services may not.', 's24');
    if (f.interstate) return { path: 'NOT_REQUIRED', reasons: [why(`Only services go to other states and turnover is within ${GENERAL}.`, 'i10')] };
    return { path: 'NOT_REQUIRED', reasons: [goodsOnly && !f.specialGoods
      ? why(`Only goods are sold, within one state, and turnover is within ${GOODS}.`, 'n10')
      : why(`Turnover is within ${GENERAL} and sales stay within one state.`, 's22')] };
  }

  if (!f.composition) return { path: 'REGULAR', reasons: [reason] };
  const refuse = (text, source) => ({ path: 'REGULAR', compositionRefused: true, reasons: [reason, why(text, source)] });
  if (f.sells === 'food') return escalate('Restaurants and caterers have their own composition terms, which this version does not cover.', 's10');
  if (f.interstate) return refuse('The composition scheme is not open to a business that sells to other states.', 's10');
  if (f.turnover > L.compositionGoods) return refuse(`Turnover is above ${COMP_GOODS}, the upper limit of the composition scheme.`, 'n14');
  if (f.sells === 'services' && f.turnover > L.compositionServices) return refuse(`Turnover is above ${COMP_SERVICES}, the composition limit for services.`, 's10');
  if (f.online && !goodsOnly) return refuse('The composition scheme is not open to services sold through an online marketplace.', 's10');
  if (f.online) return escalate('Composition for goods sold on an online marketplace changed in October 2023. The saved copy of the Act is older, so a person must check it.', 's10');
  if (f.specialGoods) return escalate('Makers of ice cream, pan masala and tobacco cannot use the composition scheme, but traders may. Someone must check which applies.', 'n14');
  if (f.sells === 'both' && f.turnover > L.compositionServices) return escalate(`Above ${COMP_SERVICES}, composition depends on how much of the turnover comes from services.`, 's10');
  return { path: 'COMPOSITION', reasons: [reason, why(`Turnover is within the composition limit of ${goodsOnly ? COMP_GOODS : COMP_SERVICES} and sales stay within one state.`, goodsOnly ? 'n14' : 's10')] };
}

// One value from each side of every limit is enough to see all possible results.
const POSSIBLE = {
  sells: ['goods', 'services', 'both'],
  state: ['Maharashtra', 'Telangana'],
  turnover: Object.values({ ...L, fastTrackMonthlyTax: L.general / 2 }).flatMap(n => [n, n + 1]),
  interstate: [false, true],
  online: [false, true],
  exempt: ['no', 'yes', 'unsure'],
  specialGoods: [false, true],
  composition: [false, true],
};
export const FACTS = Object.keys(POSSIBLE);
const resultKey = (f) => { const d = decide(f); return d.path + (d.compositionRefused ? '-refused' : '') + (d.question || ''); };

function* complete(facts, skip) {
  const open = FACTS.filter(k => k !== skip && facts[k] === undefined);
  function* fill(i, f) {
    if (i === open.length) { yield f; return; }
    for (const v of POSSIBLE[open[i]]) yield* fill(i + 1, { ...f, [open[i]]: v });
  }
  yield* fill(0, facts);
}

// Could any answer to this question change the result?
export function matters(fact, facts, values = POSSIBLE[fact]) {
  for (const f of complete(facts, fact)) {
    const first = resultKey({ ...f, [fact]: values[0] });
    if (values.some(v => resultKey({ ...f, [fact]: v }) !== first)) return true;
  }
  return false;
}

// Turnover limits worth drawing for this business. If goods go to other states, turnover does not decide registration.
export function limitsFor(f) {
  if (!f.sells || (f.interstate && f.sells !== 'services')) return [];
  const goods = f.sells === 'goods';
  const limits = [{ at: goods && !f.specialGoods && !f.online ? L.goods : L.general, label: 'Registration limit' }];
  if (f.sells !== 'food') limits.push({ at: goods ? L.compositionGoods : L.compositionServices, label: 'Composition limit' });
  return limits;
}
