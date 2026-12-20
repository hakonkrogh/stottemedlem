/**
 * The member's card (specs/concepts/member-card.md) — a supporting member's
 * proof that they back an organization, drawn as one self-contained SVG.
 *
 * One drawing, every surface: it is what the member sees on their own page,
 * what a social feed previews when they share the address, and (rasterized)
 * what rides along with their receipt. Keeping it a single artifact is the
 * point — the card someone shares must be the card they were shown.
 *
 * The layout (chosen 2026-09-01 from a field study of wallet passes, badges
 * and streak cards): an identity band across the top — the organization's
 * logo and name on the left, the valid year in the corner on the
 * right — then the member's name large, their years as a count inside one big
 * heart (the streak) and a celebratory line, and last a footer carrying the
 * product's name on the left and the QR code on the right.
 * The footer is where the code went once it became small enough to sit in one
 * (2026-09-09): it used to be a block in the middle of the card, because the
 * address it carried was long enough to need forty-odd modules a side. It now
 * carries a short scan address instead, which halves the modules, so the code
 * takes a corner and the member has the whole middle. The attribution came
 * down into the footer with it and stepped up a size, because beside the code
 * it is the product signing the card rather than a footnote under it.
 * The text sits on a scale of four sizes (2026-09-04): the member's name, a
 * title step for the organization, one middle step for the headline and the
 * year, and one small step for every caption. A line that does not fit steps
 * DOWN the scale rather than shrinking point by point, so it lands on a size
 * the card already uses instead of a twelfth one. The member's name is the
 * exception (2026-09-22): it never steps down, it wraps, so every member's
 * name is the same size and a sheet of printed cards reads as one set. The
 * organization's name also BREAKS before it runs the width of the band: past
 * about twenty characters it sets as a block of two or three lines beside the
 * logo, which reads as a title where one long line read as a caption.
 * A "STØTTEMEDLEM" label used to sit over the name; it said what the card
 * already is, and went.
 * The card stays colour-neutral white and ink so any organization's logo sits
 * comfortably in the band, and the heart red is the ONLY colour on it. The
 * brand's moss green drew the rule under the band and the valid year until
 * 2026-09-09; it went because a card presents a member and their
 * organization, and the product's own colour was a third voice in that
 * (specs/concepts/brand-palette.md). The band used to carry a
 * deeper cream fill and a gold label; both went 2026-09-04 with the palette
 * refresh. The card itself was cream until the same day: on the cream page it
 * barely lifted off the ground, so it is white now, and the QR code sits
 * straight on it instead of on a white panel of its own (there is nothing
 * brighter than the card left to make a panel from).
 * The card draws NO rules (2026-09-21). It drew two: an ink rule under the
 * band and a pale hairline over the footer, and the two disagreed on colour,
 * weight and extent, so they read as a mistake rather than a hierarchy (the
 * band's was the darkest line on the card, darker than the card's own edge;
 * the footer's was too pale to be seen in the raster). Now the band is
 * divided from the member by space alone, and the footer is a cream field
 * with the card's rounded bottom: the product signs the card on its own
 * paper. One field, at the bottom, which is why it does not compete with an
 * organization's mark the way the old band fill did.
 * Two inks for words, not three: the organization's name and the years line
 * used to sit in a "deep" brown one shade off the member's name, which read
 * as the same ink rendered inconsistently. They are the name's ink now.
 *
 * Two constraints shape the drawing:
 *  - **No emoji.** The card is rasterized on a server with exactly one
 *    embedded font and no colour-emoji font, so every heart — including the
 *    brand mark in the attribution — is a vector path, which
 *    specs/concepts/brand-mark.md explicitly allows for surfaces that cannot
 *    rely on emoji fonts.
 *  - **Upright, and only upright.** A picture cannot reflow, and the surface
 *    that matters is a phone: an across-the-page card poured into a phone's
 *    width shrinks its QR code to something nobody can scan and its captions
 *    to something nobody can read. The card is laid out down the page so it
 *    is readable and scannable where it is actually held. A wide variant used
 *    to exist alongside it, purely because link previews show 1.91:1
 *    uncropped; it was dropped 2026-08-31 — one card, drawn once, is worth
 *    more than a preview that crops well.
 *
 * Nothing here is placed at a hand-picked y: the layout stacks its blocks and
 * centres the stack, so a first-year member and a decade-long one both get a
 * balanced card instead of one with a hole in it.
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
  MUTED,
  type QrCode,
  qrHeartMark,
  qrModulesPath,
  r,
} from "./brand.js";

/**
 * Card canvas — upright, because a phone is where a member looks at their card
 * and where they hold its QR code up to a camera. There is exactly ONE card
 * (decided 2026-08-31): a second, wide version previewed better in a social
 * feed but meant two drawings to keep saying the same thing, and the card a
 * member is shown must be the card they share.
 */
export const MEMBER_CARD_WIDTH = 760;
/**
 * The card's edge sits this far in from the canvas, all round: the margin is
 * room for its shadow.
 */
export const MEMBER_CARD_INSET = 20;
/**
 * The card has a credit card's shape (ID-1, 53.98 x 85.60 mm, stood upright)
 * and a credit card's corners (3.18 mm), so the printed card cut along its
 * edge is a card that fits a wallet's card slot (specs/concepts/member-card.md).
 */
const EDGE_WIDTH = MEMBER_CARD_WIDTH - MEMBER_CARD_INSET * 2;
const EDGE_HEIGHT = Math.round((EDGE_WIDTH * 85.6) / 53.98);
export const MEMBER_CARD_HEIGHT = EDGE_HEIGHT + MEMBER_CARD_INSET * 2;
/** The card's corner radius, in the card's own units. */
export const MEMBER_CARD_RADIUS = Math.round((EDGE_WIDTH * 3.18) / 53.98);

/** The canvas — what an `<img>` needs to reserve space. */
export function memberCardSize(): { width: number; height: number } {
  return { width: MEMBER_CARD_WIDTH, height: MEMBER_CARD_HEIGHT };
}

/**
 * The heart of a lapsed card: still there, no longer cheering. A neutral warm
 * grey, in the card's own family of tones: it was a pinkish tan until
 * 2026-09-21, which sat between the red and the browns and belonged to
 * neither.
 */
const HEART_PAST = "#c9c0b4";
/**
 * The footer's field: the palette's cream, a shade under the page's, so the
 * product signs the card on its own paper (specs/concepts/member-card.md).
 * It replaced the rule that closed the member's half (2026-09-21): a field
 * needs no line to say where it starts, and the card's white edge and shadow
 * still lift it off the cream page.
 */
const FOOTER_FIELD = "#f6f1e7";
/** The ring around the organization's logo: the card's own edge, drawn round. */
const LOGO_RING = EDGE;

export interface MemberCardOptions {
  /** The member's own name; falls back to a neutral label when unknown. */
  memberName?: string | null;
  /**
   * Their place in the order of people who started backing this organization
   * (specs/concepts/member-number.md), the one thing on the card that never
   * changes. Absent on a card drawn for a member who has none.
   */
  memberNumber?: number | null;
  organizationName: string;
  /** Supported annual periods — the count shown inside the streak heart (specs/concepts/scorecard.md). */
  hearts: number;
  /** Shown only when there are any — a zero is not worth showing. */
  recruits?: number;
  /** The period the card is good for, as people read it: "2026". */
  periodText: string;
  /** Whether that period is the current one. A lapsed card still tells the truth. */
  lapsed?: boolean;
  /** Where the QR code leads — the join page, carrying the member's referral. */
  joinUrl: string;
  /**
   * The organization's logo as a self-contained data URI. Anything else would
   * make the card depend on a second request that a rasterizer or an offline
   * reader cannot make.
   */
  logoDataUri?: string | null;
}

/**
 * Fraunces averages a little over half the em per character. The estimate was
 * calibrated against the font's Black cut and kept after the embedded face
 * became the brand's 650 cut (2026-09-01, narrower): erring wide is
 * deliberate, because a line that overruns the card in the shared PNG is
 * worse than one shrunk a step early.
 */
const WIDTH_PER_POINT = 0.57;

function estimateWidth(text: string, size: number): number {
  return text.length * size * WIDTH_PER_POINT;
}

/**
 * The card's type scale: the member's name, the organization's name under it,
 * a middle step, a small step. Four sizes and no others, so the card reads as
 * one voice rather than a ladder of near-misses (it used to set text at twelve
 * sizes). The `title` step exists because the band answers "member of what?"
 * and was reading as a caption at the middle step (2026-09-04). The small
 * step grew from 16 to 18 when the footer rose (2026-10-26): the credit-card
 * shape had left room under the member, and the scan caption was the line
 * on the card hardest to read at arm's length. The title step grew from 32
 * to 36 when the band rose after it (2026-10-26): the footer had grown into
 * the member's spare room, and the band, the organization's half, was the
 * smallest thing left on the card. Every step grew again for print
 * (2026-11-02): a card printed at credit-card size is 0.2125 pt per unit, so
 * the old small step was under 4 pt on paper. The heart gave up the room.
 */
const TYPE = { name: 68, title: 48, middle: 34, small: 28 };

/**
 * The room between the years line and the recruit line under it. Both lines
 * grew a step of the scale (2026-09-10, the member's half was reading small
 * beside a 200 pt heart), so the gap grew with them, and again with the
 * print sizes (2026-11-02).
 */
const RECRUIT_GAP = 56;

/** The room between "Tredje året" and "som støttemedlem!" under it: one sentence on two lines. */
const HEADLINE_REST_GAP = 44;

/** Norwegian writes the ordinals up to twelve as words and the rest as digits. */
const ORDINALS = [
  "Første",
  "Andre",
  "Tredje",
  "Fjerde",
  "Femte",
  "Sjette",
  "Sjuende",
  "Åttende",
  "Niende",
  "Tiende",
  "Ellevte",
  "Tolvte",
];

/**
 * The room between the member's name and their number under it
 * (specs/concepts/member-number.md). The number belongs to the name: it is
 * the same person said a second way, so it sits closer to it than the heart
 * below does, and at the caption size, in capitals: it is a quiet permanent
 * fact, not a second headline competing with the name it labels.
 */
const NUMBER_GAP = 16;

/**
 * Fit a line by stepping down the given sizes, and only then cut it. Names are
 * the one thing on this card that belongs to a person, so the card bends
 * before it truncates — but it bends to the next step of the scale, never to
 * an in-between size.
 */
function fitScaled(text: string, maxWidth: number, sizes: number[]) {
  for (const size of sizes) if (estimateWidth(text, size) <= maxWidth) return { value: text, size };
  const size = sizes[sizes.length - 1] ?? TYPE.small;
  const maxChars = Math.floor(maxWidth / (size * WIDTH_PER_POINT));
  const value = text.length > maxChars ? `${text.slice(0, Math.max(1, maxChars - 1))}…` : text;
  return { value, size };
}

/**
 * The member's name, at ONE size on every card (2026-09-22). It used to step
 * down the scale to fit, so a short name printed at 56 and a long one at 32,
 * and a sheet of cards for one organization looked like names of different
 * rank. Now a name too wide for one line wraps onto two at the same size,
 * or three when two will not hold it (2026-11-02, the print sizes), never
 * mid-word; only a name that cannot be broken to fit is cut. The size
 * sits between the old two steps: big enough to be the card's subject, small
 * enough that most names still take one line.
 */
function fitMemberName(name: string, maxWidth: number): { lines: string[]; size: number } {
  const size = TYPE.name;
  const fits = (text: string) => estimateWidth(text, size) <= maxWidth;
  if (fits(name)) return { lines: [name], size };
  const words = name.split(/\s+/).filter(Boolean);
  const lines =
    wrapEvenly(words, 2, fits) ?? (words.length >= 3 ? wrapEvenly(words, 3, fits) : null);
  if (lines) return { lines, size };
  return { lines: [fitScaled(name, maxWidth, [size]).value], size };
}

/** The room from one line of the member's name to the next, when it wraps. */
const NAME_LINE_GAP = 1.1;

/**
 * How long the band's name may run before it breaks. Room is not the only
 * question: a name of twenty-odd characters still fits beside the validity
 * corner, but it stretches the band into one thin line of text, and a block
 * of two lines beside the logo reads as a title instead. Counted in
 * characters, not points, so a name breaks the same way with or without a
 * logo taking room from it.
 */
const ORG_MEASURE = 20;

/**
 * The organization's name in the band — the answer to "supporting member of
 * what?", so after the member's own name it is the biggest text on the card.
 * A name past the measure, or past the room beside the validity corner, wraps
 * onto two or three lines, broken between words and as evenly as the words
 * allow, rather than shrinking to a whisper; only a name too long even for
 * three lines at the title step drops down the scale, wraps again, and is
 * truncated as a last resort.
 */
function fitOrgName(name: string, maxWidth: number): { lines: string[]; size: number } {
  const fits = (text: string, size: number) => estimateWidth(text, size) <= maxWidth;
  const words = name.split(/\s+/).filter(Boolean);
  for (const size of [TYPE.title, TYPE.middle, TYPE.small]) {
    // One line only while the name is short enough to read as one.
    if (name.length <= ORG_MEASURE && fits(name, size)) return { lines: [name], size };
    // Each extra line buys room at the same size; three is where the band ends.
    for (const lineCount of [2, 3]) {
      if (words.length < lineCount) continue;
      const lines = wrapEvenly(words, lineCount, (line) => fits(line, size));
      if (lines) return { lines, size };
    }
    // A name with no break in it takes the whole band rather than shrink.
    if (fits(name, size)) return { lines: [name], size };
  }
  const single = fitScaled(name, maxWidth, [TYPE.small]);
  return { lines: [single.value], size: single.size };
}

/**
 * The words on exactly `lineCount` lines, each fitting, as even as the words
 * allow — never mid-word. A break that would start a line with a little word
 * ("og", "i", "for") is avoided when a nearly-as-even one exists, because
 * "Skolekorps og / Ungdomsorkester" reads better than
 * "Skolekorps / og Ungdomsorkester". Null when no such wrap fits.
 */
function wrapEvenly(
  words: string[],
  lineCount: number,
  fits: (line: string) => boolean,
): string[] | null {
  let best: string[] | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  // Every way to cut the word list into lineCount non-empty runs.
  const walk = (from: number, cuts: number[]) => {
    if (cuts.length === lineCount - 1) {
      const bounds = [0, ...cuts, words.length];
      const lines = bounds.slice(1).map((to, i) => words.slice(bounds[i], to).join(" "));
      if (!lines.every(fits)) return;
      const lengths = lines.map((line) => line.length);
      const spread = Math.max(...lengths) - Math.min(...lengths);
      const smallStarts = cuts.filter((cut) => (words[cut]?.length ?? 0) <= 3).length;
      const cost = spread + smallStarts * 8;
      if (cost < bestCost) {
        best = lines;
        bestCost = cost;
      }
      return;
    }
    for (let cut = from; cut <= words.length - (lineCount - 1 - cuts.length); cut++) {
      walk(cut + 1, [...cuts, cut]);
    }
  };
  walk(1, []);
  return best;
}

interface TextOptions {
  size: number;
  fill: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  letterSpacing?: number;
}

function textEl(x: number, y: number, value: string, options: TextOptions): string {
  const parts = [
    `x="${r(x)}"`,
    `y="${r(y)}"`,
    `font-family="${FONT}"`,
    `font-size="${r(options.size)}"`,
    `fill="${options.fill}"`,
  ];
  if (options.weight) parts.push(`font-weight="${options.weight}"`);
  if (options.anchor && options.anchor !== "start") parts.push(`text-anchor="${options.anchor}"`);
  if (options.letterSpacing) parts.push(`letter-spacing="${options.letterSpacing}"`);
  return `<text ${parts.join(" ")}>${escapeXml(value)}</text>`;
}

/**
 * The streak: the member's years as a number inside one big heart — the brand
 * mark carrying the count, rather than a heart per year
 * (specs/concepts/scorecard.md). The number's ink box centres at 0.47 of the
 * heart's box — the shape's optical middle, tuned by eye between its red
 * centroid (0.433, measured from a rendered card; reads high for a wide
 * two-digit number) and its ink midpoint (0.51; reads low, the lobes carry
 * the mass). Fraunces digits span roughly 0 to 0.72 em, so half their ink
 * height is ~0.36 of the font size.
 */
function streakHeart(
  cx: number,
  top: number,
  size: number,
  count: number,
  lapsed: boolean,
): string {
  const digits = String(count).length;
  const numberSize = size * (digits >= 2 ? 0.3 : 0.4);
  const baseline = top + size * 0.47 + numberSize * 0.36;
  return `${heartPath(cx - size / 2, top, size, lapsed ? HEART_PAST : HEART)}
  ${textEl(cx, baseline, String(count), { size: numberSize, weight: FONT_WEIGHT, fill: CARD, anchor: "middle" })}`;
}

/**
 * The validity as a wallet-pass corner in the band's top right: the one thing
 * you check, in a fixed place. A current card shows the year alone, at the
 * organization name's title size and on its line, because a year in that
 * corner already reads as "valid for"; a word over it only made the year
 * smaller. The year keeps that size even when a long name steps down. A
 * lapsed card keeps a small label over the year, because there the word is
 * the news: it still tells the truth, just without the green.
 */
function validityCorner(rightX: number, centerY: number, periodText: string, lapsed: boolean) {
  const valueSize = TYPE.title;
  const value = (y: number) =>
    textEl(rightX, y, periodText, {
      size: valueSize,
      weight: FONT_WEIGHT,
      fill: lapsed ? MUTED : INK,
      anchor: "end",
    });
  const valueWidth = estimateWidth(periodText, valueSize);
  if (!lapsed) return { markup: value(centerY + valueSize * 0.35), width: valueWidth };

  const label = "STØTTET T.O.M.";
  const labelSize = TYPE.small;
  // letter-spacing widens the label beyond the plain estimate.
  const width = Math.max(estimateWidth(label, labelSize) + label.length * 2.4, valueWidth);
  const markup = `${textEl(rightX, centerY - valueSize * 0.4, label, {
    size: labelSize,
    weight: FONT_WEIGHT,
    fill: FAINT,
    letterSpacing: 2.4,
    anchor: "end",
  })}
  ${value(centerY + valueSize * 0.85)}`;
  return { markup, width };
}

/**
 * The margin the layout keeps around the QR code. The code's own quiet zone
 * is four modules; this is the room beyond it, so the code neither touches
 * its captions nor floats in a field of white.
 */
const QR_QUIET = 14;

/**
 * The room the code takes in the footer, quiet zone included, and the drawn
 * code inside it.
 *
 * The code used to be the second-biggest thing on the card, and it was that
 * big because of what it carried: the join address grew with the
 * organization's slug, which took the code past forty modules a side. It now
 * carries a short scan address of a fixed length (`memberScanUrl` in
 * @stottemedlem/core), which is roughly half as many modules, so the same
 * ink per module fits in a code a third narrower, and the code moved out of
 * the member's half of the card and into the footer
 * (specs/concepts/member-card.md).
 *
 * The footer rose from 160 to 190 (2026-10-26): the credit-card shape left
 * the member's half more room than it used, so the footer took some back and
 * spent it on the code, which is a fifth larger and that much easier to scan.
 */
const FOOTER_QR_PANEL = 190;
const FOOTER_QR_SIZE = FOOTER_QR_PANEL - QR_QUIET * 2;

/**
 * The band across the top: the organization's logo and name, with the
 * validity in the corner. It rose from 128 to 172 and the logo from 76 to
 * 100 (2026-10-26), the day after the footer rose: once the footer had taken
 * its share of the room the credit-card shape left under the member, the
 * band was the one part of the card still drawn for the smaller card, and
 * the organization's mark was the smallest picture on it. A band this tall
 * carries a logo a reader can actually recognize, and a three-line name at
 * the title step beside it.
 */
const BAND_HEIGHT = 172;
const LOGO_SIZE = 100;

/**
 * The QR code straight on the white card. It used to sit in a white panel of
 * its own when the card was cream; on a white card a panel would be white on
 * white, a frame drawn for its own sake, so the code's quiet zone does the
 * work alone.
 */
function qrCode(left: number, top: number, qrSize: number, qr: QrCode): string {
  const pad = QR_QUIET;
  return `<g transform="translate(${r(left + pad)} ${r(top + pad)}) scale(${r(qrSize / qr.moduleCount)})"><path d="${qr.path}" fill="${INK}"/>${qrHeartMark(qr)}</g>`;
}

/**
 * The card's frame: the white card, a hairline edge and a soft shadow, on
 * nothing at all. The canvas behind the card is transparent, so the card sits
 * on whatever page shows it instead of bringing its own ground along: a
 * painted backdrop looked like a darker slab around the card on the member's
 * page. The card is white rather than the page's cream so it lifts off that
 * page; the hairline edge is what keeps its shape on a white email ground.
 * The margin the card keeps from the canvas edge is room for its shadow.
 *
 * The footer's field is part of the frame: it fills the card from `fieldTop`
 * down, sharing the card's rounded bottom corners, and the edge is drawn over
 * it so the card keeps one outline.
 */
function frame(
  width: number,
  height: number,
  inner: number,
  radius: number,
  fieldTop: number,
): string {
  const w = width - inner * 2;
  const h = height - inner * 2;
  const bottom = height - inner;
  const field = `M ${inner} ${r(fieldTop)} H ${width - inner} V ${bottom - radius} a ${radius} ${radius} 0 0 1 -${radius} ${radius} H ${inner + radius} a ${radius} ${radius} 0 0 1 -${radius} -${radius} Z`;
  return `<defs>
    <filter id="card-shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#8a7355" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect x="${inner}" y="${inner}" width="${w}" height="${h}" rx="${radius}" fill="${CARD}" filter="url(#card-shadow)"/>
  <path d="${field}" fill="${FOOTER_FIELD}"/>
  <rect x="${inner}" y="${inner}" width="${w}" height="${h}" rx="${radius}" fill="none" stroke="${EDGE}" stroke-width="2"/>`;
}

/**
 * The brand attribution, with its heart drawn rather than typed
 * (specs/concepts/brand-attribution.md, specs/concepts/brand-mark.md).
 *
 * It sets at the scale's middle step rather than its small one: in the footer
 * it is a name beside the code, not a caption under the card, and at the small
 * step it read as a disclaimer. It stays in the muted ink, though: the size is
 * what gives it presence, and the darker ink belongs to the two names the card
 * is actually about.
 */
function attribution(left: number, baseline: number): string {
  const size = TYPE.middle;
  const label = "støttemedlem.no";
  const heartSize = size + 2;
  const gap = 10;
  return `${heartPath(left, baseline - heartSize + 3, heartSize, HEART)}
  ${textEl(left + heartSize + gap, baseline, label, { size, weight: FONT_WEIGHT, fill: MUTED })}`;
}

/**
 * The footer: the product's name on the left, the code that leads into the
 * organization's join page on the right, on the footer's own field.
 *
 * The two belong together (the name says whose card this is, the code is
 * what makes it recruit) and side by side they take a band of the card
 * instead of a column of it, which is what left the middle to the member
 * (specs/concepts/member-card.md). The invitation to scan is the one thing on
 * the card that asks the reader to do something, so it is set in the muted
 * ink rather than the faintest one (2026-09-21).
 */
function cardFooter(left: number, right: number, top: number, qr: QrCode): string {
  const middle = top + FOOTER_QR_PANEL / 2;
  return `${attribution(left, middle - 10)}
  ${textEl(left, middle + 40, "Skann og bli støttemedlem", { size: TYPE.small, fill: MUTED })}
  ${qrCode(right - FOOTER_QR_PANEL, top, FOOTER_QR_SIZE, qr)}`;
}

interface CardContent {
  memberName: string;
  /** "MEDLEM NR. 42", or null for a member who has no number. */
  memberNumberLine: string | null;
  orgName: string;
  hearts: number;
  headline: string;
  /** The rest of the headline on a line of its own, or null when it is all on one. */
  headlineRest: string | null;
  recruitLine: string | null;
  periodText: string;
  lapsed: boolean;
  logoDataUri: string | null;
  qr: QrCode;
  alt: string;
}

/** The organization's mark, always in a circle — as everywhere else it is shown. */
function logoCircle(cx: number, cy: number, size: number, dataUri: string): string {
  return `<clipPath id="logo-circle"><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(size / 2)}"/></clipPath>
  <circle cx="${r(cx)}" cy="${r(cy)}" r="${r(size / 2 + 3)}" fill="${CARD}" stroke="${LOGO_RING}" stroke-width="2"/>
  <image x="${r(cx - size / 2)}" y="${r(cy - size / 2)}" width="${r(size)}" height="${r(size)}" href="${escapeXml(dataUri)}" clip-path="url(#logo-circle)" preserveAspectRatio="xMidYMid slice"/>`;
}

/**
 * The card: an identity band across the top, then the member down the middle
 * of the page, at sizes a thumb-width screen can actually read and a camera
 * can scan.
 */
/**
 * The fixed skeleton every card is laid out on: the same numbers whatever the
 * card says. Kept apart from the drawing so that anything else needing to know
 * where a piece of the card LANDS reads it from here rather than measuring the
 * picture (specs/concepts/member-card.md).
 */
function cardFrame() {
  const width = MEMBER_CARD_WIDTH;
  const height = MEMBER_CARD_HEIGHT;
  const inner = MEMBER_CARD_INSET;
  const pad = 40;
  const left = inner + pad;
  const right = width - inner - pad;
  // The band: logo and organization on the left, validity in the corner, and
  // nothing drawn under it: space divides it from the member.
  const bandHeight = BAND_HEIGHT;
  const bandBottom = inner + bandHeight;
  // The footer sits against the bottom of the card on its own field, whose
  // top edge closes the member's half.
  const footerTop = height - inner - 30 - FOOTER_QR_PANEL;
  const fieldTop = footerTop - 26;
  return {
    width,
    height,
    inner,
    left,
    right,
    center: width / 2,
    columnWidth: right - left,
    bandBottom,
    bandCenter: inner + bandHeight / 2,
    footerTop,
    fieldTop,
    bodyTop: bandBottom,
    bodyHeight: fieldTop - bandBottom,
  };
}

/**
 * The member's own half: their name, the heart under it, and the lines under
 * that. Everything here moves with what the card says, so it is computed once
 * and both the drawing and `memberCardNameBand` read the same numbers.
 */
function memberBlock(
  frame: ReturnType<typeof cardFrame>,
  content: Pick<
    CardContent,
    "memberName" | "memberNumberLine" | "hearts" | "headline" | "headlineRest" | "recruitLine"
  >,
) {
  const name = fitMemberName(content.memberName, frame.columnWidth);
  const nameLineGap = name.size * NAME_LINE_GAP;
  const nameAdvance = name.size * 0.92 + (name.lines.length - 1) * nameLineGap;
  // The member's number rides under their name, inside the stack, so the block
  // still centres itself between the band and the rule.
  const numberAdvance = content.memberNumberLine ? NUMBER_GAP + TYPE.small : 0;

  // The streak grew when the QR code left the middle of the card: the member's
  // half is the member's, and the heart is what says how long they have been
  // one (specs/concepts/scorecard.md). The three lines around it (the name
  // above, the years line and the recruit line below) each sit a step higher
  // on the scale than the band and the footer, because this half is the card.
  const heartSize = 250;
  const headline =
    content.hearts > 0
      ? fitScaled(content.headline, frame.columnWidth, [TYPE.title, TYPE.middle])
      : null;
  const restAdvance = content.headlineRest ? HEADLINE_REST_GAP : 0;
  // Heart, headline, and the recruit line under it, absent entirely at zero.
  const streakBlock = headline
    ? heartSize + 10 + headline.size + restAdvance + (content.recruitLine ? RECRUIT_GAP : 0)
    : 0;

  const blockHeight = nameAdvance + numberAdvance + 30 + streakBlock;
  const blockTop = frame.bodyTop + (frame.bodyHeight - blockHeight) / 2;
  const heartTop = blockTop + nameAdvance + numberAdvance + 30;
  const headlineBaseline = heartTop + heartSize + 10 + (headline?.size ?? 0) * 0.74;

  return {
    name,
    nameAdvance,
    blockTop,
    nameBaselines: name.lines.map((_, index) => blockTop + name.size * 0.74 + index * nameLineGap),
    numberBaseline: blockTop + nameAdvance + NUMBER_GAP + TYPE.small * 0.74,
    heartSize,
    heartTop,
    headline,
    headlineBaseline,
    headlineRestBaseline: headlineBaseline + restAdvance,
    recruitBaseline: headlineBaseline + restAdvance + RECRUIT_GAP,
  };
}

function drawCard(content: CardContent): string {
  const metrics = cardFrame();
  const { width, height, inner, left, right, center, bandCenter, footerTop, fieldTop } = metrics;

  const hasLogo = Boolean(content.logoDataUri);
  const logoSize = LOGO_SIZE;
  const corner = validityCorner(right, bandCenter, content.periodText, content.lapsed);
  const orgLeft = hasLogo ? left + logoSize + 22 : left;
  const org = fitOrgName(content.orgName, right - corner.width - 28 - orgLeft);
  // One line sits on the band's centre; several straddle it.
  const orgLineGap = org.size * 1.1;
  const orgFirstBaseline = bandCenter + org.size * 0.35 - ((org.lines.length - 1) * orgLineGap) / 2;

  const {
    name,
    nameBaselines,
    numberBaseline,
    heartSize,
    heartTop,
    headline,
    headlineBaseline,
    headlineRestBaseline,
    recruitBaseline,
  } = memberBlock(metrics, content);

  return `${frame(width, height, inner, MEMBER_CARD_RADIUS, fieldTop)}
${hasLogo ? `  ${logoCircle(left + logoSize / 2, bandCenter, logoSize, content.logoDataUri ?? "")}\n` : ""}  ${org.lines
    .map((line, index) =>
      textEl(orgLeft, orgFirstBaseline + index * orgLineGap, line, {
        size: org.size,
        weight: FONT_WEIGHT,
        fill: INK,
      }),
    )
    .join("\n  ")}
  ${corner.markup}

  ${name.lines
    .map((line, index) =>
      textEl(center, nameBaselines[index] ?? 0, line, {
        size: name.size,
        weight: FONT_WEIGHT,
        fill: INK,
        anchor: "middle",
      }),
    )
    .join("\n  ")}
${
  content.memberNumberLine
    ? `  ${textEl(center, numberBaseline, content.memberNumberLine, { size: TYPE.small, weight: FONT_WEIGHT, fill: MUTED, letterSpacing: 2.4, anchor: "middle" })}\n`
    : ""
}${
  headline
    ? `  ${streakHeart(center, heartTop, heartSize, content.hearts, content.lapsed)}
  ${textEl(center, headlineBaseline, headline.value, { size: headline.size, weight: FONT_WEIGHT, fill: content.lapsed ? MUTED : INK, anchor: "middle" })}
${content.headlineRest ? `  ${textEl(center, headlineRestBaseline, content.headlineRest, { size: TYPE.middle, weight: FONT_WEIGHT, fill: INK, anchor: "middle" })}\n` : ""}${content.recruitLine ? `  ${textEl(center, recruitBaseline, content.recruitLine, { size: TYPE.middle, fill: MUTED, anchor: "middle" })}\n` : ""}`
    : ""
}
  ${cardFooter(left, right, footerTop, content.qr)}`;
}

/** Everything the card's layout derives from: its words and its counts. */
type CardWords = Pick<
  MemberCardOptions,
  "memberName" | "organizationName" | "hearts" | "recruits" | "lapsed" | "memberNumber"
>;

/**
 * What the card is going to SAY, tidied: the words and counts every other part
 * of the drawing is derived from. Cheap on purpose, so asking where a line
 * lands never costs a QR code.
 */
function cardWords(options: CardWords) {
  const hearts = Math.max(0, Math.floor(options.hearts));
  const recruits = Math.max(0, Math.floor(options.recruits ?? 0));
  const lapsed = Boolean(options.lapsed);
  // A number is a whole, positive place in a queue or it is nothing, and a
  // zero would claim a place nobody can hold (specs/concepts/member-number.md).
  const memberNumber =
    options.memberNumber && options.memberNumber > 0 ? Math.floor(options.memberNumber) : null;
  return {
    memberNumber,
    memberNumberLine: memberNumber ? `MEDLEM NR. ${memberNumber}` : null,
    hearts,
    lapsed,
    orgName: options.organizationName.trim(),
    memberName: options.memberName?.trim() || "Støttemedlem",
    // A current card names the year the member is in, and cheers. A lapsed one
    // counts the years instead: "Tredje året" would say it is still running.
    headline: lapsed
      ? `${hearts} år som støttemedlem`
      : `${ORDINALS[hearts - 1] ?? `${hearts}.`} året`,
    headlineRest: lapsed ? null : "som støttemedlem!",
    recruitLine:
      recruits > 0 ? `Vervet ${recruits} ${recruits === 1 ? "medlem" : "medlemmer"}` : null,
  };
}

/**
 * The strip of the card that holds the member's name and NOTHING else: under
 * the identity band's rule, above the heart, between the column's own margins.
 * Given as fractions of the card, so a reader can find it whatever size the
 * card is being shown at.
 *
 * It exists so a surface showing the card can ask a plain question about the
 * picture it actually got: are the words on it? A card whose name strip is
 * blank has lost its text, and that is a card the product must not hand anyone
 * in silence (specs/concepts/member-card.md).
 */
export function memberCardNameBand(options: CardWords): {
  top: number;
  bottom: number;
  left: number;
  right: number;
} {
  const metrics = cardFrame();
  const words = cardWords(options);
  const { blockTop, nameAdvance } = memberBlock(metrics, words);
  return {
    top: blockTop / metrics.height,
    bottom: (blockTop + nameAdvance) / metrics.height,
    left: metrics.left / metrics.width,
    right: metrics.right / metrics.width,
  };
}

/**
 * The tone of a piece of the card that has not arrived yet: the card's own
 * hairline, a shade deeper, so the skeleton reads as the card's paper with its
 * ink still missing rather than as a grey loading widget.
 */
const WAITING = "#ece3d4";
/**
 * The heart while the card is still coming. It is the only shape on the
 * skeleton that keeps its own identity, because it is the only shape on the
 * card that is not a line of text, so the reader sees a heart the whole time
 * and the drawing merely gives it its colour (specs/concepts/member-card.md).
 */
const WAITING_HEART = "#f2d3d3";

/** A line of text that has not arrived: a rounded bar where its ink will land. */
function waitingBar(x: number, y: number, width: number, height: number): string {
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(width)}" height="${r(height)}" rx="${r(Math.min(height, 12) / 2)}" fill="${WAITING}"/>`;
}

/** The same bar, centred on the card's middle. */
function waitingBarCentered(cx: number, y: number, width: number, height: number): string {
  return waitingBar(cx - width / 2, y, width, height);
}

/**
 * The card before its drawing arrives (specs/concepts/member-card.md).
 *
 * It is laid out by the SAME functions as the card itself (`cardFrame` and
 * `memberBlock`), so it is not a likeness of the card but the card's own
 * skeleton: identical shape, identical margins, and above all a heart at
 * exactly the place and size the drawn one will take. That is what lets the
 * card arrive by fading in rather than by appearing: nothing moves, and the
 * heart the reader was already watching simply gains its colour and its count.
 *
 * Everything that is words is a bar; the heart is the heart. The beating is
 * not here: it belongs to the page showing this, which is where a reader's
 * preference for stillness is known.
 */
export function memberCardSkeletonSvg(options?: CardWords): string {
  // Given the card's words, the skeleton is laid out on exactly them, never
  // on them mixed with a default: that would add a line the card does not
  // have and move the heart off the drawn one.
  const words = cardWords(
    // With nothing known about the member, the skeleton still stands on a
    // card's ordinary proportions: a name, a number under it, one heart.
    options ?? { organizationName: "", memberName: "", memberNumber: 1, hearts: 1 },
  );
  const metrics = cardFrame();
  const { width, height, inner, left, right, center, columnWidth, bandCenter } = metrics;
  const { footerTop, fieldTop } = metrics;
  const block = memberBlock(metrics, words);

  const logoSize = LOGO_SIZE;
  const logoCx = left + logoSize / 2;
  const orgLeft = left + logoSize + 22;
  const orgWidth = Math.min(320, right - 150 - orgLeft);
  const orgBar = TYPE.title * 0.8;

  const heart = block.headline
    ? `<g data-card-heart>${heartPath(center - block.heartSize / 2, block.heartTop, block.heartSize, WAITING_HEART)}</g>
  ${waitingBarCentered(center, block.headlineBaseline - block.headline.size * 0.72, columnWidth * 0.55, block.headline.size * 0.72)}${
    words.headlineRest
      ? `
  ${waitingBarCentered(center, block.headlineRestBaseline - TYPE.middle * 0.74, columnWidth * 0.45, TYPE.middle * 0.8)}`
      : ""
  }`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="presentation" aria-hidden="true">
  ${frame(width, height, inner, MEMBER_CARD_RADIUS, fieldTop)}
  <circle cx="${r(logoCx)}" cy="${r(bandCenter)}" r="${r(logoSize / 2 + 3)}" fill="${WAITING}"/>
  ${waitingBar(orgLeft, bandCenter - orgBar - 6, orgWidth, orgBar)}
  ${waitingBar(orgLeft, bandCenter + 6, orgWidth * 0.66, orgBar)}
  ${waitingBar(right - 120, bandCenter - 24, 120, 14)}
  ${waitingBar(right - 92, bandCenter + 2, 92, 22)}

  ${waitingBarCentered(center, block.blockTop + block.nameAdvance * 0.12, columnWidth * 0.78, block.nameAdvance * 0.76)}
  ${words.memberNumberLine ? waitingBarCentered(center, block.numberBaseline - TYPE.small * 0.74, 180, TYPE.small * 0.8) : ""}
  ${heart}
  ${words.recruitLine ? waitingBarCentered(center, block.recruitBaseline - TYPE.middle * 0.74, columnWidth * 0.4, TYPE.middle * 0.8) : ""}

  ${waitingBar(left, footerTop + FOOTER_QR_PANEL / 2 - 30, 260, 26)}
  ${waitingBar(left, footerTop + FOOTER_QR_PANEL / 2 + 14, 190, 14)}
  <rect x="${r(right - FOOTER_QR_PANEL + QR_QUIET)}" y="${r(footerTop + QR_QUIET)}" width="${r(FOOTER_QR_SIZE)}" height="${r(FOOTER_QR_SIZE)}" rx="8" fill="${WAITING}"/>
</svg>
`;
}

export function memberCardSvg(options: MemberCardOptions): string {
  const words = cardWords(options);
  const { hearts, lapsed, orgName, memberName, memberNumber } = words;
  const { width, height } = memberCardSize();

  const content: CardContent = {
    ...words,
    periodText: options.periodText,
    logoDataUri: options.logoDataUri ?? null,
    qr: qrModulesPath(options.joinUrl, { heart: true }),
    alt: `Medlemsbevis: ${memberName} er støttemedlem${
      memberNumber ? ` nr. ${memberNumber}` : ""
    } i ${orgName}${hearts > 0 ? ` på ${hearts}. året` : ""}, ${
      lapsed ? `støttet til og med ${options.periodText}` : `gyldig ${options.periodText}`
    }.`,
  };

  const body = drawCard(content);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(content.alt)}">
  <title>${escapeXml(content.alt)}</title>
  <style>text{font-variation-settings:'SOFT' 50}</style>
  ${body}
</svg>
`;
}
