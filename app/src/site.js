// The footer both pages share. It lists the documents the rules really use, so it cannot go out of date.
import { el } from './dom.js';
import { SOURCES, CHECKED_ON } from './journey.js';

const out = { target: '_blank', rel: 'noopener' };
const documents = Object.values(SOURCES).filter((x, i, all) => all.findIndex(y => y.file === x.file) === i);
document.querySelector('.foot').append(
  el('div', {}, el('h2', {}, 'A guide, not a filing service'),
    el('p', {}, 'Bahi Khata prepares mock drafts. It does not file anything, approve anything or replace a CA. A GST officer makes the decision.'),
    el('p', {}, el('a', { href: 'https://www.gst.gov.in', ...out }, 'Official GST portal'))),
  el('div', {}, el('h2', {}, 'Official documents used'),
    el('ul', {}, [...documents, { file: 'notif-05-2026.pdf', name: 'Notification 05/2026-Central Tax' }, { file: 'law-now.txt', name: 'Act and Rules in today\'s wording, from ICAI, November 2025' }].map(x => el('li', {}, el('a', { href: `/sources/${x.file}`, ...out }, x.name.replace(/, section \d+$/, ''))))),
    el('p', {}, `Legal limits last checked on ${CHECKED_ON}.`)),
  el('div', {}, el('h2', {}, 'Your information'),
    el('p', {}, 'Your case stays in this browser tab and disappears when you close it. When AI speech is on, your speech, text and photos go to an outside AI service to be read, and it may use them to improve its products.')),
  el('p', { className: 'made' }, 'Built for EY Techathon 7.0, Problem Statement 3. Not a government or EY website.'));
