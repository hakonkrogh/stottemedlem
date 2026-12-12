#!/usr/bin/env node
// Draw the organization's promotional material (packages/qr/src/materials.ts)
// plus the QR card, in both editions, with and without their ground, through the shipped resvg + Fraunces
// path, and write a contact sheet. See SKILL.md, "The promotional material".
//
//   node .claude/skills/render-card/materials.mjs [outDir]
//
// Build the package first: pnpm --filter @stottemedlem/qr build
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
// The only argument is a folder. A flag (`--help`) was once taken for one and
// left a folder named "--help" in the repo, so say how to call it instead.
if (process.argv[2]?.startsWith("-")) {
  console.error("usage: node .claude/skills/render-card/materials.mjs [outDir]");
  process.exit(2);
}
const out = resolve(process.argv[2] ?? `${root}/.card-preview/materials`);
mkdirSync(out, { recursive: true });
const qr = await import(`${root}/packages/qr/dist/index.js`);
const { Resvg, initWasm } = await import(
  `${root}/apps/backoffice/node_modules/@resvg/resvg-wasm/index.mjs`
);
await initWasm(
  readFileSync(`${root}/apps/backoffice/node_modules/@resvg/resvg-wasm/index_bg.wasm`),
);
const font = readFileSync(`${root}/packages/qr/fonts/Fraunces.ttf`);
const names = {
  short: "Bakvendtland Skolekorps",
  long: "Bakvendtland Musikkorps og Drilltropp av 1921",
};
const joinUrl = "https://xn--stttemedlem-hgb.no/bli-medlem/bakvendtland-skolekorps";
const displayUrl = "https://støttemedlem.no/bli-medlem/bakvendtland-skolekorps";
const W = {
  card: 800,
  poster: 1654,
  square: 1080,
  story: 1080,
  banner: 1200,
  screen: 1920,
  button: 720,
};
let html = "<body style='background:#888;font:14px sans-serif'>";
for (const [nk, name] of Object.entries(names))
  for (const [theme, backdrop] of [
    ["light", "solid"],
    ["dark", "solid"],
    ["light", "none"],
    ["dark", "none"],
  ]) {
    // A see-through picture is judged on a backdrop of its own tone.
    const under = backdrop === "solid" ? "transparent" : theme === "dark" ? "#16223f" : "#dfe8ee";
    html += `<h3>${nk} ${theme} ${backdrop}</h3><div style='display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;background:${under}'>`;
    for (const kind of ["card", "poster", "square", "story", "banner", "screen", "button"]) {
      const svg =
        kind === "card"
          ? qr.qrCardSvg({ joinUrl, organizationName: name, theme, backdrop })
          : qr.materialSvg(kind, { joinUrl, organizationName: name, theme, backdrop, displayUrl });
      const t = performance.now();
      const png = new Resvg(svg, {
        fitTo: { mode: "width", value: W[kind] },
        font: { fontBuffers: [font], defaultFontFamily: "Fraunces", loadSystemFonts: false },
      })
        .render()
        .asPng();
      const f = `${kind}-${nk}-${theme}${backdrop === "none" ? "-bare" : ""}.png`;
      writeFileSync(`${out}/${f}`, png);
      console.log(f, Math.round(performance.now() - t), "ms", png.length);
      html += `<img src='${f}' style='height:${kind === "button" ? 60 : 420}px'>`;
    }
    html += "</div>";
  }
writeFileSync(`${out}/index.html`, html);
console.log(`${out}/index.html`);
