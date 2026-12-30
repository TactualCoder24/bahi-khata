// Lines for the audio test. The voices are synthetic, so real people must still be tested.
export const lines = {
  'untalis': ['Meri Pune mein saree ki dukaan hai, saal ka untaalis lakh ka kaam hota hai.', { state: 'Maharashtra', sells: 'goods', turnover: 39e5 }],
  'unchas': ['Surat mein kapde ki dukaan hai, saal ka unchaas lakh.', { state: 'Gujarat', sells: 'goods', turnover: 49e5 }],
  'dedh-crore': ['Hamara furniture ka kaam hai Jaipur mein, saal bhar mein dedh crore ki bikri hai.', { state: 'Rajasthan', sells: 'goods', turnover: 1.5e7 }],
  'dhai-lakh-month': ['Lucknow mein mera beauty parlour hai, mahine ka dhai lakh aata hai.', { state: 'Uttar Pradesh', sells: 'services', turnover: 30e5 }],
  'saade-untalis': ['Achaar banate hain Nashik mein, saal ka saade untaalis lakh, sirf Maharashtra mein bechte hain.', { state: 'Maharashtra', sells: 'goods', turnover: 39.5e5, interstate: false }],
  'change': ['Ab hum Amazon pe bhi bechna shuru kar rahe hain, aur Gujarat bhi maal bhejte hain.', { online: true, interstate: true }],
  'english-mix': ['I run a mobile repair shop in Bangalore, monthly turnover is around one and a half lakhs.', { state: 'Karnataka', sells: 'services', turnover: 18e5 }],
  'unsure': ['Mujhe pata nahi ki mere saamaan pe GST lagta hai ya nahi.', { exempt: 'unsure' }],
};
