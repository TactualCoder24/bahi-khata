// Sentences the speech rules were not written for. Set 2 came after fixes for set 1 and must not be tuned to.
const G = 'goods', S = 'services';
export const set1 = [
  ['Main Jaipur mein joote banata hoon, saal bhar mein pachpan lakh ka maal nikalta hai', { state: 'Rajasthan', sells: G, turnover: 55e5 }],
  ['Hamara beauty parlour hai Indore mein, monthly do lakh ke aas paas', { state: 'Madhya Pradesh', sells: S, turnover: 24e5 }],
  ['I run a mobile repairing shop in Ludhiana and also sell covers', { state: 'Punjab', sells: 'both' }],
  ['Hum log Surat se poore India mein kapda supply karte hain', { state: 'Gujarat', sells: G, interstate: true }],
  ['Turnover is roughly 18 to 22 lakhs yearly', { turnover: 18e5 }],
  ['Bahar ke state mein nahi bhejte', { interstate: false }],
  ['Meesho pe listing ki hai abhi', { online: true }],
  ['मैं कोलकाता में मिठाई बेचता हूं, साल में साठ लाख', { state: 'West Bengal', sells: G, turnover: 60e5 }],
  ['हम दूसरे राज्यों में नहीं बेचते', { interstate: false }],
  ['Tution padhata hoon Patna mein, mahine ka pachas hazaar', { state: 'Bihar', sells: S, turnover: 6e5 }],
  ['We make pickles in Nashik, last year sales were 32.5 lakhs', { state: 'Maharashtra', sells: G, turnover: 32.5e5 }],
  ['Mera kaam Gurgaon mein hai, catering karta hoon', { state: 'Haryana', sells: 'food' }],
  ['Customers Delhi aur Haryana dono mein hain, dukaan Noida mein hai', { state: 'Uttar Pradesh', interstate: true }],
  ['ek karod pachees lakh saalana', { turnover: 1.25e7 }],
  ['Flipkart par nahi, sirf dukaan se', { online: false }],
  ['Sirf apne sheher mein bechte hain', { interstate: false }],
];
export const set2 = [
  ['Kanpur mein chamde ke belt banate hain, saal ka sattar lakh', { state: 'Uttar Pradesh', sells: 'goods', turnover: 70e5 }],
  ['My wife runs a boutique from home in Bhopal', { state: 'Madhya Pradesh', sells: 'goods' }],
  ['Mera cyber cafe hai Ranchi mein, mahine ka chalis hazaar', { state: 'Jharkhand', sells: 'services', turnover: 4.8e5 }],
  ['हम सिर्फ राजस्थान में ही सामान बेचते हैं', { state: 'Rajasthan', sells: 'goods', interstate: false }],
  ['Orders aate hain Mumbai se bhi, hum Ahmedabad mein hain', { state: 'Gujarat', interstate: true }],
  ['Saal bhar ka hisaab karein to sadhe satrah lakh', { turnover: 17.5e5 }],
  ['We only do local delivery inside Chennai', { state: 'Tamil Nadu', interstate: false }],
  ['Amazon band kar diya, ab nahi bechte wahan', { online: false }],
  ['Main electrician hoon, Panipat', { state: 'Haryana', sells: 'services' }],
  ['Masala packing ka kaam, do crore se upar', { sells: 'goods', turnover: 2e7 }],
];
