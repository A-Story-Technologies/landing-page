/* First screen with normal motion, 0.3 s to 3 s: first.mjs <path> <out.jpg> */
import { chromium } from 'playwright'; import sharp from 'sharp';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:4290' + process.argv[2], { waitUntil: 'load' }); const s = [];
for (const t of [300, 700, 2000]) { await p.waitForTimeout(t); s.push(await sharp(await p.screenshot()).resize({ width: 640 }).toBuffer()); }
await sharp({ create: { width: 1930, height: 400, channels: 3, background: '#777' } }).composite(s.map((input, i) => ({ input, left: i * 645, top: 0 }))).jpeg().toFile(process.argv[3]);
console.log(await p.$$eval('img', a => a.filter(i => i.getBoundingClientRect().top < 900 && !i.naturalWidth).map(i => i.src))); await b.close();
