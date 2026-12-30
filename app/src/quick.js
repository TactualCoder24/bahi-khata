// The landing page's quick check. Same rules as the full guide, with the rarer facts left at their usual answers.
import { decide, limitsFor } from './gst/rules.js';
export function quickCheck({ sells, turnover, interstate }) {
  const f = { sells, turnover, interstate, state: 'Maharashtra', online: false, exempt: 'no', specialGoods: false, composition: false };
  const d = decide(f), limit = limitsFor(f).find(l => l.label === 'Registration limit');
  return { path: d.path, reason: d.reasons[0], limit: limit?.at ?? null };
}
