import { getOrganizationBySlug } from "@stottemedlem/db";
import {
  isPhotoKind,
  MATERIAL_SIZES,
  type MaterialBackdrop,
  type MaterialKind,
  type MaterialTheme,
  materialSvg,
  PHOTO_SIZES,
  type PhotoKind,
  photoCardSvg,
  photoKindParts,
  QR_CARD_WIDTH,
  qrCardSvg,
  qrSvg,
} from "@stottemedlem/qr";
import type { APIRoute } from "astro";
import { withEmbeddedCardFont } from "../../../lib/cardFont";
import { orgEmbeddedImage, renderCardPng } from "../../../lib/cardImage";
import { getDb } from "../../../lib/db";
import { readableJoinUrl, shareableJoinUrl } from "../../../lib/joinLinks";

/**
 * An organization's QR code card (and plain QR code) as an image.
 *
 * This is the stable address external websites hot-link to embed the card, the
 * picture the back office shows the administrator, and the download source
 * behind it:
 *
 *   GET /bli-medlem/[slug]/qr                        → card as SVG (default)
 *   GET /bli-medlem/[slug]/qr?variant=qr&format=png  → plain QR code as PNG
 *   GET /bli-medlem/[slug]/qr?variant=qr&format=svg  → plain QR code as SVG
 *   ?variant=poster|square|story|banner|screen|button  → the card's siblings
 *   ?theme=dark     the dark edition (everything but the plain code)
 *   ?backdrop=none  without the picture's own ground, see-through, for laying
 *                   on something else (everything but the plain code)
 *   ?format=png     a raster instead of the SVG
 *   ?download=1     serve as attachment
 *   ?variant=photo-wide|photo-square|photo-tall|header-wide|header-square|header-tall
 *                   the pictures WITHOUT a code, built from the organization's
 *                   banner photo and logo (packages/qr/src/photoCards.ts).
 *                   PNG unless asked otherwise; no edition and no backdrop
 *                   choice, the photo is the ground.
 *
 * The siblings are the rest of the organization's promotional material
 * (packages/qr/src/materials.ts): the same name and the same code in the
 * shapes a wall, a feed, a story, a website and a big screen ask for.
 *
 * It lives beneath the join page rather than under an API path because it is
 * one of the organization's public addresses: an administrator reads it, pastes
 * it into their own website, and it travels on printed material. Its former
 * address, /api/qr/[slug], still answers with a permanent redirect and must
 * keep doing so (specs/concepts/join-page.md).
 *
 * The name on the card is the organization's own, read from its row: it is
 * printed and hung on a wall, so it may not be a guess made from the slug, and
 * it may not be something a stranger can put there through the URL. An address
 * that names no organization we hold gets no card at all, the way its join
 * page gets no page: a card whose code leads to a 404 is worse than no card.
 *
 * The card is served with its typeface riding inside it. It is looked at as a
 * picture everywhere it matters (an `<img>` in the back office, an `<img>` on
 * a club's own website, a file dropped into a poster), and an SVG loaded that
 * way fetches no webfont, so without the embedded face the card would set in
 * Georgia on every surface but the marketing page that inlines it.
 *
 * The QR code encodes this environment's shareable join-page address (the
 * canonical støttemedlem.no origin in production, staging's own on staging —
 * see lib/joinLinks.ts), never the request's origin — printed codes must
 * survive any move of this Worker.
 */

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,62})$/;

const CACHE_HEADER = "public, max-age=3600, s-maxage=86400";

/** Print-quality: the plain code is downloaded to be put on paper. */
const QR_PNG_WIDTH = 1024;

/**
 * How wide each picture is rasterized. The feed pictures and the slide are
 * the sizes those surfaces ask for; the poster is A4 at 200 dots an inch; the
 * card and the button are twice their drawn size, for sharp screens.
 */
const PNG_WIDTHS: Record<MaterialKind | "card", number> = {
  card: QR_CARD_WIDTH * 2,
  poster: 1654,
  square: 1080,
  story: 1080,
  banner: 1200,
  screen: 1920,
  button: MATERIAL_SIZES.button.width * 2,
};

/** What each download is called on the administrator's own machine. */
const FILE_NAMES: Record<MaterialKind | "card", string> = {
  card: "kort",
  poster: "plakat",
  square: "innlegg",
  story: "story",
  banner: "banner",
  screen: "storskjerm",
  button: "knapp",
};

/** What a photo card is called on the administrator's machine. */
function photoFileName(kind: PhotoKind): string {
  const { look, shape } = photoKindParts(kind);
  const shapes = { wide: "bred", square: "kvadrat", tall: "hoy" } as const;
  return `${look === "photo" ? "bilde" : "topp"}-${shapes[shape]}`;
}

function isPicture(variant: string): variant is MaterialKind | "card" {
  return variant in PNG_WIDTHS;
}

const RASTER_CACHE = "org-material-rasters";

/**
 * A raster, drawn once and kept.
 *
 * Rasterizing is the most expensive thing this address does, and it is public,
 * so the same picture is not drawn for every asker. The key is a digest of the
 * drawing itself: an organization that changes its name asks for a picture
 * that does not exist yet and gets it drawn, with nothing to invalidate.
 * Keeping it is an optimization only, so a cache that will not answer costs
 * nobody their picture.
 */
async function cachedPng(svg: string, width: number): Promise<Uint8Array<ArrayBuffer>> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${width}:${svg}`));
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const key = `https://rasters.invalid/${hex}.png`;
  try {
    const cache = await caches.open(RASTER_CACHE);
    const kept = await cache.match(key);
    if (kept) return new Uint8Array(await kept.arrayBuffer());
    const png = await renderCardPng(svg, width);
    await cache.put(
      key,
      new Response(png, {
        headers: { "Content-Type": "image/png", "Cache-Control": "public, s-maxage=2592000" },
      }),
    );
    return png;
  } catch {
    return renderCardPng(svg, width);
  }
}

export const GET: APIRoute = async ({ params, url }) => {
  const slug = params.slug ?? "";
  if (!SLUG_PATTERN.test(slug)) {
    return new Response("Ugyldig organisasjonsnavn i adressen.", { status: 400 });
  }

  const organization = await getOrganizationBySlug(getDb(), slug);
  if (!organization) {
    return new Response("Fant ikke organisasjonen", { status: 404 });
  }

  const variant = url.searchParams.get("variant") ?? "card";
  const photoCard = isPhotoKind(variant);
  // The plain code and the photo cards are PNGs unless asked otherwise: a
  // photo card's SVG carries the whole photo inside it, many times the PNG.
  const format = url.searchParams.get("format") ?? (variant === "qr" || photoCard ? "png" : "svg");
  const theme: MaterialTheme = url.searchParams.get("theme") === "dark" ? "dark" : "light";
  const backdrop: MaterialBackdrop = url.searchParams.get("backdrop") === "none" ? "none" : "solid";
  const download = url.searchParams.get("download") === "1";
  const joinUrl = shareableJoinUrl(slug);

  const headers = new Headers({ "Cache-Control": CACHE_HEADER });
  const attach = (filename: string) => {
    if (download) {
      headers.set("Content-Disposition", `attachment; filename="${filename}"`);
    }
  };

  if (format !== "svg" && format !== "png") {
    return new Response("Ukjent format. Bruk format=png eller format=svg.", { status: 400 });
  }

  if (isPhotoKind(variant)) {
    const [banner, logo] = await Promise.all([
      orgEmbeddedImage(organization.bannerKey),
      orgEmbeddedImage(organization.logoKey),
    ]);
    const svg = photoCardSvg(variant, {
      organizationName: organization.name,
      banner,
      bannerFocus:
        organization.bannerFocusX !== null && organization.bannerFocusY !== null
          ? { x: organization.bannerFocusX, y: organization.bannerFocusY }
          : null,
      logo,
    });
    const name = `stottemedlem-${photoFileName(variant)}-${slug}`;
    if (format === "png") {
      headers.set("Content-Type", "image/png");
      attach(`${name}.png`);
      const { width } = PHOTO_SIZES[photoKindParts(variant).shape];
      return new Response(await cachedPng(svg, width), { headers });
    }
    headers.set("Content-Type", "image/svg+xml; charset=utf-8");
    attach(`${name}.svg`);
    return new Response(withEmbeddedCardFont(svg), { headers });
  }

  if (isPicture(variant)) {
    const svg =
      variant === "card"
        ? qrCardSvg({ joinUrl, organizationName: organization.name, theme, backdrop })
        : materialSvg(variant, {
            joinUrl,
            organizationName: organization.name,
            theme,
            backdrop,
            displayUrl: readableJoinUrl(slug),
          });
    const name = `stottemedlem-${FILE_NAMES[variant]}-${slug}${theme === "dark" ? "-mork" : ""}${backdrop === "none" ? "-uten-bakgrunn" : ""}`;
    if (format === "png") {
      // Rasterized from the very drawing the SVG hands out, with the typeface
      // the rasterizer holds, so the two can never disagree.
      headers.set("Content-Type", "image/png");
      attach(`${name}.png`);
      return new Response(await cachedPng(svg, PNG_WIDTHS[variant]), { headers });
    }
    headers.set("Content-Type", "image/svg+xml; charset=utf-8");
    attach(`${name}.svg`);
    return new Response(withEmbeddedCardFont(svg), { headers });
  }

  if (variant === "qr") {
    if (format === "png") {
      // Rasterized from the same drawing the SVG hands out, rather than
      // encoded a second way: the `qrcode` library's own PNG renderer knows
      // nothing about the heart in the middle, so it would quietly hand an
      // organization a different-looking code than every other surface.
      // No text on this one, so the embedded typeface never comes up.
      headers.set("Content-Type", "image/png");
      attach(`stottemedlem-qr-${slug}.png`);
      return new Response(await cachedPng(await qrSvg(joinUrl), QR_PNG_WIDTH), { headers });
    }
    headers.set("Content-Type", "image/svg+xml; charset=utf-8");
    attach(`stottemedlem-qr-${slug}.svg`);
    return new Response(await qrSvg(joinUrl), { headers });
  }

  return new Response("Ukjent variant.", { status: 400 });
};
