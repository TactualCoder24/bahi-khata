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
  // Follow-ups, asked only when the answer settles a special case.
  product: { label: 'Goods sold', en: 'Name everything you sell, for example clothes, loose vegetables or packed snacks. I will check it against the official GST rate list.', hi: 'आप जो भी बेचते हैं उसका नाम बताइए, जैसे कपड़े, खुली सब्ज़ी या पैकेट वाला नमकीन। मैं सरकारी सूची में देखूँगा।' },
  stallAway: { label: 'Stall in another state', en: 'Is the stall in a state where you have no shop or office?', hi: 'क्या स्टॉल ऐसे राज्य में है जहाँ आपकी दुकान या दफ़्तर नहीं है?' },
  ownBill: { label: 'Bills in own name', en: 'When you sell for the other business, is the customer’s bill in your name?', hi: 'दूसरे का माल बेचते समय ग्राहक का बिल क्या आपके नाम से बनता है?' },
  goodsFar: { label: 'Goods to other states', en: 'Do any goods go to other states, or only services? Say yes if goods go.', hi: 'क्या सामान भी दूसरे राज्यों में जाता है? अगर सिर्फ़ सेवा जाती है तो नहीं बोलिए।' },
  makes: { label: 'Makes these goods', en: 'Do you make the ice cream, pan masala or tobacco yourself? Say no if you only resell it.', hi: 'क्या आप आइसक्रीम, पान मसाला या तंबाकू खुद बनाते हैं? अगर सिर्फ़ बेचते हैं तो नहीं बोलिए।' },
  fewServices: { label: 'Few services', en: 'Is your income from services less than one tenth of your total sales?', hi: 'क्या सेवा से होने वाली कमाई कुल बिक्री के दसवें हिस्से से कम है?' },
};

export const PATHS_HI = {
  NOT_REQUIRED: 'जीएसटी रजिस्ट्रेशन ज़रूरी नहीं लगता।',
  ENROL: 'रजिस्ट्रेशन नहीं, पर ऑनलाइन बेचने से पहले एनरोलमेंट नंबर चाहिए।',
  REGULAR: 'आपको रेगुलर जीएसटी रजिस्ट्रेशन चाहिए।',
  COMPOSITION: 'आप कंपोज़िशन स्कीम में जीएसटी रजिस्ट्रेशन कर सकते हैं।',
  CASUAL: 'आपको कैज़ुअल टैक्सेबल पर्सन के रूप में अस्थायी जीएसटी रजिस्ट्रेशन चाहिए।',
  ESCALATE: 'एक बात सरकारी नियमों में साफ़ नहीं है। मैंने बताया है कि तब तक क्या करना सुरक्षित है।',
};
