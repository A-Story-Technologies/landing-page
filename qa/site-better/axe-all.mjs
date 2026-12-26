/* axe (WCAG 2.1 A/AA) on every page at 390 and 1440: --base <url> */
import { chromium } from 'playwright'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const i = process.argv.indexOf('--base'), base = i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:4290';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const q = '/,/how-it-works/,/for-families/,/get-the-app/,/samples/,/pricing/,/our-story/,/questions/,/compare/,/your-story/,/care-communities/,/organizations/,/programs/,/contact/,/guides/,/join/,/start/,/thanks/,/privacy/,/terms/'.split(',').flatMap(p => [[p, 390, 844], [p, 1440, 900]]);
const b = await chromium.launch(); let bad = 0; const n = q.length;
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [path, width, height] = q.shift(); const c = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce', bypassCSP: true }); const p = await c.newPage();
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(500); await p.evaluate(axe);
  const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(x => `${x.id} (${x.nodes.length}) ${x.nodes[0].target}`));
  if (v.length) { bad++; console.log(path, width, v); } await c.close(); } }));
await b.close(); console.log(`${n - bad} of ${n} page views have no violation`); process.exit(bad ? 1 : 0);
