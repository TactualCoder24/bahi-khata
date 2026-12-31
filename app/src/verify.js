// Turns what was read from a photo or PDF into a checked paper. The AI only copies what is printed; the checks are ordinary code in officer.js.
export const KINDS = { electricity_bill: 'Electricity bill', water_bill: 'Water bill', property_tax: 'Property tax receipt', municipal_khata: 'Municipal khata', rent_agreement: 'Rent agreement', consent_letter: 'Consent letter', undertaking: 'Undertaking',
  affidavit: 'Affidavit', death_certificate: 'Death certificate', membership_agreement: 'Co-working agreement', partnership_deed: 'Partnership deed', registration_certificate: 'Registration certificate', identity: 'Identity card', other: 'Another kind of paper' };
export const SLOTS = { electricity_bill: 'ownership', water_bill: 'ownership', property_tax: 'ownership', municipal_khata: 'ownership', rent_agreement: 'agreement', consent_letter: 'consent', undertaking: 'undertaking', affidavit: 'affidavit',
  death_certificate: 'death', membership_agreement: 'membership', partnership_deed: 'deed', registration_certificate: 'deed' };
const PLACE = { consent_letter: 'family', undertaking: 'noAgreement', membership_agreement: 'coworking', death_certificate: 'inherited' };

// Puts a read paper into `input`. slot is null if the paper has no use here, and then nothing about it is kept.
export function filePaper(input, o, clear, photo = null) {
  const slot = SLOTS[o.kind] || null, learned = [];
  if (!slot) return { slot, learned };
  input.papers[slot] = { kind: o.kind, address: o.addressEnglish || o.address || '', name: o.nameEnglish || o.name || '', tenant: o.tenant || '', date: o.date || '', validUntil: o.validUntil || '',
    printed: o.addressEnglish && o.address !== o.addressEnglish ? o.address : null, unclear: !clear || !o.readable, fromPhoto: true, photo };
  if (o.kind === 'rent_agreement' && ['', 'rented'].includes(input.place)) { input.place = o.registered ? 'rentedRegistered' : 'rented'; learned.push('the place is rented'); }
  if (PLACE[o.kind] && !input.place) { input.place = PLACE[o.kind]; learned.push('who owns the place'); }
  if (o.kind === 'partnership_deed' && !input.constitution) { input.constitution = 'partnership'; learned.push('the business is a partnership'); }
  if (o.kind === 'rent_agreement' && o.tenant && !input.applicant) { input.applicant = o.tenant; learned.push(`the applicant is ${o.tenant}`); }
  return { slot, learned };
}

// Findings about one paper, for the card shown in the conversation.
export const findingsFor = (slot, findings) => findings.filter(f => f.slot === slot);
