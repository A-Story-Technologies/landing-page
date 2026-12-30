/** Reads every built page: words that must not appear, and in-site links that go nowhere.
 *  NAMES='First|Second' node scripts/qa/words-and-links.mjs   (after a build; NAMES: people who must not be named, kept out of this public file) */
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { routes, privateRoutes, redirects, staticPages } from '../site-routes.mjs';
const paths = [...routes, ...staticPages, ...privateRoutes.map((r) => r.path)];
const BAD = [/get the iphone app/i, /ask for an invite/i, /private beta/i, /by invite/i, /download on/i, /pre-?order/i, /get-the-app/, /\blegacy\b/i, /\bmemoir/i, /immigrant/i, ...(process.env.NAMES ? [new RegExp(`\\b(${process.env.NAMES})\\b`, 'i')] : []), /reserve your/i, /\$1\b/];
const browser = await chromium.launch();
let bad = 0;
await Promise.all([0, 1, 2, 3].map(async (n) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    for (let i = n; i < paths.length; i += 4) {
        const file = `dist${paths[i] === '/' ? '' : paths[i]}/index.html`;
        await page.setContent(readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>|<link[^>]*>/g, ''));
        const { text, links } = await page.evaluate(() => ({ text: document.body.textContent + ' ' + [...document.querySelectorAll('meta[content],[alt],[aria-label]')].map((e) => e.content || e.alt || e.ariaLabel).join(' '), links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')) }));
        for (const w of BAD) { const m = text.match(w); if (m) { bad++; console.log(`WORD  ${paths[i]}  ${text.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\s+/g, ' ')}`); } }
        for (const l of new Set(links)) {
            if (!l.startsWith('/')) continue;
            const p = l.split(/[?#]/)[0].replace(/\/$/, '');
            if (Object.hasOwn(redirects, p) || !(existsSync(`dist${p}/index.html`) || (/\.\w+$/.test(p) && existsSync(`dist${p}`)))) { bad++; console.log(`LINK  ${paths[i]}  ${l}`); }
            const id = l.split('#')[1];
            if (id && p !== '/samples' && !new RegExp(`id="${id}"`).test(readFileSync(`dist${p}/index.html`, 'utf8'))) { bad++; console.log(`ANCHOR  ${paths[i]}  ${l}`); }
        }
    }
}));
await browser.close();
console.log(bad ? `${bad} problem(s)` : `ALL PASS: ${paths.length} pages`);
process.exit(bad ? 1 : 0);
