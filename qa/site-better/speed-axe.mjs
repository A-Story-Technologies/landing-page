/* Slow-phone LCP/CLS/bytes and axe for the main pages: --base <url> */
import { chromium } from 'playwright'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const i = process.argv.indexOf('--base'), base = i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:4290';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const b = await chromium.launch();
for (const path of ['/', '/get-the-app/', '/how-it-works/', '/samples/', '/pricing/', '/our-story/']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
  const p = await ctx.newPage(); const c = await ctx.newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => { window.__l = 0; window.__c = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__l = e.startTime; window.__e = (e.url || e.element?.textContent || '').slice(0, 90); } }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__c += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(base + path, { waitUntil: 'load', timeout: 40000 }).catch(() => {}); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => ({ lcp: Math.round(window.__l), el: window.__e, cls: +window.__c.toFixed(3), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime), load: Math.round(performance.timing.loadEventEnd - performance.timing.navigationStart) }));
  await c.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await p.evaluate(axe);
  const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(x => `${x.id}(${x.impact},${x.nodes.length}) ${x.nodes[0].target}`));
  console.log(path, JSON.stringify(m), v); await ctx.close();
}
await b.close();
