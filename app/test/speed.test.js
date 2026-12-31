// The things that keep replies quick.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fastest } from '../race.js';
import { finished } from '../src/quiet.js';
const after = (ms, v) => new Promise(r => setTimeout(r, ms, v)), good = { ok: true, status: 200 }, busy = { ok: false, status: 429 };

test('a quick first model is the only one called', async () => { const used = []; const r = await fastest(m => { used.push(m); return after(5, good); }, ['a', 'b'], { wait: 40 }); assert.equal(r.model, 'a'); assert.deepEqual(used, ['a']); });
test('a slow model is overtaken', async () => assert.equal((await fastest(m => after(m === 'a' ? 300 : 5, good), ['a', 'b'], { wait: 20 })).model, 'b'));
test('a busy model is replaced at once', async () => { const t = Date.now(); assert.equal((await fastest(m => after(1, m === 'a' ? busy : good), ['a', 'b'], { wait: 5000 })).model, 'b'); assert.ok(Date.now() - t < 500); });
test('if all are busy it says so', async () => assert.rejects(fastest(() => after(1, busy), ['a', 'b', 'a'], { wait: 50, pause: 5 }), /429/));
test('a broken connection counts as busy', async () => assert.equal((await fastest(m => m === 'a' ? Promise.reject(new Error('offline')) : after(1, good), ['a', 'b'])).model, 'b'));
test('a wrong request is not repeated', async () => { let n = 0; await assert.rejects(fastest(() => { n++; return after(1, { ok: false, status: 400 }); }, ['a', 'b'])); assert.equal(n, 1); });

const run = (levels) => { const f = finished(); let i = 0; for (const [loud, ms] of levels) for (let t = 0; t < ms; t += 100, i += 100) if (f(loud, 100)) return i; return null; };
test('the microphone stops after the speaker does', () => { const at = run([[0.003, 500], [0.1, 2000], [0.003, 4000]]); assert.ok(at >= 4000 && at <= 4500, String(at)); });
test('a short pause does not cut the speaker off', () => assert.equal(run([[0.003, 300], [0.1, 1000], [0.003, 1200], [0.1, 1000]]), null));
test('silence alone never stops it', () => assert.equal(run([[0.003, 8000]]), null));
test('it works over steady shop noise', () => assert.ok(run([[0.02, 500], [0.12, 2000], [0.02, 4000]]) > 3500));
