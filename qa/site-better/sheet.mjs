/* Contact sheet: node qa/site-better/sheet.mjs out.jpg <height> a.jpg b.jpg ... */
import sharp from 'sharp';
const [out, h, ...files] = process.argv.slice(2); const H = +h;
const parts = await Promise.all(files.map(async f => { const b = await sharp(f).resize({ height: H, fit: 'inside' }).toBuffer({ resolveWithObject: true }); return { b: b.data, w: b.info.width }; }));
let x = 0; const comp = parts.map(p => { const c = { input: p.b, left: x, top: 0 }; x += p.w + 12; return c; });
await sharp({ create: { width: x - 12, height: H, channels: 3, background: '#888' } }).composite(comp).jpeg({ quality: 72 }).toFile(out);
