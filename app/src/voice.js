// Picks the most natural voice this device has. Edge calls them "Natural", Chrome's own are "Google".
const RANK = [/natural|neural/i, /online/i, /google/i, /enhanced|premium|siri/i];
export function bestVoice(voices, lang) {
  const fits = voices.filter(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const score = (v) => { const i = RANK.findIndex(r => r.test(v.name)); return i < 0 ? RANK.length : i; };
  return fits.sort((a, b) => score(a) - score(b))[0] || null;
}
