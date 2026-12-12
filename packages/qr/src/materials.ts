/**
 * The organization's promotional material: the QR card's bigger and smaller
 * siblings (specs/use-cases/promote-with-qr-card.md).
 *
 * One organization, one code, many shapes: a poster for the wall, pictures for
 * a feed and a story, a banner, a slide for the big screen, and a button for
 * the organization's own website. Every one is drawn here from the same ink,
 * typeface, heart and code the QR card uses (`brand.ts`), so whatever an
 * organization puts out reads as one thing.
 *
 * Each exists in a light and a dark edition. The dark one is the same palette
 * turned over: the cards' ink as the ground, the page's cream as the words.
 * The CODE is never turned over. A scanner expects dark modules on a light
 * ground, so on a dark picture the code sits on a white tile of its own.
 *
 * Each edition can also be drawn WITHOUT its ground: only the words, the code
 * on its tile and the heart, see-through everywhere else. That is for laying a
 * picture on something the organization already has (its own website's colour,
 * a photograph, a slide), where a ground of ours stands as a box that matches
 * nothing.
 */

import {
  CARD,
  DEEP,
  EDGE,
  escapeXml,
  FAINT,
  FONT,
  FONT_WEIGHT,
  HAIRLINE,
  HEART,
  heartPath,
  INK,
  MUTED,
  type QrCode,
  qrHeartMark,
  qrModulesPath,
  r,
} from "./brand.js";

export type MaterialTheme = "light" | "dark";

/** `solid`: the picture brings its own ground. `none`: it is see-through. */
export type MaterialBackdrop = "solid" | "none";

/** What a picture is painted with. Still no green, in either edition. */
export interface MaterialTones {
  /** `"none"` when the picture is drawn without a ground. */
  ground: string;
  /** The ground's outline. `"none"` when there is no ground to outline. */
  edge: string;
  ink: string;
  deep: string;
  muted: string;
  faint: string;
  hairline: string;
  /** True when the code needs a white tile of its own to stay scannable. */
  tile: boolean;
}

/** The page's cream (packages/ui tokens, `--sm-bg`): the dark edition's ink. */
const CREAM = "#faf6ee";

export const MATERIAL_TONES: Record<MaterialTheme, MaterialTones> = {
  light: {
    ground: CARD,
    edge: EDGE,
    ink: INK,
    deep: DEEP,
    muted: MUTED,
    faint: FAINT,
    hairline: HAIRLINE,
    tile: false,
  },
  dark: {
    ground: INK,
    edge: DEEP,
    ink: CREAM,
    deep: EDGE,
    muted: "#b8ac98",
    faint: FAINT,
    hairline: DEEP,
    tile: true,
  },
};

const NONE = "none";

/**
 * What a picture is painted with, for an edition and a backdrop.
 *
 * Without a ground nobody here knows what the picture will lie on, only that
 * it is light or dark. So the code always gets its white tile, the outline of
 * the ground goes with the ground, and the hairline takes the one tone that
 * shows on both a light and a dark backdrop.
 *
 * The WORDS get no shade in between either: every one is black (the ink) on
 * the light edition and white on the dark. The softer browns and the cream are
 * chosen against a ground of ours. On a colour or a photograph of somebody
 * else's they are the first words to wash out, and a warm tone there is a
 * tint that matches nothing. Size still tells the name from the small print.
 */
export function materialTones(
  theme: MaterialTheme = "light",
  backdrop: MaterialBackdrop = "solid",
): MaterialTones {
  const tones = MATERIAL_TONES[theme];
  if (backdrop === "solid") return tones;
  const word = theme === "dark" ? CARD : INK;
  return {
    ground: NONE,
    edge: NONE,
    ink: word,
    deep: word,
    muted: word,
    faint: word,
    hairline: FAINT,
    tile: true,
  };
}

export type MaterialKind = "poster" | "square" | "story" | "banner" | "screen" | "button";

/** Each picture's canvas. The poster is A4 (210 x 297 mm) at 4 units a millimetre. */
export const MATERIAL_SIZES: Record<MaterialKind, { width: number; height: number }> = {
  poster: { width: 840, height: 1188 },
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
  banner: { width: 1200, height: 630 },
  screen: { width: 1920, height: 1080 },
  button: { width: 360, height: 84 },
};

export interface MaterialOptions {
  /** The organization's join page: what the QR code encodes. */
  joinUrl: string;
  /** The organization's public-facing name. */
  organizationName: string;
  theme?: MaterialTheme;
  /** Leave the ground out, for a picture laid on something else. */
  backdrop?: MaterialBackdrop;
  /**
   * The join page's address the way a person reads it, for the pictures that
   * are looked at from across a room (the poster and the big screen), where
   * someone without a camera at hand can still type it.
   */
  displayUrl?: string;
}

const TITLE = "Bli støttemedlem";
const LEAD = "Støtt oss med et fast beløp i året.";
const HINT = "Skann med mobilen, betal med Vipps";
const WORDMARK = "støttemedlem.no";

/** Fraunces at the brand weight averages a little over half the em a letter. */
const LETTER = 0.57;

type Anchor = "start" | "middle";

function text(
  x: number,
  y: number,
  value: string,
  size: number,
  fill: string,
  anchor: Anchor = "middle",
  spacing = 0,
): string {
  const tracking = spacing ? ` letter-spacing="${spacing}"` : "";
  return `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="${FONT_WEIGHT}"${tracking} fill="${fill}">${escapeXml(value)}</text>`;
}

/** Greedy wrap by estimated width. Null when a word alone is too long. */
function wrap(words: string[], maxChars: number): string[] | null {
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (word.length > maxChars) return null;
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Set the organization's name as large as it goes: the biggest of `sizes` at
 * which it wraps into `maxLines` lines of `maxWidth`. A name too long even for
 * the smallest is shrunk until it fits, never cut: it is the organization's
 * own name, on a thing it prints.
 */
export function fitName(
  name: string,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
): { size: number; lines: string[] } {
  const words = name.split(/\s+/).filter(Boolean);
  for (const size of sizes) {
    const lines = wrap(words, Math.floor(maxWidth / (size * LETTER)));
    if (lines && lines.length <= maxLines) return { size, lines };
  }
  let size = sizes[sizes.length - 1] ?? 16;
  while (size > 8) {
    size -= 2;
    const lines = wrap(words, Math.floor(maxWidth / (size * LETTER)));
    if (lines && lines.length <= maxLines) return { size, lines };
  }
  return { size, lines: [name] };
}

/**
 * The attribution with its heart drawn, as on the QR card
 * (specs/concepts/brand-attribution.md). `anchor` says whether `x` is the
 * pair's middle or its left edge.
 */
function attribution(
  x: number,
  baseline: number,
  size: number,
  fill: string,
  anchor: Anchor = "middle",
): string {
  const heartSize = size + 2;
  const gap = size * 0.55;
  const width = heartSize + gap + WORDMARK.length * size * LETTER;
  const left = anchor === "middle" ? x - width / 2 : x;
  return `<g>
    ${heartPath(left, baseline - heartSize + size * 0.15, heartSize, HEART)}
    ${text(left + heartSize + gap, baseline, WORDMARK, size, fill, "start")}
  </g>`;
}

/**
 * The code, in a square of `size` at (x, y).
 *
 * In the light edition the code fills the square: the ground is already white.
 * In the dark edition a white tile fills it instead and the code sits inside
 * with a quiet zone of its own (over four modules for the join address), which
 * is what a scanner needs to find the code on a dark picture. A picture with
 * no ground gets the tile too, in either edition: what lies behind it is not
 * ours to know.
 */
function qrBlock(qr: QrCode, x: number, y: number, size: number, tones: MaterialTones): string {
  const inset = tones.tile ? size * 0.09 : 0;
  const scale = (size - inset * 2) / qr.moduleCount;
  const tile = tones.tile
    ? `<rect x="${r(x)}" y="${r(y)}" width="${r(size)}" height="${r(size)}" rx="${r(size * 0.05)}" fill="${CARD}"/>`
    : "";
  return `${tile}
  <g transform="translate(${r(x + inset)} ${r(y + inset)}) scale(${scale})">
    <path d="${qr.path}" fill="${INK}"/>
    ${qrHeartMark(qr)}
  </g>`;
}

interface Headline {
  x: number;
  anchor: Anchor;
  /** The band the words are centred in, top to bottom. */
  top: number;
  bottom: number;
  maxWidth: number;
  maxLines: number;
  nameSizes: number[];
  eyebrowSize: number;
  leadSize: number;
}

/** Eyebrow, name and lead as one group, centred in its band. */
function headline(name: string, layout: Headline, tones: MaterialTones): string {
  const fitted = fitName(name, layout.maxWidth, layout.maxLines, layout.nameSizes);
  const lineHeight = fitted.size * 1.12;
  const eyebrowGap = fitted.size * 0.45;
  const leadGap = fitted.size * 0.45 + layout.leadSize;
  const height =
    layout.eyebrowSize +
    eyebrowGap +
    fitted.size * 0.8 +
    lineHeight * (fitted.lines.length - 1) +
    leadGap;
  const start = layout.top + Math.max(0, (layout.bottom - layout.top - height) / 2);
  const eyebrowY = start + layout.eyebrowSize * 0.8;
  const firstLineY = eyebrowY + eyebrowGap + fitted.size * 0.8;
  const lastLineY = firstLineY + lineHeight * (fitted.lines.length - 1);
  const parts = [
    text(
      layout.x,
      eyebrowY,
      TITLE.toUpperCase(),
      layout.eyebrowSize,
      tones.deep,
      layout.anchor,
      r(layout.eyebrowSize * 0.19),
    ),
    ...fitted.lines.map((line, index) =>
      text(layout.x, firstLineY + lineHeight * index, line, fitted.size, tones.ink, layout.anchor),
    ),
    text(layout.x, lastLineY + leadGap, LEAD, layout.leadSize, tones.muted, layout.anchor),
  ];
  return parts.join("\n  ");
}

function frame(kind: MaterialKind, label: string, tones: MaterialTones, body: string): string {
  const { width, height } = MATERIAL_SIZES[kind];
  const ground =
    tones.ground === NONE
      ? ""
      : `<rect width="${width}" height="${height}" fill="${tones.ground}"/>\n  `;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  ${ground}${body}
</svg>
`;
}

/** A hairline round the edge, so a white picture has an edge in a white feed. */
function border(kind: MaterialKind, tones: MaterialTones): string {
  if (tones.edge === NONE) return "";
  const { width, height } = MATERIAL_SIZES[kind];
  return `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="${tones.edge}" stroke-width="2"/>`;
}

/** Without the scheme: a person types what follows it. */
function typedAddress(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

function poster(options: MaterialOptions, tones: MaterialTones, qr: QrCode): string {
  const centre = 420;
  const address = options.displayUrl
    ? text(centre, 1052, typedAddress(options.displayUrl), 19, tones.faint)
    : "";
  return [
    headline(
      options.organizationName,
      {
        x: centre,
        anchor: "middle",
        top: 90,
        bottom: 500,
        maxWidth: 690,
        maxLines: 3,
        nameSizes: [84, 72, 62, 52, 44],
        eyebrowSize: 24,
        leadSize: 27,
      },
      tones,
    ),
    qrBlock(qr, centre - 215, 540, 430, tones),
    text(centre, 1018, HINT, 25, tones.muted),
    address,
    `<line x1="100" y1="1086" x2="740" y2="1086" stroke="${tones.hairline}" stroke-width="2"/>`,
    attribution(centre, 1132, 19, tones.faint),
  ].join("\n  ");
}

function square(options: MaterialOptions, tones: MaterialTones, qr: QrCode): string {
  const centre = 540;
  return [
    border("square", tones),
    headline(
      options.organizationName,
      {
        x: centre,
        anchor: "middle",
        top: 70,
        bottom: 450,
        maxWidth: 900,
        maxLines: 2,
        nameSizes: [88, 76, 64, 54, 46],
        eyebrowSize: 26,
        leadSize: 30,
      },
      tones,
    ),
    qrBlock(qr, centre - 205, 470, 410, tones),
    text(centre, 940, HINT, 28, tones.muted),
    attribution(centre, 1022, 21, tones.faint),
  ].join("\n  ");
}

function story(options: MaterialOptions, tones: MaterialTones, qr: QrCode): string {
  const centre = 540;
  // The top and the bottom of a story are covered by the app's own chrome,
  // and the bottom is where an organization puts its link sticker.
  return [
    headline(
      options.organizationName,
      {
        x: centre,
        anchor: "middle",
        top: 280,
        bottom: 830,
        maxWidth: 900,
        maxLines: 3,
        nameSizes: [108, 94, 80, 68, 56],
        eyebrowSize: 32,
        leadSize: 36,
      },
      tones,
    ),
    qrBlock(qr, centre - 270, 880, 540, tones),
    text(centre, 1500, HINT, 34, tones.muted),
    attribution(centre, 1592, 25, tones.faint),
  ].join("\n  ");
}

function banner(options: MaterialOptions, tones: MaterialTones, qr: QrCode): string {
  const left = 80;
  const codeCentre = 930;
  return [
    border("banner", tones),
    headline(
      options.organizationName,
      {
        x: left,
        anchor: "start",
        top: 70,
        bottom: 500,
        maxWidth: 600,
        maxLines: 3,
        nameSizes: [72, 62, 52, 44, 36],
        eyebrowSize: 20,
        leadSize: 24,
      },
      tones,
    ),
    qrBlock(qr, codeCentre - 180, 100, 360, tones),
    text(codeCentre, 512, HINT, 20, tones.muted),
    attribution(left, 566, 17, tones.faint, "start"),
  ].join("\n  ");
}

function screen(options: MaterialOptions, tones: MaterialTones, qr: QrCode): string {
  const left = 140;
  const codeCentre = 1450;
  const address = options.displayUrl
    ? text(codeCentre, 936, typedAddress(options.displayUrl), 26, tones.faint)
    : "";
  return [
    headline(
      options.organizationName,
      {
        x: left,
        anchor: "start",
        top: 150,
        bottom: 860,
        maxWidth: 900,
        maxLines: 3,
        nameSizes: [120, 104, 88, 74, 60],
        eyebrowSize: 34,
        leadSize: 40,
      },
      tones,
    ),
    qrBlock(qr, codeCentre - 300, 170, 600, tones),
    text(codeCentre, 870, HINT, 36, tones.muted),
    address,
    attribution(left, 968, 28, tones.faint, "start"),
  ].join("\n  ");
}

/**
 * The button an organization puts on its own website. It carries no code and
 * no name: it stands on the organization's own page, which already says whose
 * it is, and it is pressed, not scanned.
 */
function button(tones: MaterialTones): string {
  const { width, height } = MATERIAL_SIZES.button;
  const size = 24;
  const heartSize = 26;
  const gap = 12;
  const pair = heartSize + gap + TITLE.length * size * LETTER;
  const left = (width - pair) / 2;
  // Without a ground the pill keeps an outline, or it is no button at all.
  const outline = tones.edge === NONE ? FAINT : tones.edge;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${TITLE}">
  <title>${TITLE}</title>
  <rect x="1.5" y="1.5" width="${width - 3}" height="${height - 3}" rx="${(height - 3) / 2}" fill="${tones.ground}" stroke="${outline}" stroke-width="2"/>
  ${heartPath(left, 15, heartSize, HEART)}
  ${text(left + heartSize + gap, 37, TITLE, size, tones.ink, "start")}
  ${text(width / 2, 63, WORDMARK, 12, tones.faint)}
</svg>
`;
}

/** One piece of promotional material as a self-contained SVG. */
export function materialSvg(kind: MaterialKind, options: MaterialOptions): string {
  const tones = materialTones(options.theme, options.backdrop);
  if (kind === "button") return button(tones);

  const named: MaterialOptions = { ...options, organizationName: options.organizationName.trim() };
  const qr = qrModulesPath(options.joinUrl, { heart: true });
  const label = `${TITLE} i ${named.organizationName}`;
  const draw = { poster, square, story, banner, screen }[kind];
  return frame(kind, label, tones, draw(named, tones, qr));
}
