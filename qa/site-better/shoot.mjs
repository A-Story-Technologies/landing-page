/* Every public page, laptop and phone: a first-screen shot, a full-page shot
   and measurements (overflow, small text, small targets, console errors,
   bytes). node qa/site-better/shoot.mjs --base <url> --out <dir> [--pages /,/x] */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const base = arg('base', 'http://127.0.0.1:4290'), out = arg('out');
const pages = arg('pages', '/,/how-it-works/,/for-families/,/get-the-app/,/samples/,/pricing/,/our-story/,/questions/,/compare/,/your-story/,/care-communities/,/organizations/,/programs/,/contact/,/guides/,/join/,/start/,/thanks/,/privacy/,/terms/').split(',');
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const rows = [];
for (const [name, w, h] of [['laptop', 1440, 900], ['phone', 390, 844]]) {
  const queue = [...pages];
  await Promise.all([0, 1, 2].map(async () => {
    while (queue.length) {
      const path = queue.shift();
      const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: 1, isMobile: name === 'phone', hasTouch: name === 'phone' });
      const p = await ctx.newPage(); let bytes = 0; const errs = [];
      p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 160)));
      p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
      p.on('requestfinished', async r => { try { bytes += (await r.sizes()).responseBodySize; } catch { /* closed */ } });
      await p.goto(base + path, { waitUntil: 'load' }).catch(e => errs.push(String(e).slice(0, 100)));
      await p.waitForTimeout(700);
      const slug = (path.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home') + '-' + name;
      await p.screenshot({ path: `${out}/${slug}-first.jpg`, type: 'jpeg', quality: 70 });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += h) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
      if (path !== '/samples/') await p.screenshot({ path: `${out}/${slug}-full.jpg`, type: 'jpeg', quality: 50, fullPage: true });
      const m = await p.evaluate(() => {
        const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== 'hidden' && s.opacity !== '0'; };
        const small = new Set();
        for (const e of document.querySelectorAll('main *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim().length > 3) && vis(e) && parseFloat(getComputedStyle(e).fontSize) < 14) small.add(e.textContent.trim().slice(0, 40) + '@' + getComputedStyle(e).fontSize);
        const tap = [...document.querySelectorAll('a,button')].filter(e => vis(e) && e.getBoundingClientRect().height < 24).map(e => e.textContent.trim().slice(0, 30));
        return { overflow: document.documentElement.scrollWidth - innerWidth, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), h1: document.querySelectorAll('h1').length, noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length, small: [...small].slice(0, 6), nSmall: small.size, tap: tap.length };
      });
      rows.push({ path, name, kb: Math.round(bytes / 1024), errs: [...new Set(errs)], ...m });
      await ctx.close();
    }
  }));
}
await b.close();
rows.sort((a, z) => a.path.localeCompare(z.path));
writeFileSync(`${out}/measures.json`, JSON.stringify(rows, null, 1));
for (const r of rows) console.log(r.path, r.name, `${r.kb}KB ${r.screens}scr of=${r.overflow} h1=${r.h1} noAlt=${r.noAlt} small=${r.nSmall} tap<24=${r.tap}`, r.errs.length ? r.errs : '');
