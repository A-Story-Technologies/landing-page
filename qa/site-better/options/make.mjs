/* Two first screens for Daniel to choose from, drawn over the real page
   (its fonts, bar and cloth). node qa/site-better/options/make.mjs */
import { chromium } from 'playwright'; import sharp from 'sharp'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const S = 'C:/Users/nguye/Desktop/A Story/Media/App Store/assets 1.1.1 (2026-12-25)/6.9in-1320x2868/';
const cut = async f => { const w = 972, h = 2084; const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="150" fill="#fff"/></svg>`);
  const b = await sharp(S + f).extract({ left: 174, top: 736, width: w, height: h }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(); return 'data:image/png;base64,' + (await sharp(b).resize({ width: 640 }).png().toBuffer()).toString('base64'); };
const call = await cut('2-call-rose.png'), memory = await cut('3-memory.png');
const b = await chromium.launch();
for (const o of ['A', 'B']) for (const [n, w, h] of [['laptop', 1440, 900], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto('http://127.0.0.1:4290/', { waitUntil: 'networkidle' });
  await p.evaluate(({ o, call, memory }) => {
    document.querySelectorAll('.gf-button').forEach(e => { e.firstChild.textContent = 'Ask for an invite '; });
    const s = document.querySelector('section[aria-labelledby="hero-title"]');
    s.querySelector('h1').innerHTML = 'The AI biographer <em>for families.</em>';
    s.querySelector('.hero-lead').textContent = 'A Story calls your parent on their iPhone, asks about their life, and keeps every answer in their own voice, in a private book the whole family can add to.';
    s.querySelector('.hero-actions a').firstChild.textContent = 'Ask for an invite ';
    s.querySelector('.hero-small').textContent = 'Free. On iPhone, by invite while A Story is in private beta.';
    const d = document.createElement('div'); d.className = 'opt opt' + o;
    d.innerHTML = o === 'A' ? `<img src="${call}">` : `<img class="back" src="${memory}"><img src="${call}">`; s.append(d);
    const c = document.createElement('style'); c.textContent = `
      section[aria-labelledby=hero-title]{align-items:center!important;min-height:calc(100vh - 64px)!important}
      .hero-body{padding:48px 0!important;z-index:2} .hero-body h1{font-size:76px!important;max-width:11ch!important} .hero-lead{max-width:34ch!important}
      .opt{position:absolute;z-index:1} .opt img{width:100%;display:block;filter:drop-shadow(0 26px 34px rgba(20,12,6,.5))}
      .optA{right:4%;top:64px;width:318px} .optB{right:19%;top:56px;width:330px} .optB .back{position:absolute;left:62%;top:74px;width:88%;z-index:-1}
      ${o === 'B' ? `section[aria-labelledby=hero-title]{background:#4A3327 url(/brand/cloth-chocolate.webp)!important;background-size:640px!important} .hero-photo{display:none!important}` : `.hero-photo img{object-position:50% 30%!important} @media(min-width:701px){.hero-photo img{position:absolute;width:130%!important;max-width:none!important;left:-30%}}`}
      @media(max-width:700px){section[aria-labelledby=hero-title]{align-items:flex-start!important;min-height:780px!important}.hero-body{padding:30px 0 0!important}.hero-body h1{font-size:42px!important}.hero-lead{font-size:19px!important}
        .hero-photo::after{background:linear-gradient(#2B2116f0,#2B2116d9 55%,#2B211680)!important}
        .optA,.optB{right:auto;left:50%;margin-left:-125px;top:474px;width:250px} .optB{margin-left:-160px;width:220px}}`;
    document.head.append(c);
  }, { o, call, memory });
  await p.waitForTimeout(400); await p.screenshot({ path: join(here, `${o}-${n}.png`) }); await p.close();
}
await b.close();
