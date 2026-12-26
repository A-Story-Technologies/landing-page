/**
 * Share images (public/og/*.jpg), set like the site: the chocolate cloth, the
 * current logo, Cormorant Garamond, one photograph or the app's call screen.
 * Drawn in Chromium so the fonts and cloth are the site's own files.
 * `npm run social -- home programs` renders only the named cards.
 */
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { brand, brandSvg } from "./brand-svg.mjs";
import { pages, guides } from "./site-routes.mjs";

/** These three say what the product is, so they show the product. */
const CALL = new Set(["home", "how-it-works", "get-the-app"]);
const all = [
  ...pages,
  ...guides.map((g) => ({ og: g.slug, photo: g.image, phrase: [g.question] })),
];
const only = process.argv.slice(2);
/* Two pages may share one card; the first page listed owns it. */
const list = [...new Map(all.toReversed().map((i) => [i.og, i])).values()].filter(
  (i) => !only.length || only.includes(i.og),
);
const TYPES = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", css: "text/css" };
const esc = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const html = (item) => {
  const long = item.phrase.join(" ").length > 60;
  const [first, ...rest] = item.phrase;
  return `<!doctype html><link rel="stylesheet" href="${FONTS}"><style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;position:relative;background:#3b261b url(http://card.test${CLOTH}) center/620px;color:${brand.ivory}}
  svg{position:absolute;left:64px;top:52px}
  h1{position:absolute;left:64px;top:300px;width:600px;transform:translateY(-50%);font:600 ${long ? 58 : 82}px/1.02 'Cormorant Garamond';letter-spacing:-.01em;text-wrap:balance}
  h1 em{font-style:normal;color:${brand.brass};display:block}
  p{position:absolute;left:66px;bottom:54px;font:400 27px 'EB Garamond';opacity:.85}
  .photo{position:absolute;right:64px;top:64px;width:440px;height:502px;object-fit:cover;border-radius:14px;box-shadow:0 24px 50px #0008}
  .call{position:absolute;right:120px;top:56px;width:330px;filter:drop-shadow(0 24px 34px #0009)}
  </style>${brandSvg({ dark: true, width: 190, height: 60 })}<h1>${esc(first)}${rest.length ? ` <em>${esc(rest.join(" "))}</em>` : ""}</h1><p>astoryapp.com</p>
  <img class="${CALL.has(item.og) ? "call" : "photo"}" src="http://card.test${CALL.has(item.og) ? "/app-dec/call-720.webp" : `/mission/${item.photo}-1200.webp`}">`;
};
const CLOTH = (await readFile("src/pages/site/kit/cloth.ts", "utf8")).match(/CLOTH_CHOCOLATE = `url\("([^"]+)/)[1];
/* The same address index.html loads the site's own type from. */
const FONTS = (await readFile("index.html", "utf8")).match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)[0].replaceAll("&amp;", "&");

await mkdir("public/og", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1200, height: 630 } });
await context.route("http://card.test/**", async (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname);
  await route.fulfill({
    body: await readFile(`public${path}`),
    contentType: TYPES[path.split(".").pop()],
    headers: { "access-control-allow-origin": "*" },
  });
});
await Promise.all(
  [0, 1, 2].map(async () => {
    const page = await context.newPage();
    while (list.length) {
      const item = list.shift();
      await page.setContent(html(item), { waitUntil: "load" });
      const problem = await page.evaluate(async () => {
        await document.fonts.ready;
        const img = document.querySelector("img");
        const h1 = document.querySelector("h1").getBoundingClientRect();
        if (!img.naturalWidth) return "image missing";
        if (![...document.fonts].some((f) => /Cormorant/.test(f.family) && f.status === "loaded")) return "font missing";
        return h1.top < 118 || h1.bottom > 540 ? "text too tall" : "";
      });
      if (problem) throw new Error(`Social card ${item.og}: ${problem}`);
      await page.screenshot({ path: `public/og/${item.og}.jpg`, type: "jpeg", quality: 86 });
    }
  }),
);
await browser.close();
console.log("Rendered the share images.");
