/* The app's own screens, cut from the App Store set (its phone frame kept, its
   poster background dropped), into public/app-dec/<name>.webp.
     node scripts/app-screens.mjs "<folder with the 6.9in PNGs>"
   Source of the set: phone-app scripts/store/raw.mjs + compose.mjs, 25 Dec 2026. */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
const dir = process.argv[2];
const SET = { talk: "1-talk", call: "2-call-rose", memory: "3-memory", home: "4-home-jamie", family: "5-family", memories: "6-memories", book: "7-book" };
const [w, h] = [972, 2084];
mkdirSync("public/app-dec", { recursive: true });
const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="150" fill="#fff"/></svg>`);
for (const [name, file] of Object.entries(SET)) {
  const cut = await sharp(`${dir}/${file}.png`).extract({ left: 174, top: 736, width: w, height: h }).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  for (const width of [420, 720]) await sharp(cut).resize({ width }).webp({ quality: 84 }).toFile(`public/app-dec/${name}-${width}.webp`);
}
writeFileSync("public/app-dec/SOURCES.md", `# App screens, December 2026\n\nReal screens of the A Story iPhone app (web build of phone-app, branch \`review/december-feedback\`), with its sample family, the Millers. Cut from \`A Story/Media/App Store/assets 1.1.1 (2026-12-25)/6.9in-1320x2868\` by \`scripts/app-screens.mjs\`. The phone frame belongs to that set. Nothing on a screen is drawn.\n`);
