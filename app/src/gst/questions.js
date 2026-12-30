// Asked in this order, and only while the answer could change the result.
export const QUESTIONS = {
  special: { label: 'Special case' }, // never asked; noticed if the owner mentions it
  sells: { label: 'Sells', en: 'What does your business sell: goods, services, or both?', hi: 'आप क्या बेचते हैं: सामान, सेवा, या दोनों?' },
  state: { label: 'State', en: 'Which city or state is your business in?', hi: 'आपका काम किस शहर या राज्य में है?' },
  turnover: { label: 'Yearly sales', en: 'About how much do you sell in a year?', hi: 'साल भर में कितने की बिक्री होती है?' },
  interstate: { label: 'Other states', en: 'Do you sell to customers in other states?', hi: 'क्या आप दूसरे राज्यों में भी बेचते हैं?' },
  online: { label: 'Online marketplace', en: 'Do you sell through a marketplace like Amazon, Flipkart or Meesho?', hi: 'क्या आप अमेज़न, फ्लिपकार्ट या मीशो पर बेचते हैं?' },
  exempt: { label: 'Everything GST-free', en: 'Is everything you sell free from GST, like fresh vegetables? Say yes, no, or not sure.', hi: 'क्या आपका सारा सामान जीएसटी से मुक्त है, जैसे ताज़ी सब्ज़ी? हाँ, नहीं, या पता नहीं बोलिए।' },
  specialGoods: { label: 'Ice cream, pan masala or tobacco', en: 'Do you make or sell ice cream, pan masala or tobacco?', hi: 'क्या आप आइसक्रीम, पान मसाला या तंबाकू बनाते या बेचते हैं?' },
  composition: { label: 'Wants composition', en: 'Do you want the composition scheme? You pay a small fixed rate, but cannot collect GST from customers or claim credit.', hi: 'क्या आप कंपोज़िशन स्कीम चाहते हैं? इसमें कम तय दर लगती है, पर ग्राहक से जीएसटी नहीं ले सकते।' },
};

export const PATHS_HI = {
  NOT_REQUIRED: 'जीएसटी रजिस्ट्रेशन ज़रूरी नहीं लगता।',
  ENROL: 'रजिस्ट्रेशन नहीं, पर ऑनलाइन बेचने से पहले एनरोलमेंट नंबर चाहिए।',
  REGULAR: 'आपको रेगुलर जीएसटी रजिस्ट्रेशन चाहिए।',
  COMPOSITION: 'आप कंपोज़िशन स्कीम में जीएसटी रजिस्ट्रेशन कर सकते हैं।',
  ESCALATE: 'एक बात साफ़ नहीं है। पहले किसी सीए या जीएसटी अधिकारी से पूछना होगा।',
};
