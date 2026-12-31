// The only file that decides the GST path. No AI here.
// Another registration would get its own folder like this one, and journey.js would point to it.

import { formatINR } from '../numbers.js';
import { LIMITS } from './limits.js';

const L = Object.fromEntries(Object.entries(LIMITS).map(([k, v]) => [k, v.amount]));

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
  s22ten: { name: 'CGST Act 2017, section 22', about: 'Limit in special category states', file: 'cgst-act.pdf',
    quote: 'aggregate turnover in a financial year exceeds ten lakh rupees' },
  s24casual: { name: 'CGST Act 2017, section 24', about: 'Temporary sellers', file: 'cgst-act.pdf', quote: 'casual taxable persons making taxable supply' },
  s25choice: { name: 'CGST Act 2017, section 25', about: 'Registering by choice', file: 'cgst-act.pdf', quote: 'may get himself registered voluntarily' },
  s24reverse: { name: 'CGST Act 2017, section 24', about: 'Reverse charge', file: 'cgst-act.pdf', quote: 'persons who are required to pay tax under reverse charge' },
  s25casual: { name: 'CGST Act 2017, section 25', about: 'When a temporary seller applies', file: 'cgst-act.pdf',
    quote: 'shall apply for registration at least five days prior to the commencement of business' },
  s25own: { name: 'CGST Act 2017, section 25', about: 'Registering by choice', file: 'cgst-act.pdf', quote: 'may get himself registered voluntarily' },
  s27: { name: 'CGST Act 2017, section 27', about: 'Temporary registration', file: 'cgst-act.pdf',
    quote: 'make an advance deposit of tax in an amount equivalent to the estimated tax liability' },
  s10food: { name: 'CGST Act 2017, section 10', about: 'Composition for restaurants', file: 'cgst-act.pdf',
    quote: 'persons engaged in making supplies referred to in clause (b) of paragraph 6 of Schedule II' },
  s10mixed: { name: 'CGST Act 2017, section 10', about: 'Composition with a few services', file: 'cgst-act.pdf', quote: 'of value not exceeding ten per cent. of turnover in a State' },
  n10states: { name: 'Notification 10/2019-Central Tax', about: 'States without the ₹40 lakh limit', file: 'notif-10-2019.pdf',
    quote: 'persons engaged in making intra-State supplies in the States of Arunachal Pradesh' },
  n14hills: { name: 'Notification 14/2019-Central Tax', about: 'Composition limit of ₹75 lakh in eight states', file: 'notif-14-2019.pdf',
    quote: 'five lakh rupees in the case of an eligible registered person' },
  n14makers: { name: 'Notification 14/2019-Central Tax', about: 'Makers who cannot use composition', file: 'notif-14-2019.pdf', quote: 'if such person is a manufacturer of the goods' },
  n65: { name: 'Notification 65/2017-Central Tax', about: 'Services sold through online platforms', file: 'notif-65-2017.pdf',
    quote: 'the persons making supplies of services, other than supplies specified under sub- section (5) of section 9' },
  n36: { name: 'Notification 36/2023-Central Tax', about: 'Composition sellers on online marketplaces', file: 'notif-36-2023.pdf',
    quote: 'in respect of supply of goods made through it by the persons paying tax under section 10' },
  c57: { name: 'CBIC Circular 57/31/2018-GST', about: 'When an agent must register', file: 'circular-57-2018.pdf',
    quote: 'whether the invoice for the further supply of goods on behalf of the principal is being issued by the agent or not' },
  rates: { name: 'GST rate chart of goods, West Bengal Commercial Taxes, up to 31 March 2026', about: 'Which goods are taxed', file: 'gst-rates-2026.pdf',
    quote: 'CONSOLIDATED GST RATE CHART OF GOODS' },
  ins: { name: 'CBIC Circular 257/03/2026-GST', about: 'What to attach and what officers may ask', file: 'circular-257-2026.pdf',
    quote: 'the proper officer may seek a clarification or information or documents through a notice in FORM GST REG-03, within seven working days' },
  meter: { name: 'CBIC Circular 257/03/2026-GST', about: 'Electricity details in some states', file: 'circular-257-2026.pdf',
    quote: 'Name of Electricity Board or Unit and Consumer Account Number/ Electricity Consumer Number is mandatory' },
};

export const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Puducherry',
  'Sikkim', 'Tripura', 'Jammu and Kashmir'];
// Section 22 with its Explanation, Notification 10/2019 and Notification 14/2019 name these states.
const TEN_LAKH = new Set(['Manipur', 'Mizoram', 'Nagaland', 'Tripura']);
const NO_FORTY = new Set(['Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Puducherry', 'Sikkim', 'Telangana', 'Tripura', 'Uttarakhand']);
const HILLS = new Set(['Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura', 'Uttarakhand']);
function limitsIn(state) {
  const small = TEN_LAKH.has(state), forty = !NO_FORTY.has(state), hills = HILLS.has(state);
  const general = small ? L.generalSmallStates : L.general;
  return { general, generalSource: small ? 's22ten' : 's22', forty, goods: forty ? L.goods : general,
    compGoods: hills ? L.compositionGoodsHills : L.compositionGoods, compSource: hills ? 'n14hills' : 'n14' };
}

export const PATHS = {
  NOT_REQUIRED: 'GST registration does not look compulsory',
  ENROL: 'No GST registration, but an enrolment number is needed before selling online',
  REGULAR: 'Regular GST registration',
  COMPOSITION: 'GST registration under the composition scheme',
  CASUAL: 'Temporary GST registration, as a casual taxable person',
  ESCALATE: 'One point needs an official answer first',
};

const why = (text, source) => ({ text, source });

// Returns a path, or { needs } when one more simple question would settle the case.
export function decide(f) {
  const lim = limitsIn(f.state), GENERAL = formatINR(lim.general), GOODS = formatINR(lim.goods), COMP_GOODS = formatINR(lim.compGoods), COMP_SERVICES = formatINR(L.compositionServices);
  // Every case sent to a person says what is unclear and what is safe to do meanwhile.
  const escalate = (question, source, meanwhile) => ({ path: 'ESCALATE', question, meanwhile, reasons: [why(question, source)] });
  const free = (text, source) => ({ path: 'NOT_REQUIRED', reasons: [why(text, source)] });

  if (f.exempt === 'yes') return f.special === 'reverse_charge'
    ? escalate('Everything sold is exempt, but the owner also pays GST under reverse charge. One rule removes registration and the other requires it.', 's24reverse', 'Ask the person who bills you why reverse charge applies, and keep that bill ready.')
    : free('Everything sold is exempt from GST, so registration is not required.', 's23');
  if (f.exempt === 'unsure') {
    const taxable = decide({ ...f, exempt: 'no' });
    if (taxable.needs || taxable.path === 'NOT_REQUIRED') return taxable; // the same result either way
    if (!f.product) return { needs: 'product' };
    return escalate(`I could not match what you sell to the official GST rate list. If any of it is taxed, the result is: ${PATHS[taxable.path]}. If all of it is exempt, you need not register.`, 'rates',
      'Find your goods in the rate list linked here. If even one item has a rate above zero, treat your goods as taxable.');
  }

  let sells = f.sells;
  if (f.special === 'casual') {
    if (f.stallAway === undefined) return { needs: 'stallAway' };
    if (f.stallAway) return { path: 'CASUAL', reasons: [
      why('The stall is in a state where you have no fixed place of business. A temporary seller of taxable goods must register there at any turnover.', 's24casual'),
      why('Apply at least 5 days before you start. The registration lasts up to 90 days, and you deposit the estimated tax in advance.', 's27')] };
  }
  if (f.special === 'agent') {
    if (f.ownBill === undefined) return { needs: 'ownBill' };
    if (!f.ownBill) sells = 'services'; // only the commission is this owner's supply
  }

  const goodsOnly = sells === 'goods', over = f.turnover > lim.general;
  let reason;
  if (f.special === 'agent' && f.ownBill) reason = why('You bill customers in your own name for goods that belong to another business. Such an agent must register at any turnover.', 'c57');
  else if (f.special === 'reverse_charge') reason = why('You have to pay GST under reverse charge. That makes registration compulsory at any turnover.', 's24reverse');
  else if (f.special === 'handicraft' && f.interstate && !over) return escalate('Handicrafts sent to other states have their own exemption for small makers, listed product by product. That list is not in this version.', 's24',
    `Check whether your product is on the handicraft list in Notification 21/2018-Central Tax (Rate). If it is not, register before sending goods out of state. Registering by choice is always allowed under section 25(3).`);
  else if (f.interstate && goodsOnly) reason = why('Taxable goods are sent to customers in other states. That makes registration compulsory at any turnover.', 's24');
  else if (goodsOnly && over && f.specialGoods && lim.forty) reason = why(`Ice cream, pan masala and tobacco do not get the ${GOODS} limit, and turnover is above ${GENERAL}.`, 'n10');
  else if (goodsOnly && over && !lim.forty) reason = why(`Turnover is above ${GENERAL}. The higher limit for goods does not apply in ${f.state}.`, 'n10states');
  else if (goodsOnly && f.turnover > lim.goods) reason = why(`Turnover is above ${GOODS}, the limit for businesses selling only goods.`, 'n10');
  else if (!goodsOnly && over) reason = why(`Turnover is above ${GENERAL}, the limit when services are supplied.`, lim.generalSource);

  if (!reason && f.interstate && sells === 'both') {
    if (f.goodsFar === undefined) return { needs: 'goodsFar' };
    if (f.goodsFar) reason = why('Some of your goods go to customers in other states. That makes registration compulsory at any turnover.', 's24');
  }

  if (!reason) {
    const small = `Turnover is within ${GENERAL}`;
    if (f.online && sells === 'food') return free(`${small}. Restaurant food sold through a delivery app is outside the rule that makes online sellers register.`, 'n65');
    if (f.online && sells === 'services') return free(`${small}, and services sold through an online platform are exempt from registration up to that limit.`, 'n65');
    if (f.online && over) return escalate(`You sell goods on an online marketplace and turnover is between ${GENERAL} and ${GOODS}. Notification 34/2023 points to the section 22(1) limit of ${GENERAL}, and it does not say whether the ${GOODS} limit for goods also applies.`, 'n34',
      'The safe choice is to register. Section 25(3) lets anyone register by choice, and it removes the doubt while you wait for an answer.');
    if (f.online) return { path: 'ENROL', reasons: [why(`${small} and goods are sold online within one state. An enrolment number from the GST portal is needed first.`, 'n34')] };
    if (f.interstate) return free(`Only services go to other states and turnover is within ${GENERAL}.`, 'i10');
    return goodsOnly && !f.specialGoods && lim.forty ? free(`Only goods are sold, within one state, and turnover is within ${GOODS}.`, 'n10') : free(`${small} and sales stay within one state.`, lim.generalSource);
  }

  if (!f.composition) return { path: 'REGULAR', reasons: [reason] };
  const refuse = (text, source) => ({ path: 'REGULAR', compositionRefused: true, reasons: [reason, why(text, source)] });
  const allow = (text, source) => ({ path: 'COMPOSITION', reasons: [reason, why(text, source)] });
  if (f.interstate) return refuse('The composition scheme is not open to a business that sells to other states.', 's10');
  if (f.turnover > lim.compGoods) return refuse(`Turnover is above ${COMP_GOODS}, the upper limit of the composition scheme.`, lim.compSource);
  if (f.online && sells === 'food') return escalate('A restaurant wants composition and also sells through a delivery app. The documents saved here do not settle whether both are allowed together.', 's10food', 'Register as a regular taxpayer first. You can opt for composition from the start of a financial year once this is answered.');
  if (f.online && !goodsOnly) return refuse('The composition scheme is not open to services sold through an online marketplace.', 's10');
  if (sells === 'food') return allow(`Restaurants and caterers can use the composition scheme up to ${COMP_GOODS}, with sales in one state.`, 's10food');
  if (sells === 'services' && f.turnover > L.compositionServices) return refuse(`Turnover is above ${COMP_SERVICES}, the composition limit for services.`, 's10');
  if (f.specialGoods) {
    if (f.makes === undefined) return { needs: 'makes' };
    if (f.makes) return refuse('A maker of ice cream, pan masala or tobacco cannot use the composition scheme.', 'n14makers');
  }
  if (sells === 'both' && f.turnover > L.compositionServices) {
    if (f.fewServices === undefined) return { needs: 'fewServices' };
    return f.fewServices ? allow(`Services are under a tenth of your sales, so the goods limit of ${COMP_GOODS} applies.`, 's10mixed')
      : refuse(`Turnover is above ${COMP_SERVICES} and services are more than a tenth of it.`, 's10mixed');
  }
  if (f.online) return allow('Goods can be sold on an online marketplace under composition, within your own state.', 'n36');
  return allow(`Turnover is within the composition limit of ${goodsOnly ? COMP_GOODS : COMP_SERVICES} and sales stay within one state.`, goodsOnly ? lim.compSource : 's10');
}

// One value from each side of every limit is enough to see all possible results.
const POSSIBLE = {
  sells: ['goods', 'services', 'both'],
  state: ['Maharashtra', 'Telangana', 'Manipur', 'Uttarakhand'],
  turnover: Object.values({ ...L, fastTrackMonthlyTax: L.general / 2 }).flatMap(n => [n, n + 1]),
  interstate: [false, true],
  online: [false, true],
  exempt: ['no', 'yes', 'unsure'],
  specialGoods: [false, true],
  composition: [false, true],
};
export const FACTS = Object.keys(POSSIBLE);
const resultKey = (f) => { const d = decide(f); return d.needs ? `needs ${d.needs}` : d.path + (d.compositionRefused ? '-refused' : '') + (d.question || ''); };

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
  const goods = f.sells === 'goods', lim = limitsIn(f.state);
  const limits = [{ at: goods && !f.specialGoods && !f.online ? lim.goods : lim.general, label: 'Registration limit' }];
  limits.push({ at: goods || f.sells === 'food' ? lim.compGoods : L.compositionServices, label: 'Composition limit' });
  return limits;
}
