// Protects the online version, where anyone with the link shares one free AI allowance.
import { run } from './service.js';

export const MAX_BODY = 4.4e6; // Vercel refuses a request above 4.5 MB
export const PER_MINUTE = 20, PER_DAY = 200; // for one visitor
const FILES = { hear: /^audio\/wav$/, paper: /^(image\/(jpeg|png|webp)|application\/pdf)$/ };
const reply = (status, data) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

// Counts live in memory. A restart or a second copy of the function starts again from zero, so this slows misuse but is not a hard cap.
export function limiter(minute = PER_MINUTE, day = PER_DAY) {
  const seen = new Map();
  return (who, now = Date.now()) => {
    if (seen.size > 5000) for (const [k, t] of seen) if (now - t.at(-1) > 864e5) seen.delete(k);
    const times = (seen.get(who) || []).filter(t => now - t < 864e5);
    if (times.length >= day || times.filter(t => now - t < 6e4).length >= minute) return false;
    times.push(now); seen.set(who, times); return true;
  };
}
const allow = limiter();

export const guarded = (name, work = run, may = allow) => async (request) => {
  const from = request.headers.get('origin');
  if (!from || !URL.canParse(from) || ![request.headers.get('host'), request.headers.get('x-forwarded-host')].includes(new URL(from).host)) return reply(403, { error: 'Use Bahi Khata from its own page' });
  if (!may(request.headers.get('x-real-ip') || 'unknown')) return reply(429, { error: 'Too many questions. Wait a minute and try again' });
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: 'The file is too large' });
  let b; try { b = JSON.parse(raw); } catch { b = null; }
  if (!b || typeof b !== 'object') return reply(400, { error: 'Could not read the request' });
  for (const k of ['text', 'question', 'search', 'known']) if (b[k] != null) b[k] = String(b[k]).slice(0, 3000);
  if (b.file ? !FILES[name]?.test(b.file.type) : name === 'paper') return reply(400, { error: 'This kind of file cannot be read' });
  try { return reply(...await work(name, b)); } catch (e) { console.error(e.message); return reply(502, { error: 'The AI service is busy' }); }
};
