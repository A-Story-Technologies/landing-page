// The Ask A Story code at /samples: it is printed once on the contents and once on the last page of
// every book, opens a page about the person with the A Story button (ask, talk, add a memory), and every answer shows the memories it came from. Laptop and phone.
//   node scripts/qa/samples-ask.mjs [http://localhost:5179/samples/] [--shots dir]
import { chromium } from 'playwright';
import path from 'node:path';

const args = process.argv.slice(2);
const url = args.find(a => /^https?:/.test(a)) || 'http://localhost:5179/samples/';
const shots = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : '';
const bad = [], browser = await chromium.launch();
const only = args.includes('--size') ? args[args.indexOf('--size') + 1] : '';
for (const [size, opt] of [['laptop', { viewport: { width: 1440, height: 900 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]].filter(x => !only || x[0] === only)) {
  const page = await (await browser.newContext({ ...opt, reducedMotion: 'reduce' })).newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror', e => bad.push(`${size}: ${e.message}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__samples && document.querySelector('.face, .flow'));
  for (const book of ['carolyn', 'raymond', 'tom']) {
    const no = m => bad.push(`${book} ${size}: ${m}`);
    await page.evaluate(b => window.__samples.useBook(b), book);
    await page.waitForTimeout(300);
    const spots = await page.evaluate(phone => {
      const S = window.__samples, list = (phone && S.phone()) || S.faces();
      const has = list.map((f, i) => (f.html.match(/data-scan="ask"/g) || []).length ? { i, t: f.t, n: f.html.match(/data-scan="ask"/g).length } : null).filter(Boolean);
      return { has, phone: !!(phone && S.phone()), single: !document.querySelector('.book') };
    }, size === 'phone');
    if (spots.has.length !== 2 || spots.has.some(s => s.n !== 1) || spots.has[0].t !== 'Contents') no(`the code is on ${JSON.stringify(spots.has)}, want the contents and the last page`);
    for (const [k, s] of spots.has.entries()) {
      // the slider counts screens in a phone book of its own, and spreads everywhere else
      let code = null;
      for (let v = spots.phone ? s.i : Math.ceil(s.i / 2), tries = 0; !code && tries < 8 && v >= 0; v--, tries++) {
        await page.evaluate(v => { const r = document.getElementById('scrubR'); r.value = v; r.dispatchEvent(new Event('input')); }, v);
        if (spots.single && !spots.phone) { await page.getByRole('button', { name: /Turn page|Next/ }).first().click(); await page.waitForTimeout(400); }   // the older design: the slider stops on left pages
        await page.waitForTimeout(spots.single ? 250 : 900);
        // the code a finger would reach: closed pages keep theirs underneath
        const at = await page.evaluate(() => [...document.querySelectorAll('.qrbtn[data-scan="ask"]')].findIndex(e => {
          if (getComputedStyle(e).visibility === 'hidden') return false;
          e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return h && h.closest('.qrbtn') === e; }));
        if (at >= 0) code = page.locator('.qrbtn[data-scan="ask"]').nth(at);
      }
      if (!code) { no(`the code on "${s.t}" cannot be reached`); continue; }
      if (shots) await page.screenshot({ path: path.join(shots, `ask-${book}-${size}-${k ? 'last' : 'contents'}.png`) });
      await code.click({ timeout: 4000 }).catch(e => no(`the code on "${s.t}" cannot be pressed: ${e.message.split('\n')[0]}`));
      const go = page.locator('#scan .ab-go');
      if (!(await go.isVisible())) { no(`the code on "${s.t}" does not open the page about ${book}`); continue; }
      const box = await page.locator('#scan .phone').boundingBox(), by = await page.locator('#scan .ask-by').boundingBox(), dock = await page.locator('#scan .ab-dock').boundingBox();
      if (size === 'phone' ? box.width !== opt.viewport.width || box.height !== opt.viewport.height : box.width > 400) no(`the page is ${box.width}x${box.height}, want a phone's screen`);
      if (by.y + by.height > dock.y) no('the A covers the summary');
      if (k) { await page.keyboard.press('Escape'); continue; }
      const shot = n => shots ? page.screenshot({ path: path.join(shots, `ask-${book}-${size}-${n}.png`) }) : null;
      await shot('about'); await go.click(); await page.waitForTimeout(350); await shot('choices');
      const choices = page.locator('#abRows .ab-row');
      if ((await choices.count()) !== 3) no('the button does not offer three choices');
      const lastRow = await choices.last().boundingBox();
      if (lastRow.y + lastRow.height > (await go.boundingBox()).y) no('the A covers the third choice');
      const lead = await page.locator('#scan h2').innerText();
      for (const c of ['talk', 'add']) {
        await page.locator(`#abRows [data-go="${c}"]`).click(); await shot(c);
        const eg = page.locator('#scan .aitem');
        if ((await eg.count()) !== 1) no(`${c} shows no example memory`); else { await eg.click(); await page.locator('#scan .ph-back').click(); }
        await page.locator('#scan .ph-back').click();
        if ((await page.locator('#scan h2').innerText()) !== lead) no(`${c}: back does not return to the page about them`);
        await go.click();
      }
      await page.locator('#abRows [data-go="ask"]').click(); await shot('questions');
      const n = await page.locator('#scan .ask-q').count();
      let none = 0;
      for (let i = 0; i < n; i++) {
        await page.locator(`#scan .ask-q[data-ask="${i}"]`).click();
        const from = page.locator('#scan .aitem'), c = await from.count();
        if (shots && (i === 0 || i === n - 1)) await page.screenshot({ path: path.join(shots, `ask-${book}-${size}-answer${i}.png`) });
        if (!c) { none++; if (!/hasn’t recorded/.test(await page.locator('#scan .ask-a').innerText())) no(`question ${i + 1} shows no memories`); }
        else {
          const title = await from.first().locator('.t').innerText();
          await from.first().click();
          if ((await page.locator('#scan h2').innerText()) !== title) no(`question ${i + 1} does not open its memory`);
          await page.locator('#scan .ph-back').click();
          if ((await page.locator('#scan .aitem').count()) !== c) no(`question ${i + 1}: back does not return to the answer`);
        }
        await page.locator('#scan .ph-back').click();
      }
      if (none !== 1) no(`${none} questions without an answer, want 1`);
      await page.locator('#scan .ask-all').click();
      if (!(await page.locator('#scan .a-group').count())) no('the list of every memory does not open');
      const small = await page.evaluate(() => [...document.querySelectorAll('#scan .ph-back,#scan button')].filter(b => b.offsetHeight && b.offsetHeight < 44).length);
      if (small) no(`${small} buttons under 44 px tall`);
      await page.locator('#scan .ph-back').click(); await page.locator('#scan .ph-back').click(); await go.click();
      await page.keyboard.press('Escape');
      if (!(await go.isVisible()) || await choices.first().isVisible()) no('Escape does not close the choices first');
      await page.keyboard.press('Escape');
      if (await go.isVisible()) no('Escape does not close the page');
    }
  }
  await page.context().close();
}
await browser.close();
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log(`OK: the Ask A Story code opens each person's page, and ask, talk and add all lead somewhere (${only || 'laptop and phone'})`);
