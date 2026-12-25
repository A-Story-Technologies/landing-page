/**
 * The cookie question and the visit records in a real browser, against a
 * build. Database calls are answered here, so nothing reaches Supabase.
 *
 *   VITE_SUPABASE_URL=http://localhost:4599 VITE_SUPABASE_ANON_KEY=fixture npm run build
 *   node qa/serve-dist.mjs dist 5301
 *   node qa/visits/browser.mjs [--base http://localhost:5301] [--shots <folder>]
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const arg = (name, fallback) => {
    const i = process.argv.indexOf('--' + name);
    return i > -1 ? process.argv[i + 1] : fallback;
};
const base = arg('base', 'http://localhost:5301');
const shots = arg('shots');
const browser = await chromium.launch();

async function open(path, { width = 1280, height = 812, init, status = 201 } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    if (init) await context.addInitScript(init);
    const page = await context.newPage();
    const sent = [], errors = [];
    let requests = 0;
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/rest/v1/site_events', (route) => {
        if (route.request().method() === 'POST') {
            requests++;
            sent.push(...route.request().postDataJSON());
        }
        return route.fulfill({ status, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    });
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(800);
    return { context, page, sent, errors, count: () => requests, prompt: page.getByRole('region', { name: 'A question about one cookie' }) };
}
const shoot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
const cookies = async (context) => (await context.cookies()).filter((c) => c.name === 'as_visitor');

for (const width of [1280, 375]) {
    const s = await open('/', { width });
    await s.prompt.waitFor();
    assert.equal((await cookies(s.context)).length, 0);
    assert.equal(await s.page.evaluate(() => localStorage.length), 0);
    await shoot(s.page, `prompt-${width}`);
    const [yes, no] = await Promise.all(['Yes, that’s fine', 'No, thanks'].map((name) => s.prompt.getByRole('button', { name }).boundingBox()));
    assert(yes.height >= 44 && yes.y === no.y && Math.abs(yes.width - no.width) < 1, 'two equal buttons on one row');
    const [card, start] = await Promise.all([s.prompt.boundingBox(), s.page.locator('main a[href^="/get-the-app"]').first().boundingBox()]);
    const apart = card.x >= start.x + start.width || card.y >= start.y + start.height;
    assert(apart, 'the opening’s own button is not covered');
    assert(await s.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');

    if (width === 375) {
        const bar = s.page.locator('[data-sticky-start]');
        for (let y = 900; (await bar.getAttribute('data-shown')) !== 'true' && y < 9000; y += 600) {
            await s.page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
            await s.page.waitForTimeout(300);
        }
        assert.equal(await bar.getAttribute('data-shown'), 'true');
        await s.page.waitForTimeout(500);
        const [raised, foot] = await Promise.all([s.prompt.boundingBox(), bar.boundingBox()]);
        assert(raised.y + raised.height <= foot.y, `prompt ends at ${raised.y + raised.height}, start bar begins at ${foot.y}`);
        await shoot(s.page, 'prompt-375-with-start-bar');
        await s.page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    }

    /* By keyboard: skip link, the cookie link, yes, no. */
    await s.page.reload();
    await s.prompt.waitFor();
    for (let i = 0; i < 4; i++) await s.page.keyboard.press('Tab');
    assert.equal(await s.page.evaluate(() => document.activeElement.textContent), 'No, thanks');
    await s.page.keyboard.press('Shift+Tab');
    await s.page.keyboard.press('Enter');
    await s.prompt.waitFor({ state: 'detached' });
    const [cookie] = await cookies(s.context);
    assert(cookie.secure && cookie.sameSite === 'Lax' && cookie.path === '/');

    /* The choice on the privacy page, and taking it back. */
    await s.page.goto(base + '/privacy/#s17', { waitUntil: 'load' });
    const remove = s.page.getByRole('button', { name: 'Remove the cookie' });
    await remove.scrollIntoViewIfNeeded();
    await s.page.waitForTimeout(500);
    await shoot(s.page, `privacy-${width}`);
    await remove.click();
    await s.page.getByText('You said no, so there is no cookie.').waitFor();
    assert.equal((await cookies(s.context)).length, 0);
    assert.equal(await s.prompt.count(), 0);
    await s.page.waitForTimeout(3500);
    const seen = s.sent.find((e) => e.path === '/privacy' && e.event === 'page_view');
    assert.equal(seen.visitor_id, cookie.value);
    assert.deepEqual(s.errors, []);
    await s.context.close();
}

{ /* Old addresses count once, where they land; private pages not at all. */
    const s = await open('/founding?utm_source=test');
    await s.page.waitForTimeout(3500);
    assert.deepEqual(s.sent.map((e) => [e.event, e.path, e.source]), [['page_view', '/pricing', 'test']]);
    await s.context.close();
    for (const path of ['/p/rosa', '/contribute/rosa', '/l?m=a&k=b', '/join', '/__design/a-story-home-vnext']) {
        const p = await open(path);
        await p.page.waitForTimeout(3500);
        assert.equal(p.count(), 0, path);
        assert.equal(await p.prompt.count(), 0, path);
        await p.context.close();
    }
}
{ /* Global Privacy Control: not asked, counted without a cookie. */
    const s = await open('/privacy/', { init: () => Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true }) });
    assert.equal(await s.prompt.count(), 0);
    await s.page.getByText('Your browser asks sites not to track you').waitFor();
    assert.equal((await cookies(s.context)).length, 0);
    await s.context.close();
}
{ /* No table: one try, then quiet, and the page carries on. */
    const s = await open('/', { status: 404 });
    await s.page.waitForTimeout(3500);
    await s.page.evaluate(() => document.querySelector('footer a[href="/compare"]').click());
    await s.page.waitForURL('**/compare');
    await s.page.waitForTimeout(3500);
    assert.equal(s.count(), 1);
    assert.deepEqual(s.errors, []);
    await s.context.close();
}
await browser.close();
console.log('PASS: prompt, keyboard, cookie, privacy page, start bar at 375, old and private addresses, GPC, missing table.');
