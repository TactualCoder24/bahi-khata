// Copies only the public files into dist/ for Vercel. The server code, the tests and .env are never copied.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
process.chdir(import.meta.dirname);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/sources', { recursive: true });
for (const f of ['index.html', 'app.html', 'style.css', 'landing.css', 'main.js', 'landing.js', 'src']) cpSync(f, `dist/${f}`, { recursive: true });
for (const f of readdirSync('sources').filter(f => f.endsWith('.pdf') || f === 'law-now.txt')) cpSync(`sources/${f}`, `dist/sources/${f}`);
