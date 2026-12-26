/* What a slow phone shows, second by second: frames.mjs <path> <out.jpg> [base] */
import { chromium } from 'playwright'; import sharp from 'sharp';
const [path, out, base = 'http://127.0.0.1:4290'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const c = await p.context().newCDPSession(p);
await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 93750 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const shots = []; await c.send('Page.startScreencast', { format: 'jpeg', quality: 50 }); const t0 = Date.now();
c.on('Page.screencastFrame', async f => { shots.push([Date.now() - t0, Buffer.from(f.data, 'base64')]); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1500); await b.close();
const pick = [...Array(10)].map((_, i) => shots.filter(s => s[0] <= (i + 1) * 1000).at(-1)).filter(Boolean);
console.log(path, shots.map(s => s[0]).join(' '));
await sharp({ create: { width: pick.length * 200, height: 420, channels: 3, background: '#777' } }).composite(await Promise.all(pick.map(async (s, i) => ({ left: i * 200, top: 0, input: await sharp(s[1]).resize({ width: 194, height: 420, fit: 'contain' }).toBuffer() })))).jpeg().toFile(out);
