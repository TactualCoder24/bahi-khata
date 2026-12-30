// Synthetic Hinglish speech through real Gemini, clean and noisy. Start the app first: node eval/audio.js
import { readFileSync } from 'node:fs';
import { fromAi } from '../src/gst/listen.js';
import { newCase, hear, riskyAlternates } from '../src/interview.js';
import { lines } from './audio-lines.js';

const load = (n) => { const b = readFileSync(new URL(`./audio/${n}.wav`, import.meta.url)); const d = b.indexOf('data') + 8; return new Int16Array(b.buffer.slice(b.byteOffset + d, b.byteOffset + d + Math.floor((b.length - d) / 2) * 2)); };
import { matters } from '../src/gst/rules.js';
const names = Object.keys(lines), clips = Object.fromEntries(names.map(n => [n, load(n)]));
const power = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// Crowd noise: three other speakers plus hiss, at a chosen level against the voice.
function noisy(name, snr) {
  const voice = clips[name]; if (snr === null) return voice;
  const others = names.filter(n => n !== name).slice(0, 3).map(n => clips[n]);
  const crowd = Float32Array.from(voice, (_, i) => others.reduce((s, o) => s + o[(i + 9000) % o.length], 0) + rnd() * 1500);
  const gain = power(voice) / power(crowd) / 10 ** (snr / 20);
  return Int16Array.from(voice, (v, i) => Math.max(-32768, Math.min(32767, (v + crowd[i] * gain) * 0.6)));
}
function wav(pcm) {
  const h = Buffer.alloc(44), body = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  h.write('RIFF', 0); h.writeUInt32LE(36 + body.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(24000, 24); h.writeUInt32LE(48000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(body.length, 40);
  return Buffer.concat([h, body]).toString('base64');
}
const jobs = [['Clean', null], ['Busy shop (10 dB)', 10], ['Very noisy (0 dB)', 0]].flatMap(([label, snr]) => names.map(n => ({ label, snr, n })));
const score = {}, times = [], tokens = { in: 0, out: 0 }; const queue = [...jobs];
async function worker() {
  for (let j; (j = queue.shift());) {
    const s = score[j.label] ??= { right: 0, 'left for a question': 0, 'wrong, but the app asks': 0, 'wrong, result unaffected': 0, 'WRONG, unnoticed': 0, 'no answer': 0 };
    let o; for (let k = 0; k < 3; k++) {
      const r = await fetch(`http://localhost:${process.env.PORT || 5173}/api/hear`, { method: 'POST', body: JSON.stringify({ file: { type: 'audio/wav', data: wav(noisy(j.n, j.snr)) } }) });
      o = await r.json(); if (r.ok) break; await new Promise(x => setTimeout(x, 6000));
    }
    if (o.error) { s['no answer']++; continue; }
    times.push(o.usage.ms); tokens.in += o.usage.in; tokens.out += o.usage.out;
    const c = newCase(); hear(c, o.transcript, fromAi(o));
    for (const [k, v] of Object.entries(lines[j.n][1])) {
      const got = c.facts[k];
      const how = got === v ? 'right' : got === undefined ? 'left for a question' : k !== 'turnover' ? 'WRONG, unnoticed' : riskyAlternates(c).length ? 'wrong, but the app asks' : !matters('turnover', c.facts, [v, got]) ? 'wrong, result unaffected' : 'WRONG, unnoticed';
      s[how]++; if (how !== 'right') console.log(`${j.label} | ${how} | ${k}: meant ${v}, got ${got} | heard: ${o.transcript}`);
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.table(score); times.sort((a, b) => a - b);
console.log(`Median ${times[times.length >> 1]} ms, slowest ${times.at(-1)} ms, average tokens ${Math.round(tokens.in / times.length)} in, ${Math.round(tokens.out / times.length)} out`);
