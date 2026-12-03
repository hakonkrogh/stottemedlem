import { describe, expect, it } from "vitest";
import {
  coverPlacement,
  embeddedImage,
  isPhotoKind,
  PHOTO_LOOKS,
  PHOTO_SHAPES,
  PHOTO_SIZES,
  type PhotoKind,
  photoCardSvg,
} from "./photoCards.js";

const NAME = "Bakvendtland Musikkorps og Drilltropp av 1921";
const KINDS: PhotoKind[] = PHOTO_LOOKS.flatMap((look) =>
  PHOTO_SHAPES.map((shape) => `${look}-${shape}` as const),
);

/** A PNG header declaring a size. */
function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

/** A JPEG header: SOI, an APP0 segment, then SOF0 with the size. */
function jpeg(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array([
    0xff,
    0xd8,
    0xff,
    0xe0,
    0x00,
    0x04,
    0x00,
    0x00,
    0xff,
    0xc0,
    0x00,
    0x11,
    0x08,
    height >> 8,
    height & 0xff,
    width >> 8,
    width & 0xff,
    0x03,
    0,
    0,
    0,
    0,
    0,
    0,
  ]);
  return bytes;
}

const BANNER = embeddedImage(jpeg(1600, 1200));
const LOGO = embeddedImage(png(200, 200));

describe("photoCardSvg", () => {
  for (const kind of KINDS) {
    const shape = kind.split("-")[1] as keyof typeof PHOTO_SIZES;
    const full = photoCardSvg(kind, { organizationName: NAME, banner: BANNER, logo: LOGO });
    const bare = photoCardSvg(kind, { organizationName: NAME });

    it(`${kind} is drawn on its own canvas`, () => {
      const { width, height } = PHOTO_SIZES[shape];
      expect(full).toContain(`viewBox="0 0 ${width} ${height}"`);
    });

    it(`${kind} carries no code, the attribution and the invitation`, () => {
      expect(full).toContain("støttemedlem.no");
      expect(full).toContain("Bli støttemedlem");
      expect(full).not.toMatch(/<path[^>]*d="M0 0h1/);
    });

    it(`${kind} never cuts the name`, () => {
      const words = [...full.matchAll(/>([^<]+)<\/text>/g)].map((match) => match[1]).join(" ");
      for (const word of NAME.split(" ")) expect(words).toContain(word);
    });

    it(`${kind} carries the photo and the logo inside it`, () => {
      expect(full.match(/<image /g)).toHaveLength(2);
      expect(full).not.toMatch(/href="https?:/);
    });

    it(`${kind} without a photo or a logo has no hole`, () => {
      expect(bare).not.toContain("<image");
      expect(bare).toContain('fill="#e0182d"');
    });
  }
});

describe("coverPlacement", () => {
  const box = { x: 0, y: 0, width: 100, height: 100 };

  it("centres by default", () => {
    expect(coverPlacement({ width: 200, height: 100 }, box)).toEqual({
      x: -50,
      y: 0,
      width: 200,
      height: 100,
    });
  });

  it("keeps the focus in view, like object-position", () => {
    expect(coverPlacement({ width: 200, height: 100 }, box, { x: 0, y: 50 }).x).toBe(0);
    expect(coverPlacement({ width: 200, height: 100 }, box, { x: 100, y: 50 }).x).toBe(-100);
  });
});

describe("embeddedImage", () => {
  it("reads a PNG's size", () => {
    expect(embeddedImage(png(300, 200))).toMatchObject({ width: 300, height: 200 });
    expect(embeddedImage(png(300, 200))?.href).toMatch(/^data:image\/png;base64,/);
  });

  it("reads a JPEG's size past other segments", () => {
    expect(embeddedImage(jpeg(1600, 1200))).toMatchObject({ width: 1600, height: 1200 });
    expect(embeddedImage(jpeg(1600, 1200))?.href).toMatch(/^data:image\/jpeg;base64,/);
  });

  it("refuses WebP, which the rasterizer cannot draw", () => {
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(embeddedImage(webp)).toBeNull();
  });
});

describe("isPhotoKind", () => {
  it("knows its own kinds and nothing else", () => {
    for (const kind of KINDS) expect(isPhotoKind(kind)).toBe(true);
    expect(isPhotoKind("square")).toBe(false);
    expect(isPhotoKind("photo-wide-x")).toBe(false);
  });
});
