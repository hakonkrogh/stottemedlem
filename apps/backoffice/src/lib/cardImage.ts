import { env } from "cloudflare:workers";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import wasm from "@resvg/resvg-wasm/index_bg.wasm";
import { type EmbeddedImage, embeddedImage, MEMBER_CARD_WIDTH } from "@stottemedlem/qr";
import { CARD_FONT_DATA_URI, CARD_FONT_FAMILY } from "./cardFont";

/**
 * Turning a card into a real picture.
 *
 * There are two: the member's own (specs/concepts/member-card.md) and the
 * organization's QR card (specs/use-cases/promote-with-qr-card.md). The
 * member's card is rasterized here, and so is the plain QR code an
 * organization downloads as PNG: a code is drawn once, as SVG, and whoever
 * wants pixels rasterizes THAT drawing, so no second renderer can hand out a
 * code that looks different (qr-codes.md). The organization's card and the
 * rest of its promotional material are rasterized here too, when a PNG is
 * asked for. Both cards are set in the typeface `cardFont.ts`
 * carries; the plain code has no text on it at all.
 *
 * A shared card has to preview in a social feed and travel in an email, and
 * neither accepts SVG — so the same drawing is rasterized here. Two things a
 * Worker does not have and therefore ships with the code:
 *
 *  - **A WebAssembly renderer.** Workers cannot compile WebAssembly at
 *    runtime, so the module is imported (the Cloudflare Vite plugin emits it
 *    beside the bundle) rather than fetched.
 *  - **Fonts.** There is no system font to fall back on: text drawn in a font
 *    the renderer does not hold renders as nothing at all. The card's one
 *    typeface is embedded (see `cardFont.ts`), and it is the same Fraunces the
 *    rest of the product is set in.
 */

let wasmReady: Promise<void> | null = null;
let fontBytes: Uint8Array | null = null;

function decodeFont(): Uint8Array {
  if (fontBytes) return fontBytes;
  // Vite inlines the file as a base64 data URI; the renderer wants the bytes.
  const base64 = CARD_FONT_DATA_URI.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  fontBytes = bytes;
  return bytes;
}

/**
 * Render a card SVG to a PNG.
 *
 * `width` is the pixel width to render at; the card's own aspect ratio is
 * kept, so asking for a wider image gives a sharper one rather than a
 * differently shaped one.
 */
export async function renderCardPng(
  svg: string,
  width = MEMBER_CARD_WIDTH,
): Promise<Uint8Array<ArrayBuffer>> {
  wasmReady ??= initWasm(wasm as WebAssembly.Module);
  await wasmReady;

  const renderer = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      fontBuffers: [decodeFont()],
      defaultFontFamily: CARD_FONT_FAMILY,
      // There are none, and letting the renderer look for them only costs time.
      loadSystemFonts: false,
    },
  });
  return new Uint8Array(renderer.render().asPng());
}

/**
 * The same picture, drawn once and kept.
 *
 * Rasterizing is by an order of magnitude the most expensive thing this
 * product asks a Worker to do — far more than a whole ordinary request — while
 * the card itself changes only when something on it changes: a new period,
 * another heart, a recruit, a new name or logo. So the drawing decides the
 * address. The key is a digest of the SVG, which means there is nothing to
 * invalidate and nothing to remember: a card that has changed simply asks for
 * a picture that does not exist yet and gets drawn, and a card that has not
 * is read back instead of redrawn.
 *
 * Kept under the card's own token so the stored pictures of one member's card
 * stay findable — and so a member erased from the register takes their
 * pictures with them.
 */
export async function storedCardPng(
  cardToken: string,
  svg: string,
  width = MEMBER_CARD_WIDTH,
): Promise<Uint8Array<ArrayBuffer>> {
  const key = await cardImageKey(cardToken, svg, width);
  const stored = await env.MEDIA.get(key);
  if (stored) return new Uint8Array(await stored.arrayBuffer());

  const png = await renderCardPng(svg, width);
  // Keeping the picture is an optimization, never the point: a bucket that
  // will not take it must not cost the member their card.
  try {
    await env.MEDIA.put(key, png);
  } catch {
    // Drawn is drawn — the next asker simply draws it again.
  }
  return png;
}

/** Where one drawing of one card lives: `cards/<token>/<digest of the drawing>.png`. */
async function cardImageKey(cardToken: string, svg: string, width: number): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${width}:${svg}`));
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `cards/${encodeURIComponent(cardToken)}/${hex}.png`;
}

/**
 * The organization's logo as a data URI, or null when it has none.
 *
 * The card must be one self-contained file: a rasterizer cannot follow a link
 * out to R2, and neither can a mail client reading the card offline. So the
 * logo is carried inside the drawing rather than referenced.
 *
 * WebP is skipped deliberately (see `embeddedImage`): the renderer cannot
 * decode it, and a card with a blank hole where the logo should be is worse
 * than a card with no logo at all.
 */
export async function orgLogoDataUri(logoKey: string | null): Promise<string | null> {
  return (await orgEmbeddedImage(logoKey))?.href ?? null;
}

/** A stored org image (logo or banner) to carry inside a drawing, with its size. */
export async function orgEmbeddedImage(key: string | null): Promise<EmbeddedImage | null> {
  if (!key) return null;
  const object = await env.MEDIA.get(key);
  if (!object) return null;
  return embeddedImage(new Uint8Array(await object.arrayBuffer()));
}
