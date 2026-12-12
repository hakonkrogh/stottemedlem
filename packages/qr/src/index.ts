/**
 * @stottemedlem/qr — shared QR code generation.
 *
 * Turns an organization's join page URL into scannable artifacts:
 * a plain QR code (SVG) and a presentable "QR code card" (SVG) that
 * organizations can print, download, and embed on external websites.
 *
 * This entry is fully isomorphic — bundle it for the browser freely.
 * DOM-only helpers (rasterize/download) live in `@stottemedlem/qr/browser`.
 * There is no PNG encoder here: a code is DRAWN once, and whoever needs a
 * raster rasterizes that drawing (the back office does it with the same resvg
 * the member card goes through), so no second renderer can disagree with it.
 */

import {
  CARD,
  DEEP,
  escapeXml,
  FONT,
  FONT_WEIGHT,
  HEART,
  heartPath,
  INK,
  qrHeartMark,
  qrModulesPath,
  r,
} from "./brand.js";
import { type MaterialBackdrop, type MaterialTheme, materialTones } from "./materials.js";

/** The brand mark as a shape, for other pictures drawn in the cards' hand. */
export { HEART, heartPath } from "./brand.js";
/** The card's siblings: poster, feed pictures, banner, big screen, button. */
export {
  fitName,
  MATERIAL_SIZES,
  MATERIAL_TONES,
  type MaterialBackdrop,
  type MaterialKind,
  type MaterialOptions,
  type MaterialTheme,
  materialSvg,
  materialTones,
} from "./materials.js";
/** The member's own card — a different owner from the organization's card below. */
export {
  MEMBER_CARD_HEIGHT,
  MEMBER_CARD_INSET,
  MEMBER_CARD_RADIUS,
  MEMBER_CARD_WIDTH,
  type MemberCardOptions,
  memberCardNameBand,
  memberCardSize,
  memberCardSkeletonSvg,
  memberCardSvg,
} from "./memberCard.js";
/** Code-less pictures from the organization's own photo and logo, for the web. */
export {
  coverPlacement,
  type EmbeddedImage,
  embeddedImage,
  isPhotoKind,
  PHOTO_LOOKS,
  PHOTO_SHAPES,
  PHOTO_SIZES,
  type PhotoCardOptions,
  type PhotoKind,
  type PhotoLook,
  type PhotoShape,
  photoCardSvg,
  photoKindParts,
} from "./photoCards.js";

export interface QrOptions {
  /** Rendered width in pixels (PNG) or the `width` attribute (SVG). */
  width?: number;
  /** Quiet zone around the code, in modules. */
  margin?: number;
}

/**
 * A plain QR code as a standalone SVG document: the code on its own, for an
 * organization laying out its own poster or newsletter.
 *
 * Drawn here rather than by the `qrcode` library's own SVG renderer so that it
 * is the SAME code the cards carry, heart and all. An organization hands out
 * one QR code, not two that look different depending on which button it came
 * from.
 */
export async function qrSvg(url: string, options: QrOptions = {}): Promise<string> {
  const qr = qrModulesPath(url, { heart: true });
  const margin = options.margin ?? 2;
  const width = options.width ?? 512;
  const span = qr.moduleCount + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${span} ${span}" width="${width}" height="${width}" role="img" aria-label="QR-kode">
  <rect width="${span}" height="${span}" fill="${CARD}"/>
  <g transform="translate(${margin} ${margin})">
    <path d="${qr.path}" fill="${INK}" shape-rendering="crispEdges"/>
    ${qrHeartMark(qr)}
  </g>
</svg>
`;
}

export interface QrCardOptions {
  /** The organization's join page — what the QR code encodes. */
  joinUrl: string;
  /** The organization's public-facing name, shown on the card. */
  organizationName: string;
  /** Eyebrow line above the name. */
  title?: string;
  /** Call to action under the QR code. */
  hint?: string;
  /**
   * The wordmark at the bottom of the card. The heart in front of it is drawn,
   * not typed, so it is not part of this string.
   */
  footer?: string;
  /**
   * The light card is the one that is printed. The dark edition is the same
   * card turned over (ink ground, cream words) for a dark website or feed; its
   * code keeps a white tile of its own, because a scanner wants dark on light.
   */
  theme?: MaterialTheme;
  /**
   * Leave the card's own ground and outline out, for a card laid on something
   * the organization already has. The code then always sits on a white tile.
   */
  backdrop?: MaterialBackdrop;
}

/** Card canvas size — consumers can rely on this aspect ratio when embedding. */
export const QR_CARD_WIDTH = 400;
export const QR_CARD_HEIGHT = 520;

/**
 * The card carries NO green (specs/concepts/brand-palette.md). The eyebrow
 * over the organization's name was moss until 2026-09-10, and before that
 * Vipps orange; both were the product talking on an object whose whole job is
 * to present ONE organization and hand a stranger a way in. It is the card's
 * own ink now, and the heart at the bottom is the only colour left: the same
 * rule the member's card already follows.
 */
const EYEBROW = DEEP;

/** Shrink the name to fit the card's width on a single line. */
function nameFontSize(name: string): number {
  if (name.length <= 18) return 24;
  if (name.length <= 26) return 20;
  if (name.length <= 36) return 16;
  return 13;
}

/**
 * The attribution, with its heart drawn rather than typed
 * (specs/concepts/brand-attribution.md, specs/concepts/brand-mark.md).
 *
 * The pair is centred as one unit: the heart is placed from the width of both
 * rather than from a hand-picked x, so a shorter or longer wordmark stays in
 * the middle of a card that gets printed at sizes nobody here chooses.
 */
function attribution(
  center: number,
  baseline: number,
  label: string,
  size: number,
  fill: string,
): string {
  const heartSize = size + 2;
  const gap = 7;
  // Fraunces averages a little over half the em per character; erring wide
  // only nudges the pair a hair left of true centre.
  const width = heartSize + gap + label.length * size * 0.57;
  const left = center - width / 2;
  return `<g>
    ${heartPath(left, baseline - heartSize + 2, heartSize, HEART)}
    <text x="${r(left + heartSize + gap)}" y="${baseline}" font-family="${FONT}" font-size="${size}" font-weight="${FONT_WEIGHT}" fill="${fill}">${escapeXml(label)}</text>
  </g>`;
}

/**
 * The QR code card: a self-contained SVG the size of a small poster tile,
 * carrying the organization's name, a join invitation, and the QR code.
 * Suitable for downloading, printing, and hot-linking from external websites.
 */
export function qrCardSvg(options: QrCardOptions): string {
  const name = options.organizationName.trim();
  const title = options.title ?? "Bli støttemedlem";
  const hint = options.hint ?? "Skann med mobilen — betal med Vipps";
  const footer = options.footer ?? "støttemedlem.no";

  const dark = options.theme === "dark";
  const tones = materialTones(dark ? "dark" : "light", options.backdrop);
  const eyebrow = dark || options.backdrop === "none" ? tones.deep : EYEBROW;

  const qr = qrModulesPath(options.joinUrl, { heart: true });
  const { path, moduleCount } = qr;
  // The dark card's code sits on a white tile, drawn a little smaller so the
  // tile leaves it a quiet zone inside the same square.
  const tileSize = 280;
  const qrSize = tones.tile ? 236 : 264;
  const qrX = (QR_CARD_WIDTH - qrSize) / 2;
  const qrY = 128 + (264 - qrSize) / 2;
  const scale = qrSize / moduleCount;
  const center = QR_CARD_WIDTH / 2;
  const ground =
    tones.ground === "none"
      ? ""
      : `<rect x="8" y="8" width="${QR_CARD_WIDTH - 16}" height="${QR_CARD_HEIGHT - 16}" rx="24" fill="${tones.ground}" stroke="${tones.edge}" stroke-width="2"/>\n  `;
  const tile = tones.tile
    ? `<rect x="${(QR_CARD_WIDTH - tileSize) / 2}" y="${128 + (264 - tileSize) / 2}" width="${tileSize}" height="${tileSize}" rx="14" fill="${CARD}"/>\n  `
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${QR_CARD_WIDTH} ${QR_CARD_HEIGHT}" width="${QR_CARD_WIDTH}" height="${QR_CARD_HEIGHT}" role="img" aria-label="${escapeXml(`${title} i ${name}`)}">
  <title>${escapeXml(`${title} i ${name}`)}</title>
  ${ground}<text x="${center}" y="64" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="${FONT_WEIGHT}" letter-spacing="2.5" fill="${eyebrow}">${escapeXml(title.toUpperCase())}</text>
  <text x="${center}" y="99" text-anchor="middle" font-family="${FONT}" font-size="${nameFontSize(name)}" font-weight="${FONT_WEIGHT}" fill="${tones.ink}">${escapeXml(name)}</text>
  ${tile}<g transform="translate(${qrX} ${qrY}) scale(${scale})">
    <path d="${path}" fill="${INK}"/>
    ${qrHeartMark(qr)}
  </g>
  <text x="${center}" y="434" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="${FONT_WEIGHT}" fill="${tones.muted}">${escapeXml(hint)}</text>
  <line x1="48" y1="458" x2="${QR_CARD_WIDTH - 48}" y2="458" stroke="${tones.hairline}" stroke-width="2"/>
  ${attribution(center, 489, footer, 13, tones.faint)}
</svg>
`;
}
