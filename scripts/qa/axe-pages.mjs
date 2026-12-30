/** axe on the pages the waitlist changed, with the form in each state. --base <url> */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const i = process.argv.indexOf('--base'); const base = i > -1 ? process.argv[i + 1] : 'http://127.0.0.1:4180';
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const b = await chromium.launch(); let bad = 0;
await Promise.all(['/', '/waitlist/', '/waitlist/leave/', '/still-time/', '/pricing/', '/privacy/', '/questions/', '/for-families/'].flatMap((p) => [1440, 390].map(async (width) => {
    const page = await (await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', bypassCSP: true })).newPage();
    await page.goto(base + p); await page.waitForTimeout(1200);
    const form = page.locator('form[aria-label="Join the waitlist"] button[type=submit]');
    for (const state of (await form.count()) ? ['open', 'errors'] : ['open']) {
        if (state === 'errors') { await form.click(); await page.waitForTimeout(300); }
        await page.evaluate(axe);
        const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`));
        bad += v.length; console.log(v.length ? 'FAIL' : 'PASS', p, width, state, v.join('\n   '));
    }
})));
await b.close(); process.exit(bad ? 1 : 0);
