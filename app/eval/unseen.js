// Run: node eval/unseen.js        built-in rules only
//      node eval/unseen.js --ai   rules plus Gemini (start the app first; PORT if not 5173)
import { fromAi } from '../src/gst/listen.js';
import { newCase, hear } from '../src/interview.js';
import { set1, set2 } from './sentences.js';

const useAi = process.argv.includes('--ai'), base = `http://localhost:${process.env.PORT || 5173}`;
const times = [], tokens = { in: 0, out: 0 };

async function ask(text) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(`${base}/api/hear`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    if (res.ok) {
      const o = await res.json(); times.push(o.usage.ms); tokens.in += o.usage.in; tokens.out += o.usage.out;
      return fromAi(o);
    }
    await new Promise(r => setTimeout(r, 5000 * (i + 1))); // usually the free per-minute limit
  }
  return null;
}

let failedCalls = 0;
for (const [name, set] of [['Set 1', set1], ['Set 2', set2]]) {
  const score = { right: 0, asked: 0, wrong: 0 }, detail = [];
  const work = [...set], one = async () => {
    for (let item; (item = work.shift());) {
      const [said, want] = item, c = newCase(), ai = useAi ? await ask(said) : null;
      if (useAi && !ai) failedCalls++;
      hear(c, said, ai);
      for (const [k, v] of Object.entries(want)) {
        const got = c.facts[k], how = got === v ? 'right' : got === undefined ? 'asked' : 'wrong';
        score[how]++; if (how !== 'right') detail.push(`  ${how}: ${k} should be ${v}, got ${got} | ${said}`);
      }
    }
  };
  await Promise.all([one(), one()]);
  console.log(`${name}: ${score.right} right, ${score.asked} left for a question, ${score.wrong} wrong`); console.log(detail.join('\n'));
}
if (useAi) { times.sort((a, b) => a - b); console.log(`Calls ${times.length}, failed ${failedCalls}. Median ${times[times.length >> 1]} ms, slowest ${times.at(-1)} ms. Average tokens: ${Math.round(tokens.in / times.length)} in, ${Math.round(tokens.out / times.length)} out`); }
