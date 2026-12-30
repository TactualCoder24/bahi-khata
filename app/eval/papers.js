// Reads the fictional papers with real Gemini. Start the app first: node eval/papers.js
import { readFileSync } from 'node:fs';
import { sameAddress } from '../src/gst/officer.js';
const APPLICATION = 'Shop 4, Laxmi Road, Pune 411030';
const papers = { 'bill-match': 'same', 'bill-mismatch': 'different', 'bill-blurred': 'unreadable', 'rent-tilted': 'same', 'tax-hindi': 'same' };
let right = 0;
await Promise.all(Object.entries(papers).map(async ([f, want]) => {
  const data = readFileSync(new URL(`./papers/${f}.jpg`, import.meta.url)).toString('base64');
  const o = await (await fetch(`http://localhost:${process.env.PORT || 5173}/api/paper`, { method: 'POST', body: JSON.stringify({ file: { type: 'image/jpeg', data } }) })).json();
  const address = o.addressEnglish || o.address, got = o.error ? 'failed' : !o.readable ? 'unreadable' : sameAddress(address || '', APPLICATION) ? 'same' : 'different';
  right += got === want; console.log(`${got === want ? 'right' : 'WRONG'}  ${f}: ${got} (${address}) ${o.usage?.ms} ms`);
}));
console.log(`Papers: ${right} of 5 right`);
