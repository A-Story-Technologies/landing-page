/* Full-page pictures of every public page, desktop and phone.
   node scripts/qa/full-shots.mjs --base https://astoryapp.com --out docs/website-2026-12-29 [--pages /,/x] */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pages as site, guides, staticPages, privateRoutes } from '../site-routes.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const base = arg('base', 'http://127.0.0.1:4173').replace(/\/$/, ''), out = arg('out');
const all = [...site.map((p) => p.path), ...guides.map((g) => '/guides/' + g.slug), ...staticPages, ...privateRoutes.map((r) => r.visit ?? r.path)];
const list = arg('pages') ? arg('pages').split(',') : all;
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const jobs = list.flatMap((p) => [['desktop', 1440, 900, p], ['phone', 390, 844, p]]);
const rows = [];
await Promise.all([0, 1, 2, 3, 4].map(async () => {
  for (let j; (j = jobs.shift()); ) {
    const [name, w, h, path] = j;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', isMobile: name === 'phone', hasTouch: name === 'phone' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
    const [bare, q] = path.split('?');
    const res = await p.goto(base + bare.replace(/\/?$/, '/') + (q ? '?' + q : ''), { waitUntil: 'load', timeout: 45000 }).catch((e) => { errs.push(String(e).slice(0, 120)); });
    await p.waitForTimeout(700);
    for (let y = 0, H = 1; y < H && y < 40000; y += h) { H = await p.evaluate((v) => { scrollTo(0, v); return document.documentElement.scrollHeight; }, y).catch(() => 0); await p.waitForTimeout(60); }
    await p.evaluate(() => scrollTo(0, 0)).catch(() => {}); await p.waitForTimeout(250);
    const slug = (bare.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home') + '-' + name;
    await p.screenshot({ path: `${out}/${slug}.jpg`, type: 'jpeg', quality: 55, fullPage: true }).catch((e) => errs.push('shot ' + String(e).slice(0, 100)));
    const of = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => null);
    rows.push({ path, name, status: res?.status(), url: p.url(), overflow: of, errs });
    await ctx.close();
  }
}));
await b.close();
rows.sort((a, z) => a.path.localeCompare(z.path));
writeFileSync(`${out}/pages.json`, JSON.stringify(rows, null, 1));
for (const r of rows) console.log(r.status, r.path, r.name, 'overflow=' + r.overflow, r.errs.length ? r.errs : '', r.url.startsWith(base) ? '' : '-> ' + r.url);
