// Everyday goods whose GST status is clear from the official rate chart. Anything else is not guessed.
export const ITEMS = [
  // taxed
  { name: 'Clothes', taxed: true, re: /sarees?\b|\bsari\b|kapd|cloth|garment|kurt[ai]|readymade|साड़ी|कपड़|कुर्त/, not: /khadi|खादी/, quote: 'Articles of apparel and clothing accessories, not knitted' },
  { name: 'Furniture', taxed: true, re: /furniture|फर्नीचर/, quote: 'Other furniture [other than furniture wholly made of' },
  { name: 'Footwear', taxed: true, re: /shoes|footwear|chappal|\bjo+t[ei]\b|जूत|चप्पल/, quote: 'Footwear of sale value not exceeding Rs.2500 per pair' },
  { name: 'Toys', taxed: true, re: /\btoys?\b|khilon|खिलौन/, quote: 'Toys like tricycles, scooters, pedal cars etc.' },
  { name: 'Namkeen', taxed: true, re: /namkeen|bhujia|नमकीन|भुजिया/, quote: 'Namkeens, bhujia, mixture, chabena and similar edible' },
  { name: 'Pickles', taxed: true, re: /pickle|achaa?r\b|अचार/, quote: 'Vegetables, fruit, nuts and other edible parts of plants, 5%' },
  { name: 'Utensils', taxed: true, re: /utensil|bartan|बर्तन/, quote: 'Table, kitchen or other household articles of iron & steel;' },
  { name: 'Soap', taxed: true, re: /\bsoaps?\b|sabun|साबुन/, quote: 'Toilet Soap (other than industrial soap) in the form of 5%' },
  // not taxed
  { name: 'Fresh vegetables', taxed: false, re: /vegetable|sab[zj]i|सब्ज|सब्ज़/, not: /frozen|dried|packed|packaged/, quote: 'Potatoes, fresh or chilled' },
  { name: 'Fresh milk', taxed: false, re: /\b(fresh )?milk\b|\bdoo?dh\b|दूध/, not: /powder|condensed|shake|sweet|mithai/, quote: 'Fresh milk and pasteurised milk' },
  { name: 'Eggs', taxed: false, re: /\beggs?\b|\banda\b|\bande\b|अंडे|अंडा/, quote: "Birds' eggs, in shell, fresh, preserved or cooked" },
  { name: 'Bread', taxed: false, re: /\bbread\b|ब्रेड/, quote: 'Bread (branded or otherwise)' },
  { name: 'Printed books', taxed: false, re: /\bbooks?\b|kitab|किताब/, quote: 'Printed books, including Braille books' },
  { name: 'Loose rice', taxed: false, re: /(loose|khula|खुला) (rice|chawal|चावल)/, quote: 'Rice, other than pre-packaged and labelled' },
];
// 'no' = at least one item is taxed, so not everything is GST-free. 'yes' = only GST-free items were named.
export function gstFree(text) {
  const t = text.normalize('NFC').toLowerCase();
  const found = ITEMS.filter(i => i.re.test(t) && !i.not?.test(t));
  if (!found.length) return null;
  const taxed = found.filter(i => i.taxed);
  return { value: taxed.length ? 'no' : 'yes', names: (taxed.length ? taxed : found).map(i => i.name) };
}
