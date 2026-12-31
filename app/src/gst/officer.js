// Checks the papers against CBIC Circular 257/03/2026-GST (26 October 2026), which tells owners what to attach and officers what they may question.
const SHORT = { rd: 'road', st: 'street', nr: 'near', opp: 'opposite', bldg: 'building', flr: 'floor', apt: 'apartment', soc: 'society' };
const words = (s) => s.toLowerCase().replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$& ').split(/[^a-z0-9\u0900-\u097f]+/)
  .map(w => SHORT[w] || w).filter(w => w && !['no', 'number', 'the', 'india'].includes(w));

export function sameAddress(a, b) {
  const x = words(a), y = words(b);
  const numbers = (w) => [...new Set(w.filter(t => /^\d+$/.test(t)))].sort().join();
  if (numbers(x) !== numbers(y)) return false;
  const p = new Set(x.filter(t => !/^\d+$/.test(t))), q = new Set(y.filter(t => !/^\d+$/.test(t)));
  const shared = [...p].filter(t => q.has(t)).length;
  return shared / Math.max(1, Math.min(p.size, q.size)) >= 0.6;
}
// Splits address `a` into words and marks the ones missing from `b`.
export function addressDiff(a, b) {
  const known = new Set(words(b));
  return a.split(/\s+/).filter(Boolean).map(text => ({ text, differs: words(text).some(w => !known.has(w)) }));
}
const sameName = (a, b) => { const x = words(a), y = words(b); const s = x.filter(w => y.includes(w)).length; return s >= Math.min(x.length, y.length, 2); };

export const PREMISES = { owned: 'I own it', rented: 'Rented, with an agreement', noAgreement: 'Rented, no agreement', family: 'Owned by family or someone else', inherited: 'Still in the name of a parent or grandparent who has died', coworking: 'A co-working space' };

export const CONSTITUTIONS = { proprietor: 'Sole proprietor', partnership: 'Partnership', other: 'Society, trust, club or other' };

// Exact words from the Circular, by paragraph. A test checks them against the saved document.
export const PARA_QUOTES = {
  'Para 3.2.2': 'correct details of State/ Union Territory and District of his principal place of business are provided in Part A',
  'Para 3.4.3': 'Such uploaded photograph should not be a copy of any identity document',
  'Para 3.7.2': 'The address furnished in the application form should match the address mentioned in the document',
  'Para 3.8.2.1': 'the applicant should not select “own” as the option under the “Nature of Premises”',
  'Para 3.8.2.2': 'the applicant may submit the copy of latest Property Tax receipt or copy of Municipal Khata',
  'Para 3.8.2.3': 'clear and legible copy of death certificate of deceased ancestor',
  'Para 3.8.3(a)(i)': 'the applicant is required to upload a clear and legible copy of the valid registered Rent/Lease agreement',
  'Para 3.8.3(a)(ii)': 'the applicant will have to upload a clear and legible copy of rent/lease agreement alongwith any one of the documents',
  'Para 3.8.3(a)(iii)': 'Such documents may be accepted in lieu of the proof of premises required from the lessor',
  'Para 3.8.3(b)': 'an undertaking in the requisite format annexed as Annexure V needs to be uploaded by the applicant',
  'Para 3.8.4.1': 'the applicant needs to upload consent letter in the requisite format annexed as Annexure VI issued in plain paper',
  'Para 3.8.5': 'the applicant needs to upload a clear and legible copy of the membership agreement with the co-working space provider',
  'Para 3.10': 'Name of Electricity Board or Unit and Consumer Account Number/ Electricity Consumer Number is mandatory',
  'Para 4': 'the applicant needs to ensure that all his due returns for such suo-moto suspended or cancelled registration',
  'Para 5.4(i)': 'Where any document is incomplete or not legible',
  'Para 5.4(ii)': 'Where the address of place of business does not match with the document uploaded by the applicant',
  'Para 5.4(iii)': 'Where the address of place of business is incomplete or vague',
  'Para 5.4.1': 'residential address of the applicant/Managing Director/Authorized Signatory not being in the same city or the State',
  'Para 6': 'classifying electricity connections as domestic or commercial, scrutinizing bill amounts, or deeming residential premises unfit for business',
  'Para 6, agreements': 'inclusion of both the applicant\'s and lessor\'s names and the exact property address',
  'Para 3.8.3(a)(iii), valid': 'along with a valid rent agreement',
  'Annexure I, question 31': 'it should be ensured that it is not too old & you should upload latest copy of the electricity or water bill',
  'Annexure I, question 23': 'If the rent or lease agreement is registered, a clear and legible copy of the registered agreement corresponding to the declared address is required to be uploaded',
  'Annexure I, question 35': 'Will photos of the applicant or landlord on the premises be required or accepted as PPOB proof?',
  'Annexure I, question 36': 'Neither the Udyam/MSME certificate is required nor it can be treated as a proof',
  'Annexure II': 'Partnership deed or any proof',
  'Annexure IV': 'To be executed on a non-judicial stamp paper of minimum value ₹100',
  'Annexure V': 'Undertaking for GST Registration (No Rent Agreement)',
  'Annexure VI': 'Subject: Consent for use of premises for GST Registration',
};
const SHORT_NAME = { photo: 'The photo', deed: 'The proof of constitution', ownership: 'The ownership paper', agreement: 'The rent agreement', undertaking: 'The undertaking', consent: 'The consent letter', death: 'The death certificate', affidavit: 'The affidavit', membership: 'The co-working agreement' };
// The portal asks for the electricity consumer number in these states (Para 3.10).
const METER_STATES = ['Maharashtra', 'Rajasthan', 'Odisha', 'Andhra Pradesh', 'Assam', 'Madhya Pradesh'];
export const meterNumberNeeded = (state) => METER_STATES.includes(state);

export function neededPapers({ premises, registered, billInMyName, constitution }) {
  const n = [{ id: 'photo', label: `Recent colour photo of ${constitution === 'partnership' ? 'each partner' : 'the owner'}, full face, not cut from an ID card or a group photo`, para: 'Para 3.4.3' }];
  if (constitution === 'partnership') n.push({ id: 'deed', label: 'Partnership deed', para: 'Annexure II' });
  if (constitution === 'other') n.push({ id: 'deed', label: 'Registration certificate or proof of constitution', para: 'Annexure II' });
  const proof = 'latest electricity bill, water bill, property tax receipt or municipal khata';
  if (premises === 'owned') n.push({ id: 'ownership', label: `One paper in your name: ${proof}`, para: 'Para 3.8.2.2' });
  if (premises === 'rented') {
    n.push({ id: 'agreement', label: registered ? 'Registered rent agreement. It is enough on its own' : 'Rent agreement', para: registered ? 'Para 3.8.3(a)(i)' : billInMyName ? 'Para 3.8.3(a)(iii)' : 'Para 3.8.3(a)(ii)' });
    if (!registered) n.push(billInMyName ? { id: 'ownership', label: 'Latest electricity or water bill in your name', para: 'Para 3.8.3(a)(iii)' } : { id: 'ownership', label: `One paper in the landlord's name: ${proof}`, para: 'Para 3.8.3(a)(ii)' });
  }
  if (premises === 'noAgreement') {
    n.push({ id: 'undertaking', label: 'Undertaking that you hold the place without an agreement, in the official format', para: 'Para 3.8.3(b)' });
    n.push({ id: 'ownership', label: 'Latest electricity or water bill in your name', para: 'Para 3.8.3(b)' });
  }
  if (premises === 'family') {
    n.push({ id: 'consent', label: "Owner's consent letter on plain paper, in the official format. Every co-owner must consent", para: 'Para 3.8.4.1' });
    n.push({ id: 'ownership', label: `One paper in the owner's name: ${proof}`, para: 'Para 3.8.4.1' });
  }
  if (premises === 'inherited') {
    n.push({ id: 'death', label: 'Death certificate of the person whose name is on the papers', para: 'Para 3.8.2.3' });
    n.push({ id: 'affidavit', label: 'Affidavit on stamp paper that you are the heir, in the official format', para: 'Para 3.8.2.3' });
    n.push({ id: 'ownership', label: `One paper in their name or yours: ${proof}`, para: 'Para 3.8.2.3' });
  }
  if (premises === 'coworking') {
    n.push({ id: 'membership', label: 'Membership agreement showing your desk or cabin number and the full address', para: 'Para 3.8.5' });
    n.push({ id: 'ownership', label: "The provider's own paper for the building, or its registered rent agreement", para: 'Para 3.8.5' });
  }
  return n;
}

export function notNeeded({ premises, registered }) {
  const list = [{ text: 'A Udyam or MSME certificate', para: 'Annexure I, question 36' },
    { text: 'An explanation of why you live in a different city or state', para: 'Para 5.4.1' },
    { text: 'A commercial electricity connection, or a reason why the bill is small', para: 'Para 6' }];
  if (premises === 'rented' && registered) list.unshift({ text: "A bill or tax receipt from your landlord. Your agreement is registered, so it is enough", para: 'Annexure I, question 23' });
  if (premises === 'rented' || premises === 'noAgreement') list.push({ text: "Your landlord's photo at the property", para: 'Annexure I, question 35' });
  return list;
}

// First digits of PIN codes, by state. Border areas can differ, so this only raises a question.
const PIN = [[/^403/, 'Goa'], [/^605/, 'Puducherry,Tamil Nadu'], [/^11/, 'Delhi'], [/^1[23]/, 'Haryana'], [/^1[4-6]/, 'Punjab'], [/^17/, 'Himachal Pradesh'], [/^1[89]/, 'Jammu and Kashmir'],
  [/^2[0-8]/, 'Uttar Pradesh,Uttarakhand'], [/^3[0-4]/, 'Rajasthan'], [/^3[6-9]/, 'Gujarat'], [/^4[0-4]/, 'Maharashtra'], [/^4[5-8]/, 'Madhya Pradesh'], [/^49/, 'Chhattisgarh'],
  [/^5[0-3]/, 'Telangana,Andhra Pradesh'], [/^5[6-9]/, 'Karnataka'], [/^6[0-6]/, 'Tamil Nadu'], [/^6[7-9]/, 'Kerala'], [/^7[0-4]/, 'West Bengal,Sikkim'], [/^7[5-7]/, 'Odisha'], [/^78/, 'Assam'], [/^8[0-5]/, 'Bihar,Jharkhand']];
export function statesOfPin(address) {
  const pin = address.match(/\b\d{6}\b/)?.[0];
  return (pin && PIN.find(([re]) => re.test(pin))?.[1].split(',')) || null;
}

const OLD_AFTER_DAYS = 120;
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d));
export const showDate = (d) => (isDate(d) ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : d);
export function checkPapers(input) {
  const { address = '', papers = {}, applicant, cancelledGstin, premises, billInMyName, today = new Date().toISOString().slice(0, 10) } = input;
  const needed = neededPapers(input);
  const findings = [];
  const add = (code, query, fix, para, reply, more) => findings.push({ code, query, fix, para, reply, ...more });

  if (!/\b\d{6}\b/.test(address) || !/\d/.test(address.replace(/\b\d{6}\b/, '')))
    add('ADDRESS_INCOMPLETE', 'The business address is incomplete.', 'Add the shop or plot number and the 6-digit PIN code.', 'Para 5.4(iii)', 'The complete address is provided with matching proof.');
  const places = statesOfPin(address);
  if (input.state && places && !places.includes(input.state))
    add('STATE_MISMATCH', `You told me the business is in ${input.state}, but this PIN code is in ${places.join(' or ')}.`, 'Register in the state where the business place is. Correct the state or the address.', 'Para 3.2.2', 'The state and address of the business place now agree.');
  for (const n of needed) {
    const doc = papers[n.id];
    if (!doc) { add('MISSING', `${SHORT_NAME[n.id]} is not attached.`, `Get this ready: ${n.label}.`, n.para, `${SHORT_NAME[n.id]} is attached.`, { slot: n.id }); continue; }
    if (doc.unclear) add('UNCLEAR', `${SHORT_NAME[n.id]} cannot be read clearly.`, 'Take a new photo in daylight showing all four corners.', 'Para 5.4(i)', `${SHORT_NAME[n.id]} is attached again as a clear copy.`, { slot: n.id });
    if (doc.address && address && !sameAddress(doc.address, address))
      add('ADDRESS_MISMATCH', `${SHORT_NAME[n.id]} shows "${doc.address}", but the application says "${address}".`, 'Correct the application if it is wrong, or use a paper that shows the right address.', 'Para 5.4(ii)', 'The address has been corrected and matching proof is attached.', { slot: n.id, compare: [doc.address, address], paper: SHORT_NAME[n.id] });
    if (n.id === 'agreement' && doc.tenant && applicant && !sameName(doc.tenant, applicant))
      add('TENANT_MISMATCH', `The rent agreement is for ${doc.tenant}, but the applicant is ${applicant}.`, 'Use an agreement in the name of the person or firm that is applying.', 'Para 6, agreements', 'A rent agreement in the name of the applicant is attached.', { slot: n.id });
    if (n.id === 'agreement' && isDate(doc.validUntil) && doc.validUntil < today)
      add('EXPIRED', `The rent agreement ended on ${showDate(doc.validUntil)}.`, 'Renew it and attach the valid one.', 'Para 3.8.3(a)(iii), valid', 'A valid rent agreement is attached.', { slot: n.id });
    // The Circular says "latest copy" and "not too old", without a number. Four months covers one missed two-month bill.
    if (n.id === 'ownership' && ['electricity_bill', 'water_bill'].includes(doc.kind) && isDate(doc.date) && (new Date(today) - new Date(doc.date)) / 864e5 > OLD_AFTER_DAYS)
      add('OLD_BILL', `The bill is dated ${showDate(doc.date)}.`, 'Attach the latest bill. Officers look for a recent one.', 'Annexure I, question 31', 'The latest bill is attached.', { slot: n.id });
  }
  const own = needed.some(n => n.id === 'ownership') && papers.ownership?.name;
  const expected = premises === 'owned' || billInMyName || premises === 'noAgreement' ? applicant : premises === 'rented' || premises === 'family' ? papers.agreement?.name || papers.consent?.name : null; // inherited and co-working papers can be in more than one name
  if (own && expected && !sameName(own, expected))
    add('NAME_MISMATCH', `The ownership paper is in the name of ${own}, but ${expected} was expected.`, 'Use a paper in the right name, or explain the link with proof.', 'Para 5.4(ii)', 'A valid ownership paper in the correct name is attached.', { slot: 'ownership' });
  if (cancelledGstin) add('CANCELLED_GSTIN', 'Another GSTIN on this PAN was cancelled or suspended.', 'File every pending return of that GSTIN, including the final return GSTR-10, and clear its dues before you apply.', 'Para 4', 'All returns of the earlier registration are filed and no dues are pending.');
  return { needed, findings, notNeeded: notNeeded(input) };
}
