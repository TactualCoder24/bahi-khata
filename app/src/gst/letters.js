// The letters an owner may need, in the exact official formats of CBIC Circular 257/03/2026-GST, Annexures IV to VI.
// Words in square brackets are the official blanks. Known ones are filled in, the rest stay for the owner to write.
export const LETTERS = {
  noAgreement: { title: 'Undertaking, because there is no rent agreement', annex: 'Annexure V', how: 'Print it, fill the blanks, sign it and upload it.', lines: [
    'Undertaking for GST Registration (No Rent Agreement)',
    'I, [Applicant Name], S/o / D/o / W/o [Father/Spouse Name], aged about [Age] years, residing at [Full Address of Residential Premises], do hereby solemnly affirm and declare as under:',
    '1. That I am a citizen of India.',
    '2. That I am the proprietor / promoter / authorized signatory of M/s [Business Name].',
    '3. That I am carrying on my business activities from the premises situated at [Full Business Address for GST Registration] (hereinafter referred to as “the said premises”).',
    '4. That the said premises is owned by [Landlord/Owner Name].',
    '5. That I do not have any formal written rent or lease agreement executed with the owner of the said premises.',
    '6. That I am in lawful possession and occupation of the said premises since [Month/Year], and am conducting my business under the name and style of M/s [Business Name] from the said premises.',
    '7. That I am responsible for the payment of utility charges, including electricity, water, and/or other applicable charges, in respect of the said premises.',
    '8. That I am responsible for all statutory, legal, and tax compliances under the Central Goods and Services Tax (GST) Act, 2017 and rules made thereunder in respect of the business carried on from the said premises.',
    '9. That this affidavit is being furnished for the purpose of obtaining GST registration',
    '10. That I am responsible for all legal and tax compliances at this address.',
    '11. The contents of this undertaking are true to the best of my knowledge and belief.',
    'Signature'] },
  family: { title: "Owner's consent letter", annex: 'Annexure VI', how: 'Give it to the owner. They fill the blanks and sign it on plain paper. If there are co-owners, each one must consent.', lines: [
    'CONSENT LETTER', 'Date: [DD/MM/YYYY]', 'To Whomsoever It May Concern', 'Subject: Consent for use of premises for GST Registration',
    'I/We, [Owner’s Full Name], son/daughter of [Father’s/Mother’s Name], residing at [Owner’s Address], and being the lawful owner(s) of the premises situated at [Full Address of Premises] (hereinafter referred to as “the said premises”), do hereby solemnly affirm and declare as under:',
    '1. That I/We have permitted [Applicant’s Full Name / Business Name], who is my/our [relationship, e.g., son/daughter/brother/tenant/authorized occupant], to use the said premises for the purpose of obtaining registration under the Central Goods and Services Tax (GST) Act, 2017 and rules made thereunder and for carrying on business activities therefrom.',
    '2. That I/We have further permitted the applicant to use either the entire said premises or an exclusively earmarked and clearly demarcated portion thereof, more particularly described as:',
    '[Insert precise description e.g., “Cabin No. 3, First Floor, admeasuring approximately __ sq. ft., located on the right-hand side of the staircase,”',
    '3. That the allocated premises, where applicable, is independent, clearly identifiable, and exclusively assigned to the applicant for carrying on business activities, notwithstanding that the overall property may be shared with other occupants/entities.',
    '4. That I/We have no objection whatsoever to the applicant using the said premises or the allocated premises, as the case may be, as its/their Principal/Additional place of business for the purposes of registration under the Central Goods and Services Tax (GST) Act 2017 and rules made thereunder and for all related statutory compliances.',
    'This consent is granted voluntarily, with my/our full knowledge and without any coercion or undue influence.',
    'Owner’s Details:', 'Name: [Owner’s Full Name]', 'PAN: [Owner’s PAN]', 'Contact Number: [Phone Number]', 'Signature of Owner:'] },
  inherited: { title: 'Affidavit for an inherited place', annex: 'Annexure IV', how: 'It must be on stamp paper of at least ₹100 and signed before a notary or a magistrate.', lines: [
    'Affidavit for GST Registration (Inherited Property)',
    'I, [Name of Applicant], S/o / D/o / W/o [Father/Spouse Name], aged about [Age] years, residing at [Full Address of Residential Premises], do hereby solemnly affirm and declare as under:',
    '1. That I am an Indian by nationality.',
    '2. That I am the legal heir/one of the legal heirs of [Name of Deceased Ancestor] (hereinafter referred to as "the deceased"), who passed away on [Date of Death].',
    '3. That the property located at [Full Business Address for GST Registration] (hereinafter referred to as "the said premises") was registered/stood in the name of the deceased.',
    '4. That I have lawful possession of the said premises and am carrying on my business/sole proprietorship from the said premises under the name and style of M/s [Business Name].',
    '5. That I am responsible for paying the utility bills (Electricity/Water/Property Tax) for the said premises.',
    '6. That I am solely responsible for all activities and tax liabilities arising out of the business conducted at the said premises.',
    '7. That this affidavit is submitted to the Goods and Services Tax authorities for the purpose of obtaining GST Registration and the facts stated are true to the best of my knowledge and belief.',
    'Deponent', 'VERIFICATION',
    'Verified at [Place] on this [Date] Day of [Month, Year] that the contents of this affidavit are true and correct to the best of my knowledge and belief, and nothing has been concealed therein.'] },
};
const WHO = /^\[(Applicant Name|Name of Applicant|Applicant’s Full Name \/ Business Name)\]$/, WHERE = /^\[(Full Business Address for GST Registration|Full Address of Premises)\]$/, OWNER = /^\[Owner’s Full Name\]$/;

export function letterFor({ premises, applicant, address, papers = {} }) {
  const l = LETTERS[premises];
  if (!l) return null;
  const fill = (blank) => (WHO.test(blank) && applicant) || (WHERE.test(blank) && address) || (OWNER.test(blank) && (papers.ownership?.name || papers.consent?.name)) || blank;
  return { ...l, lines: l.lines.map(x => (x.startsWith('[Insert') ? '[Describe the part you may use, for example: Shop No. 3, ground floor, left of the gate]' : x).replace(/\[[^\]]+\]/g, fill)) };
}
