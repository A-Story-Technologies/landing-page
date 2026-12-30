/* Cuts a full-page shot into columns so it can be read: slices.mjs in.jpg out.jpg colHeight scale */
import sharp from 'sharp';
const [i, o, ch, sc] = process.argv.slice(2); const m = await sharp(i).metadata(); const c = Math.ceil(m.height / +ch), w = Math.round(m.width * +sc), h = Math.ceil(+ch * +sc) + 4;
const comp = await Promise.all([...Array(c)].map(async (_, k) => ({ left: k * (w + 10), top: 0, input: await sharp(i).extract({ left: 0, top: k * +ch, width: m.width, height: Math.min(+ch, m.height - k * +ch) }).resize({ width: w }).toBuffer() })));
await sharp({ create: { width: c * (w + 10), height: h, channels: 3, background: '#777' } }).composite(comp).jpeg({ quality: 72 }).toFile(o);
