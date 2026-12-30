// Every legal amount the app uses, in one place. If the law changes, change it here.
export const CHECKED_ON = '31 December 2026';
export const LIMITS = {
  general: { amount: 20e5, source: 's22' },              // registration, when services are supplied
  generalSmallStates: { amount: 10e5, source: 's22ten' }, // Manipur, Mizoram, Nagaland and Tripura
  goods: { amount: 40e5, source: 'n10' },                // registration, goods only
  compositionGoods: { amount: 1.5e7, source: 'n14' },
  compositionGoodsHills: { amount: 75e5, source: 'n14hills' }, // eight states named in Notification 14/2019
  compositionServices: { amount: 50e5, source: 's10' },
  fastTrackMonthlyTax: { amount: 2.5e5, source: 'r14a' },
};
