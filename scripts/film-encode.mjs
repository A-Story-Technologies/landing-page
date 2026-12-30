/**
 * Encodes the approved film into public/film (design spec §2.3: every file
 * at most 8 MB, audio included) and takes the two posters from its opening.
 *
 * Usage: node scripts/film-encode.mjs [path/to/a-story-demo-video]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const VERSION = "v7.11";
const POSTER_AT = "1.5";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const film = resolve(
  process.argv[2] ?? process.env.FILM_REPO ?? resolve(root, "../a-story-ops/a-story-demo-video"),
);
const out = resolve(root, "public/film");
const tmp = mkdtempSync(join(tmpdir(), "film-"));
const own = resolve(film, "tools/ffmpeg.exe");
const bin = existsSync(own) ? own : "ffmpeg";
const ff = (args) =>
  execFileSync(bin, ["-y", "-v", "error", ...args], { stdio: "inherit", cwd: tmp });

const master = (shape) => resolve(film, `out/A-Story-demo-${VERSION}-${shape}.mp4`);
const JOBS = [
  ["16x9", "a-story-film-1080.mp4", "1920:1080", 1165],
  ["16x9", "a-story-film-720.mp4", "1280:720", 760],
  ["9x16", "a-story-film-v-1080.mp4", "1080:1920", 1165],
  ["9x16", "a-story-film-v-720.mp4", "720:1280", 760],
];
for (const [shape, name, size, kbps] of JOBS) {
  const video = [
    "-i", master(shape), "-vf", `fps=30,scale=${size}:flags=lanczos`,
    "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-b:v", `${kbps}k`, "-threads", "3", "-passlogfile", name,
  ];
  ff([...video, "-pass", "1", "-an", "-f", "null", "-"]);
  const file = resolve(out, name);
  ff([...video, "-pass", "2", "-c:a", "aac", "-b:a", "96k", "-ac", "2", "-movflags", "+faststart", file]);
  const mb = statSync(file).size / 1e6;
  console.log(`${name}  ${mb.toFixed(2)} MB`);
  if (mb > 8) throw new Error(`${name} is over 8 MB`);
}
for (const [shape, name, width] of [
  ["16x9", "poster-16x9.webp", 1600],
  ["16x9", "poster-16x9-960.webp", 960],
  ["9x16", "poster-9x16.webp", 720],
]) {
  const png = join(tmp, `${name}.png`);
  ff(["-ss", POSTER_AT, "-i", master(shape), "-frames:v", "1", png]);
  await sharp(png).resize({ width }).webp({ quality: 82 }).toFile(resolve(out, name));
}
