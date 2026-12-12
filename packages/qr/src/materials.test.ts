import { describe, expect, it } from "vitest";
import { CARD, DEEP, EDGE, FAINT, FONT, HAIRLINE, HEART, INK, MUTED } from "./brand.js";
import { qrCardSvg } from "./index.js";
import {
  fitName,
  MATERIAL_SIZES,
  MATERIAL_TONES,
  type MaterialBackdrop,
  type MaterialKind,
  type MaterialTheme,
  materialSvg,
} from "./materials.js";

const JOIN_URL = "https://xn--stttemedlem-hgb.no/bli-medlem/bakvendtland-skolekorps";
const NAME = "Bakvendtland Skolekorps";
const KINDS = Object.keys(MATERIAL_SIZES) as MaterialKind[];
const THEMES: MaterialTheme[] = ["light", "dark"];
const WITH_CODE = KINDS.filter((kind) => kind !== "button");

const colours = (svg: string) =>
  new Set([...svg.matchAll(/#[0-9a-f]{6}/g)].map((match) => match[0]));

describe("materialSvg", () => {
  for (const kind of KINDS) {
    for (const theme of THEMES) {
      const svg = materialSvg(kind, { joinUrl: JOIN_URL, organizationName: NAME, theme });

      it(`${kind} (${theme}) is drawn on its own canvas`, () => {
        const { width, height } = MATERIAL_SIZES[kind];
        expect(svg).toContain(`viewBox="0 0 ${width} ${height}"`);
      });

      it(`${kind} (${theme}) carries the attribution, with a drawn heart`, () => {
        expect(svg).toContain("støttemedlem.no");
        expect(svg).not.toContain("❤");
        expect(svg).toContain(`fill="${HEART}"`);
      });

      it(`${kind} (${theme}) carries no colour but the heart`, () => {
        const used = colours(svg);
        used.delete(HEART);
        // The dark edition is the same palette turned over, plus the page's
        // cream for its words (specs/concepts/brand-palette.md). No green.
        const allowed = new Set([
          CARD,
          EDGE,
          HAIRLINE,
          INK,
          DEEP,
          MUTED,
          FAINT,
          ...Object.values(MATERIAL_TONES.dark).filter((tone) => typeof tone === "string"),
        ]);
        for (const colour of used) expect(allowed).toContain(colour);
      });

      it(`${kind} (${theme}) is set in the brand's typeface only`, () => {
        for (const font of [...svg.matchAll(/font-family="([^"]*)"/g)].map((match) => match[1])) {
          expect(font).toEqual(FONT);
        }
      });
    }
  }

  it("names the organization on everything that carries a code", () => {
    for (const kind of WITH_CODE) {
      const svg = materialSvg(kind, { joinUrl: JOIN_URL, organizationName: "Korpset" });
      expect(svg).toContain("Korpset");
      expect(svg).toContain("BLI STØTTEMEDLEM");
    }
  });

  it("keeps the code dark on a white tile in the dark edition", () => {
    for (const kind of WITH_CODE) {
      const svg = materialSvg(kind, { joinUrl: JOIN_URL, organizationName: NAME, theme: "dark" });
      // The tile comes before the code, and the modules stay ink.
      expect(svg).toMatch(new RegExp(`rx="[\\d.]+" fill="${CARD}"/>\\s*<g transform`));
      expect(svg).toContain(`<path d="M0 0h1v1h-1z`);
      expect(svg).toMatch(new RegExp(`h1v1h-1z" fill="${INK}"/>`));
    }
  });

  describe("without a backdrop", () => {
    const bare = (kind: MaterialKind, theme: MaterialTheme) =>
      materialSvg(kind, { joinUrl: JOIN_URL, organizationName: NAME, theme, backdrop: "none" });

    it("is what you get only when you ask: a picture brings its ground", () => {
      for (const kind of WITH_CODE) {
        const { width, height } = MATERIAL_SIZES[kind];
        for (const theme of THEMES) {
          const svg = materialSvg(kind, { joinUrl: JOIN_URL, organizationName: NAME, theme });
          const ground = MATERIAL_TONES[theme].ground;
          expect(svg).toContain(`<rect width="${width}" height="${height}" fill="${ground}"/>`);
        }
      }
    });

    it("draws no ground and no frame: the only rectangle left is the code's tile", () => {
      for (const kind of WITH_CODE) {
        for (const theme of THEMES) {
          const svg = bare(kind, theme);
          expect(svg.match(/<rect /g)).toHaveLength(1);
          expect(svg).toMatch(new RegExp(`rx="[\\d.]+" fill="${CARD}"/>\\s*<g transform`));
        }
      }
    });

    it("sets every word in black on the light edition and in white on the dark", () => {
      const fills = (svg: string) =>
        [...svg.matchAll(/<text[^>]*fill="([^"]*)"/g)].map((match) => match[1]);
      for (const theme of THEMES) {
        const word = theme === "dark" ? CARD : INK;
        const backdrop: MaterialBackdrop = "none";
        const pictures = [
          ...KINDS.map((kind) => bare(kind, theme)),
          qrCardSvg({ joinUrl: JOIN_URL, organizationName: NAME, theme, backdrop }),
        ];
        for (const svg of pictures) {
          expect(fills(svg).length).toBeGreaterThan(0);
          for (const fill of fills(svg)) expect(fill).toEqual(word);
        }
      }
    });

    it("leaves the softer tones on a picture that brings its ground", () => {
      const svg = materialSvg("banner", { joinUrl: JOIN_URL, organizationName: NAME });
      expect(svg).toContain(`fill="${MATERIAL_TONES.light.muted}"`);
      expect(svg).toContain(`fill="${MATERIAL_TONES.light.faint}"`);
    });

    it("keeps the button's outline and drops its fill", () => {
      for (const theme of THEMES) {
        expect(bare("button", theme)).toContain(`fill="none" stroke="${FAINT}"`);
      }
    });

    it("takes the QR card's ground and outline too", () => {
      for (const theme of THEMES) {
        const backdrop: MaterialBackdrop = "none";
        const svg = qrCardSvg({ joinUrl: JOIN_URL, organizationName: NAME, theme, backdrop });
        expect(svg.match(/<rect /g)).toHaveLength(1);
        expect(svg).toContain(`rx="14" fill="${CARD}"`);
        expect(svg).toContain("støttemedlem.no");
      }
    });
  });

  it("writes the typed address without its scheme where it is shown", () => {
    const svg = materialSvg("poster", {
      joinUrl: JOIN_URL,
      organizationName: NAME,
      displayUrl: "https://støttemedlem.no/bli-medlem/bakvendtland-skolekorps",
    });
    expect(svg).toContain(">støttemedlem.no/bli-medlem/bakvendtland-skolekorps<");
  });

  it("escapes markup in the organization name", () => {
    const svg = materialSvg("banner", { joinUrl: JOIN_URL, organizationName: "Ola & <Band>" });
    expect(svg).not.toContain("<Band>");
    expect(svg).toContain("&lt;Band&gt;");
  });
});

describe("fitName", () => {
  it("sets a short name at the largest size on one line", () => {
    expect(fitName("Korpset", 600, 3, [72, 60, 48])).toEqual({ size: 72, lines: ["Korpset"] });
  });

  it("wraps a longer name rather than shrinking it first", () => {
    const fitted = fitName("Bakvendtland Skolekorps", 600, 3, [72, 60, 48]);
    expect(fitted.size).toEqual(72);
    expect(fitted.lines).toEqual(["Bakvendtland", "Skolekorps"]);
  });

  it("never cuts a name: every word is still there", () => {
    const name = "Bakvendtland Musikkorps, Drilltropp og Aspirantkorps av 1921 med Venner";
    const fitted = fitName(name, 400, 2, [72, 60, 48]);
    expect(fitted.lines.join(" ")).toEqual(name);
    expect(fitted.lines.length).toBeLessThanOrEqual(2);
  });
});

describe("the dark QR card", () => {
  it("turns the card over and keeps the code on white", () => {
    const svg = qrCardSvg({ joinUrl: JOIN_URL, organizationName: NAME, theme: "dark" });
    expect(svg).toContain(`fill="${INK}" stroke="${DEEP}"`);
    expect(svg).toContain(`rx="14" fill="${CARD}"`);
    expect(svg).toContain("støttemedlem.no");
  });
});
