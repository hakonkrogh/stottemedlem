/**
 * Promotional pictures WITHOUT a code, built from the organization's own
 * banner photograph and logo (specs/use-cases/promote-with-qr-card.md).
 *
 * They are for the web: a website, a feed, a newsletter, where a picture is
 * clicked or sits beside a link, so a code would only take room. They carry
 * the organization's photo, its logo, its name, and an invitation with the
 * heart, plus the brand attribution like every other picture.
 *
 * Two looks, each in three shapes:
 *  - `photo`: the photo fills the whole picture, darkened behind the words.
 *  - `header`: the photo as a band, the logo in a circle on its edge, the name
 *    on white below, like the top of the join page.
 *
 * The images ride inside the drawing as data URIs: a rasterizer cannot follow
 * a link, and neither can the picture once it is downloaded. Without a photo
 * or a logo the picture is still whole: a plain ground instead of the photo,
 * the heart instead of the logo.
 */

import {
  CARD,
  EDGE,
  escapeXml,
  FAINT,
  FONT,
  FONT_WEIGHT,
  HEART,
  heartPath,
  INK,
  r,
} from "./brand.js";
import { fitName } from "./materials.js";

export type PhotoLook = "photo" | "header";
export type PhotoShape = "wide" | "square" | "tall";
export type PhotoKind = `${PhotoLook}-${PhotoShape}`;

export const PHOTO_LOOKS: PhotoLook[] = ["photo", "header"];
export const PHOTO_SHAPES: PhotoShape[] = ["wide", "square", "tall"];

export const PHOTO_SIZES: Record<PhotoShape, { width: number; height: number }> = {
  wide: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
  tall: { width: 1080, height: 1920 },
};

/** An image carried inside the drawing. */
export interface EmbeddedImage {
  /** A `data:` URI. Never a link: nothing here may be fetched. */
  href: string;
  width: number;
  height: number;
}

export interface PhotoCardOptions {
  organizationName: string;
  /** The banner photograph. Null: a plain ground instead. */
  banner?: EmbeddedImage | null;
  /**
   * The part of the photo to keep in view, as CSS object-position
   * percentages (0-100), the same point the join page's header keeps.
   */
  bannerFocus?: { x: number; y: number } | null;
  /** The logo. Null: the heart takes its place in the circle. */
  logo?: EmbeddedImage | null;
}

const CREAM = "#faf6ee";
/** The attribution's tone on the darkened photo: cream, a shade down. */
const CREAM_FAINT = "#d9cfbf";
const TITLE = "Bli støttemedlem";
const WORDMARK = "støttemedlem.no";
const LETTER = 0.57;

export function isPhotoKind(value: string): value is PhotoKind {
  const [look, shape] = value.split("-");
  return (
    PHOTO_LOOKS.includes(look as PhotoLook) &&
    PHOTO_SHAPES.includes(shape as PhotoShape) &&
    value.split("-").length === 2
  );
}

export function photoKindParts(kind: PhotoKind): { look: PhotoLook; shape: PhotoShape } {
  const [look, shape] = kind.split("-") as [PhotoLook, PhotoShape];
  return { look, shape };
}

type Anchor = "start" | "middle";

function text(x: number, y: number, value: string, size: number, fill: string, anchor: Anchor) {
  return `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${r(size)}" font-weight="${FONT_WEIGHT}" fill="${fill}">${escapeXml(value)}</text>`;
}

function textWidth(value: string, size: number): number {
  return value.length * size * LETTER;
}

/**
 * Where an image goes so it covers a box, keeping `focus` in view the way CSS
 * `object-fit: cover; object-position: x% y%` does.
 */
export function coverPlacement(
  image: { width: number; height: number },
  box: { x: number; y: number; width: number; height: number },
  focus: { x: number; y: number } = { x: 50, y: 50 },
): { x: number; y: number; width: number; height: number } {
  const scale = Math.max(box.width / image.width, box.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    x: box.x + ((box.width - width) * focus.x) / 100,
    y: box.y + ((box.height - height) * focus.y) / 100,
    width,
    height,
  };
}

function photo(
  options: PhotoCardOptions,
  box: { x: number; y: number; width: number; height: number },
  fallback: string,
): string {
  const ground = `<rect x="${r(box.x)}" y="${r(box.y)}" width="${r(box.width)}" height="${r(box.height)}" fill="${fallback}"/>`;
  if (!options.banner) return ground;
  const place = coverPlacement(options.banner, box, options.bannerFocus ?? undefined);
  return `<clipPath id="photo"><rect x="${r(box.x)}" y="${r(box.y)}" width="${r(box.width)}" height="${r(box.height)}"/></clipPath>
  ${ground}
  <image clip-path="url(#photo)" x="${r(place.x)}" y="${r(place.y)}" width="${r(place.width)}" height="${r(place.height)}" preserveAspectRatio="none" href="${options.banner.href}"/>`;
}

/** The logo in a white circle, or the heart when there is no logo. */
function badge(options: PhotoCardOptions, cx: number, cy: number, radius: number, ring: number) {
  const ringCircle = `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius + ring)}" fill="${CARD}"/>`;
  if (!options.logo) {
    const heart = radius * 1.1;
    return `${ringCircle}
  <circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}" fill="${CARD}" stroke="${EDGE}" stroke-width="2"/>
  ${heartPath(cx - heart / 2, cy - heart / 2 + heart * 0.04, heart, HEART)}`;
  }
  // Whole and padded on white, as the join page's header shows it: a wide
  // logo is never cut to fit the circle.
  const inner = radius * 0.9;
  return `${ringCircle}
  <clipPath id="logo"><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(inner)}"/></clipPath>
  <image clip-path="url(#logo)" x="${r(cx - inner)}" y="${r(cy - inner)}" width="${r(inner * 2)}" height="${r(inner * 2)}" preserveAspectRatio="xMidYMid meet" href="${options.logo.href}"/>`;
}

/** The heart and the invitation as one row, `x` its middle or left edge. */
function invitation(x: number, baseline: number, size: number, fill: string, anchor: Anchor) {
  const heart = size * 1.2;
  const gap = size * 0.35;
  const width = heart + gap + textWidth(TITLE, size);
  const left = anchor === "middle" ? x - width / 2 : x;
  return `${heartPath(left, baseline - heart * 0.85, heart, HEART)}
  ${text(left + heart + gap, baseline, TITLE, size, fill, "start")}`;
}

/** The invitation as a dark pill, centred on `x`, its top at `top`. */
function pill(x: number, top: number, size: number) {
  const heart = size * 1.15;
  const gap = size * 0.35;
  const padX = size * 0.9;
  const height = size * 2.1;
  const width = padX * 2 + heart + gap + textWidth(TITLE, size);
  const left = x - width / 2;
  const baseline = top + height / 2 + size * 0.33;
  return `<rect x="${r(left)}" y="${r(top)}" width="${r(width)}" height="${r(height)}" rx="${r(height / 2)}" fill="${INK}"/>
  ${heartPath(left + padX, top + (height - heart) / 2 + heart * 0.04, heart, HEART)}
  ${text(left + padX + heart + gap, baseline, TITLE, size, CREAM, "start")}`;
}

function attribution(x: number, baseline: number, size: number, fill: string, anchor: Anchor) {
  const heart = size + 2;
  const gap = size * 0.5;
  const width = heart + gap + textWidth(WORDMARK, size);
  const left = anchor === "middle" ? x - width / 2 : x;
  return `${heartPath(left, baseline - heart + size * 0.15, heart, HEART)}
  ${text(left + heart + gap, baseline, WORDMARK, size, fill, "start")}`;
}

function nameLines(
  lines: string[],
  x: number,
  firstBaseline: number,
  size: number,
  fill: string,
  anchor: Anchor,
): string {
  return lines
    .map((line, index) => text(x, firstBaseline + size * 1.08 * index, line, size, fill, anchor))
    .join("\n  ");
}

interface PhotoLayout {
  x: number;
  anchor: Anchor;
  /** The invitation's baseline: the group is built upwards from here. */
  bottom: number;
  maxWidth: number;
  maxLines: number;
  nameSizes: number[];
  logo: number;
  invite: number;
  attribution: { x: number; baseline: number; size: number; anchor: Anchor };
  /** The gradient's direction: down for a centred group, across for a left one. */
  scrim: "down" | "across";
}

const PHOTO_LAYOUTS: Record<PhotoShape, PhotoLayout> = {
  wide: {
    x: 80,
    anchor: "start",
    bottom: 470,
    maxWidth: 640,
    maxLines: 3,
    nameSizes: [66, 58, 50, 44],
    logo: 56,
    invite: 36,
    attribution: { x: 80, baseline: 580, size: 22, anchor: "start" },
    scrim: "across",
  },
  square: {
    x: 540,
    anchor: "middle",
    bottom: 900,
    maxWidth: 900,
    maxLines: 3,
    nameSizes: [86, 74, 64, 54],
    logo: 72,
    invite: 44,
    attribution: { x: 540, baseline: 1024, size: 26, anchor: "middle" },
    scrim: "down",
  },
  tall: {
    // A story's own buttons cover its top and bottom: everything stays clear.
    x: 540,
    anchor: "middle",
    bottom: 1560,
    maxWidth: 900,
    maxLines: 3,
    nameSizes: [104, 90, 78, 66],
    logo: 96,
    invite: 54,
    attribution: { x: 540, baseline: 1680, size: 30, anchor: "middle" },
    scrim: "down",
  },
};

function photoLook(shape: PhotoShape, options: PhotoCardOptions): string {
  const { width, height } = PHOTO_SIZES[shape];
  const layout = PHOTO_LAYOUTS[shape];
  const fitted = fitName(
    options.organizationName,
    layout.maxWidth,
    layout.maxLines,
    layout.nameSizes,
  );
  const lastBaseline = layout.bottom - layout.invite * 1.9;
  const firstBaseline = lastBaseline - fitted.size * 1.08 * (fitted.lines.length - 1);
  const nameTop = firstBaseline - fitted.size * 0.78;
  const logoCy = nameTop - fitted.size * 0.4 - layout.logo;
  const logoCx = layout.anchor === "middle" ? layout.x : layout.x + layout.logo;
  const gradient =
    layout.scrim === "down"
      ? `<linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${INK}" stop-opacity="0.15"/>
      <stop offset="0.45" stop-color="${INK}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${INK}" stop-opacity="0.92"/>
    </linearGradient>`
      : `<linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${INK}" stop-opacity="0.92"/>
      <stop offset="0.5" stop-color="${INK}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${INK}" stop-opacity="0.1"/>
    </linearGradient>`;
  const scrim = options.banner
    ? `<defs>${gradient}</defs>
  <rect width="${width}" height="${height}" fill="url(#scrim)"/>`
    : "";
  return [
    photo(options, { x: 0, y: 0, width, height }, INK),
    scrim,
    badge(options, logoCx, logoCy, layout.logo, layout.logo * 0.07),
    nameLines(fitted.lines, layout.x, firstBaseline, fitted.size, CREAM, layout.anchor),
    invitation(layout.x, layout.bottom, layout.invite, CREAM, layout.anchor),
    attribution(
      layout.attribution.x,
      layout.attribution.baseline,
      layout.attribution.size,
      CREAM_FAINT,
      layout.attribution.anchor,
    ),
  ].join("\n  ");
}

interface HeaderLayout {
  /** The photo's box. */
  band: { x: number; y: number; width: number; height: number };
  /** The logo's centre: on the band's edge. */
  logo: { cx: number; cy: number; radius: number };
  /** The words' column and the band they are centred in, top to bottom. */
  x: number;
  top: number;
  bottom: number;
  maxWidth: number;
  maxLines: number;
  nameSizes: number[];
  invite: number;
  attribution: { x: number; baseline: number; size: number };
}

const HEADER_LAYOUTS: Record<PhotoShape, HeaderLayout> = {
  wide: {
    band: { x: 648, y: 0, width: 552, height: 630 },
    logo: { cx: 648, cy: 300, radius: 60 },
    x: 324,
    top: 40,
    bottom: 540,
    maxWidth: 470,
    maxLines: 3,
    nameSizes: [62, 54, 46, 40],
    invite: 32,
    attribution: { x: 324, baseline: 590, size: 22 },
  },
  square: {
    band: { x: 0, y: 0, width: 1080, height: 500 },
    logo: { cx: 540, cy: 500, radius: 86 },
    x: 540,
    top: 600,
    bottom: 980,
    maxWidth: 920,
    maxLines: 2,
    nameSizes: [80, 70, 60, 50],
    invite: 40,
    attribution: { x: 540, baseline: 1034, size: 24 },
  },
  tall: {
    band: { x: 0, y: 0, width: 1080, height: 1000 },
    logo: { cx: 540, cy: 1000, radius: 116 },
    x: 540,
    top: 1150,
    bottom: 1620,
    maxWidth: 920,
    maxLines: 3,
    nameSizes: [100, 88, 76, 64],
    invite: 50,
    attribution: { x: 540, baseline: 1700, size: 30 },
  },
};

function headerLook(shape: PhotoShape, options: PhotoCardOptions): string {
  const layout = HEADER_LAYOUTS[shape];
  const fitted = fitName(
    options.organizationName,
    layout.maxWidth,
    layout.maxLines,
    layout.nameSizes,
  );
  const lineHeight = fitted.size * 1.08;
  const pillGap = fitted.size * 0.55;
  const pillHeight = layout.invite * 2.1;
  const groupHeight =
    fitted.size * 0.78 +
    lineHeight * (fitted.lines.length - 1) +
    fitted.size * 0.25 +
    pillGap +
    pillHeight;
  const start = layout.top + Math.max(0, (layout.bottom - layout.top - groupHeight) / 2);
  const firstBaseline = start + fitted.size * 0.78;
  const pillTop =
    firstBaseline + lineHeight * (fitted.lines.length - 1) + fitted.size * 0.25 + pillGap;
  const { cx, cy, radius } = layout.logo;
  return [
    `<rect width="100%" height="100%" fill="${CARD}"/>`,
    photo(options, layout.band, INK),
    badge(options, cx, cy, radius, radius * 0.1),
    nameLines(fitted.lines, layout.x, firstBaseline, fitted.size, INK, "middle"),
    pill(layout.x, pillTop, layout.invite),
    attribution(
      layout.attribution.x,
      layout.attribution.baseline,
      layout.attribution.size,
      FAINT,
      "middle",
    ),
  ].join("\n  ");
}

/** One code-less promotional picture as a self-contained SVG. */
export function photoCardSvg(kind: PhotoKind, options: PhotoCardOptions): string {
  const { look, shape } = photoKindParts(kind);
  const { width, height } = PHOTO_SIZES[shape];
  const named = { ...options, organizationName: options.organizationName.trim() };
  const label = `${TITLE} i ${named.organizationName}`;
  const body = look === "photo" ? photoLook(shape, named) : headerLook(shape, named);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  ${body}
</svg>
`;
}

/**
 * An uploaded PNG or JPEG as an image to carry inside a drawing: its data URI
 * and its size, read from the file's own header. Null for anything else: the
 * rasterizer cannot decode WebP, and a picture with a blank hole where the
 * photo should be is worse than one with a plain ground.
 */
export function embeddedImage(bytes: Uint8Array): EmbeddedImage | null {
  const size = pngSize(bytes) ?? jpegSize(bytes);
  if (!size) return null;
  const mime = bytes[0] === 0x89 ? "image/png" : "image/jpeg";
  let binary = "";
  // Chunked: spreading a whole photo into String.fromCharCode at once blows
  // the argument limit.
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return { href: `data:${mime};base64,${btoa(binary)}`, ...size };
}

function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || !signature.every((byte, index) => bytes[index] === byte)) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The first chunk is always IHDR: width and height right after its type.
  const width = view.getUint32(16);
  const height = view.getUint32(20);
  return width > 0 && height > 0 ? { width, height } : null;
}

function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1] ?? 0;
    // Padding between segments.
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    const length = view.getUint16(offset + 2);
    // A start-of-frame segment (C0-CF, but not DHT C4, JPG C8 or DAC CC)
    // holds the picture's size.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = view.getUint16(offset + 5);
      const width = view.getUint16(offset + 7);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += 2 + length;
  }
  return null;
}
