// Checks the papers the way CBIC Instruction 03/2025-GST tells officers to.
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

export const PREMISES = { owned: 'I own it', rented: 'Rented, with an agreement', noAgreement: 'Rented, no agreement', family: 'Owned by family or someone else' };

export const CONSTITUTIONS = { proprietor: 'Sole proprietor', partnership: 'Partnership', other: 'Society, trust, club or other' };

// Exact words from the Instruction, by paragraph. A test checks them against the saved document.
export const PARA_QUOTES = {
  'Para 6A(i)': 'Any one document uploaded on the portal will be sufficient',
  'Para 6A(iia)': 'the applicant is required to upload the valid Rent/Lease agreement alongwith any one of the documents',
  'Para 6A(iib)': 'a copy of the identity proof of the lessor should be sufficient',
  'Para 6A(iii)': 'a consent letter in plain paper by the concerned owner of the premises alongwith a copy of the identity proof of the person granting consent',
  'Para 6A(v)': 'an affidavit to that effect along with any document prescribed in the FORM GST REG-01 in support of the possession of the premises',
  'Para 6B(i)': 'Partnership Deed for the proof of constitution of business is required to be uploaded by the applicant',
  'Para 6B(ii)': 'Registration Certificate/Proof of Constitution is required to be uploaded by the applicant',
  'Para 8(i)': 'to correlate and cross-verify the same with the uploaded documents',
  'Para 8(v)(a)': 'Where any document is incomplete or not legible',
  'Para 8(v)(b)': 'Where the address of place of business does not match with the document uploaded by the applicant',
  'Para 8(v)(c)': 'Where the address of place of business is incomplete or vague',
  'Para 8(v)(d)': 'Where any GSTIN linked to the PAN of the applicant is found cancelled or suspended',
};
const SHORT_NAME = { photo: 'The photo', deed: 'The proof of constitution', ownership: 'The ownership paper', agreement: 'The rent agreement', ownerId: "The owner's identity proof", affidavit: 'The affidavit', consent: 'The consent letter' };

export function neededPapers({ premises, registered, billInMyName, constitution }) {
  const n = [{ id: 'photo', label: constitution === 'partnership' ? 'Photos of the partners' : 'Photo of the owner', para: 'FORM GST REG-01 list, item 1' }];
  if (constitution === 'partnership') n.push({ id: 'deed', label: 'Partnership deed', para: 'Para 6B(i)' });
  if (constitution === 'other') n.push({ id: 'deed', label: 'Registration certificate or proof of constitution', para: 'Para 6B(ii)' });
  const proof = 'electricity bill, property tax receipt or municipal khata';
  if (premises === 'owned') n.push({ id: 'ownership', label: `One ownership paper: ${proof}`, para: 'Para 6A(i)' });
  if (premises === 'rented') {
    n.push({ id: 'agreement', label: 'Rent agreement', para: 'Para 6A(iia)' });
    n.push({ id: 'ownership', label: billInMyName ? 'Electricity or water bill in your name' : `One landlord paper: ${proof}`, para: billInMyName ? 'Para 6A(iib)' : 'Para 6A(iia)' });
    if (!registered && !billInMyName) n.push({ id: 'ownerId', label: "Landlord's identity proof, because the agreement is not registered", para: 'Para 6A(iib)' });
  }
  if (premises === 'noAgreement') {
    n.push({ id: 'affidavit', label: 'Notarised affidavit that there is no agreement', para: 'Para 6A(v)' });
    n.push({ id: 'ownership', label: 'Electricity bill in your name', para: 'Para 6A(v)' });
  }
  if (premises === 'family') {
    n.push({ id: 'consent', label: "Owner's consent letter on plain paper", para: 'Para 6A(iii)' });
    n.push({ id: 'ownerId', label: "Owner's identity proof", para: 'Para 6A(iii)' });
    n.push({ id: 'ownership', label: `One paper in the owner's name: ${proof}`, para: 'Para 6A(iii)' });
  }
  return n;
}

export function notNeeded({ premises, registered, billInMyName }) {
  const list = [{ text: 'Udyam, MSME, shop establishment or trade licence as proof of constitution of a partnership', para: 'Para 6B(i)' },
    { text: 'Original paper copies of ownership documents', para: 'Para 6A(i)' },
    { text: 'An explanation of why you live in a different city or state', para: 'Para 7' }];
  if (premises === 'rented') list.unshift({ text: registered || billInMyName ? "Any identity proof of your landlord" : "Your landlord's photo in front of the property", para: registered || billInMyName ? 'Para 6A(iib)' : 'Para 6A(iia)' });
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

export function checkPapers(input) {
  const { address = '', papers = {}, applicant, cancelledGstin, premises, billInMyName } = input;
  const needed = neededPapers(input);
  const findings = [];
  const add = (code, query, fix, para, reply, more) => findings.push({ code, query, fix, para, reply, ...more });

  if (!/\b\d{6}\b/.test(address) || !/\d/.test(address.replace(/\b\d{6}\b/, '')))
    add('ADDRESS_INCOMPLETE', 'The business address is incomplete.', 'Add the shop or plot number and the 6-digit PIN code.', 'Para 8(v)(c)', 'The complete address is provided with matching proof.');
  const places = statesOfPin(address);
  if (input.state && places && !places.includes(input.state))
    add('STATE_MISMATCH', `You told me the business is in ${input.state}, but this PIN code is in ${places.join(' or ')}.`, 'Register in the state where the business place is. Correct the state or the address.', 'Para 8(i)', 'The state and address of the business place now agree.');
  for (const n of needed) {
    const doc = papers[n.id];
    if (!doc) { add('MISSING', `${SHORT_NAME[n.id]} is not attached.`, `Get this ready: ${n.label}.`, n.para, `${SHORT_NAME[n.id]} is attached.`); continue; }
    if (doc.unclear) add('UNCLEAR', `${SHORT_NAME[n.id]} cannot be read clearly.`, 'Take a new photo in daylight showing all four corners.', 'Para 8(v)(a)', `${SHORT_NAME[n.id]} is attached again as a clear copy.`);
    if (doc.address && address && !sameAddress(doc.address, address))
      add('ADDRESS_MISMATCH', `${SHORT_NAME[n.id]} shows "${doc.address}", but the application says "${address}".`, 'Correct the application if it is wrong, or use a paper that shows the right address.', 'Para 8(v)(b)', 'The address has been corrected and matching proof is attached.', { compare: [doc.address, address], paper: SHORT_NAME[n.id] });
  }
  const own = papers.ownership?.name;
  const expected = premises === 'owned' || billInMyName || premises === 'noAgreement' ? applicant : papers.agreement?.name || papers.consent?.name;
  if (own && expected && !sameName(own, expected))
    add('NAME_MISMATCH', `The ownership paper is in the name of ${own}, but ${expected} was expected.`, 'Use a paper in the right name, or explain the link with proof.', 'Para 8(v)(b)', 'A valid ownership paper in the correct name is attached.');
  if (cancelledGstin) add('CANCELLED_GSTIN', 'Another GSTIN on this PAN was cancelled or suspended.', 'Write down why it was cancelled and keep the order ready.', 'Para 8(v)(d)', 'The reason for the earlier cancellation is explained with the order attached.');
  return { needed, findings, notNeeded: notNeeded(input) };
}
