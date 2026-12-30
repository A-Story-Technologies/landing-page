/**
 * The waitlist in a real browser (30 December 2026).
 *
 *   node scripts/qa/waitlist-form.mjs --base http://127.0.0.1:4180
 *
 * Every answer from the server is played by this script unless --real is
 * given, so nothing is saved. With --real the build must point at a local
 * test database; it refuses astoryapp.com, where a sign-up is a real one.
 */
import { chromium } from 'playwright';
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] ?? true : null; };
const base = arg('base') || 'http://127.0.0.1:4180';
const real = process.argv.includes('--real');
if (real && /astoryapp\.com/.test(base)) throw new Error('--real is for a local test database only');
let bad = 0;
const check = (name, ok, detail = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + detail}`); };
const browser = await chromium.launch();
const open = async (path, { width = 1440, height = 900, reply = { status: 200, body: { ok: true } }, delay = 0 } = {}) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const sent = [], errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    if (!real) await page.route('**/functions/v1/waitlist', async (r) => {
        if (r.request().method() === 'OPTIONS') return r.continue();
        sent.push(JSON.parse(r.request().postData()));
        await new Promise((ok) => setTimeout(ok, delay));
        const answer = typeof reply === 'function' ? reply(sent.length) : reply;
        if (answer === 'abort') return r.abort();
        return r.fulfill({ status: answer.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(answer.body) });
    });
    await page.goto(base + path, { waitUntil: 'load' });
    await page.locator('form[aria-label="Join the waitlist"], form[aria-label="Leave the waitlist"]').first().waitFor();
    await page.waitForTimeout(500);
    return { page, sent, errors, close: () => context.close() };
};
const F = (p) => p.locator('form[aria-label="Join the waitlist"]');
const send = (p) => F(p).getByRole('button', { name: /Join the waitlist/ }).click();
const name = (p) => F(p).locator('[name="given-name"]'), email = (p) => F(p).locator('[name="email"]'), tel = (p) => F(p).locator('[name="tel"]');
const jobs = [];
const test = (title, fn) => jobs.push(fn().catch((e) => check(title, false, e.message.split('\n')[0])));

for (const width of [1440, 390]) test(`form at ${width}`, async () => {
    const t = await open('/waitlist/', { width });
    const { page, sent } = t;
    check(`${width}: both boxes start unticked`, !(await page.locator('[name="by-email"]').isChecked()) && !(await page.locator('[name="by-text"]').isChecked()));
    await send(page);
    check(`${width}: empty form explains itself and focuses the name`, (await F(page).locator('.error').count()) === 3 && (await page.evaluate(() => document.activeElement.name)) === 'given-name');
    await name(page).fill('Test'); await email(page).fill('ruth@nowhere'); await page.locator('[name="by-email"]').check(); await send(page);
    check(`${width}: wrong email is named and focused`, /name@example/.test(await F(page).locator('.error').innerText()) && (await page.evaluate(() => document.activeElement.name)) === 'email');
    await email(page).fill('form-test@example.com'); await page.locator('[name="by-text"]').check(); await send(page);
    check(`${width}: a text needs a number`, /Add a mobile number/.test(await F(page).locator('.error').innerText()));
    await tel(page).fill('123'); await send(page);
    check(`${width}: a bad number is named`, /check the mobile number/.test(await F(page).locator('.error').innerText()));
    await page.locator('[name="by-text"]').uncheck(); await tel(page).fill('217 555 0143'); await send(page);
    check(`${width}: a number needs its yes`, /Tick the text box/.test(await F(page).locator('.error').innerText()));
    await tel(page).fill('');
    check(`${width}: nothing was sent while it was wrong`, sent.length === 0);
    await page.waitForTimeout(1200); await send(page);
    const done = page.locator('[data-done]'); await done.waitFor({ timeout: real ? 24000 : 8000 });
    check(`${width}: success names the person, no phone needed`, /You’re on the list, Test\./.test(await done.innerText()));
    check(`${width}: focus moves to the success`, await page.evaluate(() => document.activeElement.hasAttribute('data-done')));
    if (!real) check(`${width}: what was sent`, sent.length === 1 && sent[0].emailWording === 'Email me when A Story is ready.' && !sent[0].textWording && !sent[0].phone && sent[0].source === 'waitlist' && sent[0].took >= 1500, JSON.stringify(sent));
    /* Leave the page and come back: no second send, a clean form. */
    await page.getByRole('link', { name: 'Take me off the list' }).first().click(); await page.waitForURL(/leave/);
    await page.goBack(); await F(page).waitFor();
    check(`${width}: back button shows the form again and sends nothing`, sent.length <= 1);
    check(`${width}: no page errors`, t.errors.length === 0, t.errors.join());
    await t.close();
});

test('keyboard only', async () => {
    const t = await open('/waitlist/'); const { page } = t; const k = page.keyboard;
    await name(page).focus(); await k.type('Ann'); await k.press('Tab'); await k.type('form-keys@example.com');
    await k.press('Tab'); await k.type('(217) 555-0143'); await k.press('Tab'); await k.press('ArrowDown');
    await k.press('Tab'); await k.press('Space'); await k.press('Tab'); await k.press('Space');
    const at = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return { name: document.activeElement.name, ring: s.outlineStyle !== 'none' || s.boxShadow !== 'none' }; });
    check('keyboard: reaches both boxes with a visible ring', at.name === 'by-text' && at.ring, JSON.stringify(at));
    await page.waitForTimeout(1300); await k.press('Tab');
    check('keyboard: the hidden box is skipped, the button is next', /Join the waitlist/.test(await page.evaluate(() => document.activeElement.textContent)));
    await k.press('Enter'); await page.locator('[data-done]').waitFor({ timeout: real ? 24000 : 8000 });
    check('keyboard: sent, and it says email and text', /email form-keys@example\.com and text \(217\) 555-0143/.test((await page.locator('.done').innerText()).replace(/\s+/g, ' ')), await page.locator('.done').innerText());
    if (!real) check('keyboard: both exact sentences go with it', t.sent[0].textWording === 'Text me when A Story is ready. Message and data rates may apply. Reply STOP to opt out.' && t.sent[0].phone === '(217) 555-0143' && !!t.sent[0].reason, JSON.stringify(t.sent[0]));
    await t.close();
});

const fillIn = async (page) => { await name(page).fill('Test'); await email(page).fill('form-more@example.com'); await page.locator('[name="by-email"]').check(); await page.waitForTimeout(1600); };
for (const [path, source] of [['/', 'home'], ['/still-time/', 'memorial-guest']]) test(source, async () => {
    const t = await open(path, { width: 390 }); await F(t.page).scrollIntoViewIfNeeded(); await fillIn(t.page); await send(t.page);
    await t.page.locator('[data-done]').waitFor({ timeout: real ? 24000 : 8000 });
    if (!real) check(`${path} records the source ${source}`, t.sent[0].source === source, JSON.stringify(t.sent));
    else check(`${path} sends`, true);
    await t.close();
});
if (!real) {
    test('slow', async () => {
        const t = await open('/waitlist/', { delay: 3000 }); await fillIn(t.page); await send(t.page);
        const b = F(t.page).locator('button[type=submit]');
        check('slow: the button says Sending and cannot be pressed twice', /Sending/.test(await b.innerText()) && (await b.isDisabled()));
        await t.page.locator('[data-done]').waitFor({ timeout: 9000 }); check('slow: one sign-up', t.sent.length === 1); await t.close();
    });
    test('failure', async () => {
        const t = await open('/waitlist/', { reply: (n) => (n === 1 ? 'abort' : n === 2 ? { status: 429, body: { ok: false, error: 'busy' } } : { status: 200, body: { ok: true } }) });
        await fillIn(t.page); await send(t.page); const e = F(t.page).locator('[data-form-error]'); await e.waitFor();
        check('no connection: says so and keeps the answers', /did not go through/.test(await e.innerText()) && (await email(t.page).inputValue()) === 'form-more@example.com');
        await send(t.page); await t.page.waitForTimeout(400);
        check('too many: says to try again in an hour', /in an hour/.test(await e.innerText()));
        await send(t.page); await t.page.locator('[data-done]').waitFor({ timeout: real ? 24000 : 8000 }); check('a later try goes through', true); await t.close();
    });
}
test('leave', async () => {
    const t = await open('/waitlist/leave/', { width: 390 }); const b = t.page.getByRole('button', { name: /Take me off the list/ });
    await b.click(); check('leave: an empty email is explained', (await t.page.locator('.error').count()) === 1);
    await t.page.locator('[name="email"]').fill('form-test@example.com'); await b.click();
    await t.page.getByRole('heading', { name: 'Done.' }).waitFor({ timeout: real ? 24000 : 8000 }); check('leave: says it is done', true); await t.close();
});
await Promise.all(jobs);
await browser.close();
console.log(bad ? `${bad} FAILED` : 'ALL PASS');
process.exit(bad ? 1 : 0);
