#!/usr/bin/env node
// Draw the code-less photo cards (packages/qr/src/photoCards.ts), both looks
// in all three shapes, through the shipped resvg + Fraunces path, with and
// without a photo and a logo, and write a contact sheet.
//
//   node .claude/skills/render-card/photo-cards.mjs [--banner file.jpg] [--logo file.png]
//        [--name "..."] [--focus x,y] [--out dir]
//
// Build the package first: pnpm --filter @stottemedlem/qr build
// The default banner is a marketing-site stock photo; the default logo is a
// drawn stand-in. Both fictitious: the org is Bakvendtland.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const { values } = parseArgs({
  options: {
    banner: {
      type: "string",
      default: `${root}/apps/marketing/src/assets/backdrop/01-marching-band-parade.jpeg`,
    },
    logo: { type: "string" },
    name: { type: "string" },
    focus: { type: "string" },
    out: { type: "string", default: `${root}/.card-preview/photo-cards` },
  },
});
mkdirSync(values.out, { recursive: true });
const qr = await import(`${root}/packages/qr/dist/index.js`);
const { Resvg, initWasm } = await import(
  `${root}/apps/backoffice/node_modules/@resvg/resvg-wasm/index.mjs`
);
await initWasm(
  readFileSync(`${root}/apps/backoffice/node_modules/@resvg/resvg-wasm/index_bg.wasm`),
);
const font = readFileSync(`${root}/packages/qr/fonts/Fraunces.ttf`);
const raster = (svg, width) =>
  new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { fontBuffers: [font], defaultFontFamily: "Fraunces", loadSystemFonts: false },
  })
    .render()
    .asPng();

// A stand-in logo, drawn here and rasterized, so it is a real PNG like an upload.
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="100" fill="#1f3a5f"/><circle cx="100" cy="100" r="84" fill="none" stroke="#e8c36a" stroke-width="6"/><text x="100" y="126" text-anchor="middle" font-family="Fraunces" font-size="76" font-weight="700" fill="#e8c36a">BS</text></svg>`;
const logoBytes = values.logo ? readFileSync(values.logo) : raster(LOGO_SVG, 200);
const banner = qr.embeddedImage(new Uint8Array(readFileSync(values.banner)));
const logo = qr.embeddedImage(new Uint8Array(logoBytes));
if (!banner) console.warn("banner is not PNG or JPEG: drawn without it");
const [fx, fy] = (values.focus ?? "").split(",").map(Number);
const bannerFocus = values.focus ? { x: fx, y: fy } : null;
const names = values.name
  ? { custom: values.name }
  : { short: "Bakvendtland Skolekorps", long: "Bakvendtland Musikkorps og Drilltropp av 1921" };
const cases = [
  ["photo+logo", { banner, logo }],
  ["no images", { banner: null, logo: null }],
];
let html = "<body style='background:#faf6ee;font:14px sans-serif;padding:16px'>";
for (const [nk, organizationName] of Object.entries(names))
  for (const [ck, images] of cases) {
    html += `<h3>${nk}, ${ck}</h3><div style='display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap'>`;
    for (const look of qr.PHOTO_LOOKS)
      for (const shape of qr.PHOTO_SHAPES) {
        const kind = `${look}-${shape}`;
        const svg = qr.photoCardSvg(kind, { organizationName, bannerFocus, ...images });
        const t = performance.now();
        const png = raster(svg, qr.PHOTO_SIZES[shape].width);
        const f = `${kind}-${nk}-${ck.replace(/\W+/g, "_")}.png`;
        writeFileSync(`${values.out}/${f}`, png);
        console.log(f, Math.round(performance.now() - t), "ms", png.length);
        html += `<img src='${f}' style='height:${shape === "wide" ? 210 : 300}px;box-shadow:0 1px 3px #0003'>`;
      }
    html += "</div>";
  }
writeFileSync(`${values.out}/index.html`, html);
console.log(`${values.out}/index.html`);
