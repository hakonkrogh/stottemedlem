import { describe, expect, it } from "vitest";
import {
  MEMBER_CARD_HEIGHT,
  MEMBER_CARD_WIDTH,
  memberCardNameBand,
  memberCardSize,
  memberCardSkeletonSvg,
  memberCardSvg,
} from "./memberCard.js";

const base = {
  memberName: "Kari Nordmann",
  organizationName: "Bakvendtland Skolekorps",
  hearts: 3,
  periodText: "2026",
  joinUrl: "https://xn--stttemedlem-hgb.no/bli-medlem/eksempel?verva=kort-1",
};

/** Hearts are `<path>` elements, so counting them means counting the shapes. */
function countHearts(svg: string): number {
  return svg.split("M12 21.35l").length - 1;
}

describe("memberCardSvg", () => {
  it("is one upright card — the shape a phone can read and scan", () => {
    const svg = memberCardSvg(base);
    expect(svg).toContain(`viewBox="0 0 ${MEMBER_CARD_WIDTH} ${MEMBER_CARD_HEIGHT}"`);
    // Upright: taller than it is wide, or it is no use on the surface it is for.
    expect(MEMBER_CARD_HEIGHT).toBeGreaterThan(MEMBER_CARD_WIDTH);
    expect(memberCardSize()).toEqual({ width: MEMBER_CARD_WIDTH, height: MEMBER_CARD_HEIGHT });
  });

  it("draws the years as one streak heart carrying the count, plus the brand mark", () => {
    // Three hearts on a card, and never one per year: the streak, the one in
    // the attribution, and the one in the middle of the QR code.
    expect(countHearts(memberCardSvg(base))).toBe(3);
    expect(memberCardSvg(base)).toContain(">Tredje året</text>");
    expect(memberCardSvg(base)).toContain(">som støttemedlem!</text>");
    expect(countHearts(memberCardSvg({ ...base, hearts: 12 }))).toBe(3);
    expect(memberCardSvg({ ...base, hearts: 1 })).toContain(">Første året</text>");
    // Words up to twelve, digits after.
    expect(memberCardSvg({ ...base, hearts: 12 })).toContain(">Tolvte året</text>");
    expect(memberCardSvg({ ...base, hearts: 13 })).toContain(">13. året</text>");
    // Nothing to count means no streak heart at all: the other two stay.
    expect(countHearts(memberCardSvg({ ...base, hearts: 0 }))).toBe(2);
    expect(memberCardSvg({ ...base, hearts: 0 })).not.toContain("som støttemedlem!");
  });

  it("uses no emoji at all — the rasterizer has no font for them", () => {
    const svg = memberCardSvg({ ...base, hearts: 5, recruits: 2 });
    expect(svg).not.toContain("❤️");
    expect(svg).not.toContain("❤");
  });

  it("carries the brand attribution with ø in visible text", () => {
    expect(memberCardSvg(base)).toContain("støttemedlem.no");
  });

  it("says who the member is, who they support, and until when", () => {
    const svg = memberCardSvg(base);
    expect(svg).toContain("Kari Nordmann");
    expect(svg).toContain("Bakvendtland Skolekorps");
    // The validity corner: the year alone, at the organization name's size.
    expect(svg).not.toContain("GYLDIG");
    expect(svg).toMatch(/font-size="48"[^>]*>2026<\/text>/);
  });

  it("tells the truth about a member whose period has passed", () => {
    const svg = memberCardSvg({ ...base, lapsed: true, periodText: "2024" });
    expect(svg).toContain("STØTTET T.O.M.");
    expect(svg).toContain(">2024</text>");
    expect(svg).not.toContain("GYLDIG");
    // The streak stays — those years were supported — but the cheer goes.
    expect(svg).toContain("3 år som støttemedlem");
    expect(svg).not.toContain("som støttemedlem!");
    expect(svg).not.toContain("Tredje året");
    expect(countHearts(svg)).toBe(3);
  });

  it("mentions recruits only when there are any", () => {
    expect(memberCardSvg(base)).not.toContain("Vervet");
    expect(memberCardSvg({ ...base, recruits: 1 })).toContain("Vervet 1 medlem");
    expect(memberCardSvg({ ...base, recruits: 4 })).toContain("Vervet 4 medlemmer");
  });

  it("stands without a name, because a member may not have shared one", () => {
    expect(memberCardSvg({ ...base, memberName: null })).toContain("Støttemedlem");
  });

  it("sets every member's name at the same size, whatever its length", () => {
    const nameSizes = (memberName: string) =>
      [...memberCardSvg({ ...base, memberName }).matchAll(/font-size="([\d.]+)"[^>]*>([^<]*)</g)]
        .filter((m) => memberName.includes(m[2] ?? "\u0000"))
        .map((m) => m[1]);
    for (const name of ["Ola Li", "Kari Nordmann", "Håkon Martin Gullord Krogh"]) {
      const sizes = nameSizes(name);
      expect(sizes.length).toBeGreaterThan(0);
      expect(sizes.every((size) => size === "68")).toBe(true);
    }
  });

  it("wraps a long name onto two lines at that size rather than shrinking it", () => {
    const long = memberCardSvg({ ...base, memberName: "Håkon Martin Gullord Krogh" });
    expect(long).toMatch(/font-size="68"[^>]*>Håkon Martin<\/text>/);
    expect(long).toMatch(/font-size="68"[^>]*>Gullord Krogh<\/text>/);
  });

  it("wraps onto three lines when two will not hold the name", () => {
    // "Wollertsen Bjørnstad" is too wide for one line at the name's size, so
    // no two-line break fits; three lines keep every word whole.
    const long = memberCardSvg({ ...base, memberName: "Anne-Margrethe Wollertsen Bjørnstad" });
    expect(long).toMatch(/font-size="68"[^>]*>Anne-Margrethe<\/text>/);
    expect(long).toMatch(/font-size="68"[^>]*>Wollertsen<\/text>/);
    expect(long).toMatch(/font-size="68"[^>]*>Bjørnstad<\/text>/);
    expect(long).not.toContain("…");
  });

  it("sets its text at four sizes and no others, whatever the names are", () => {
    // The number inside the heart is sized to the heart, not to the text.
    const cases = [
      base,
      { ...base, hearts: 34, recruits: 12 },
      { ...base, memberName: "Anne-Margrethe Wollertsen Bjørnstad" },
      { ...base, organizationName: "Bakvendtland Ungdomssymfoniorkester og Musikkforening" },
      { ...base, hearts: 3, lapsed: true, periodText: "2024" },
    ];
    for (const options of cases) {
      const svg = memberCardSvg(options);
      const digit = new RegExp(`font-size="([\\d.]+)"[^>]*>${options.hearts}</text>`).exec(
        svg,
      )?.[1];
      const sizes = [...svg.matchAll(/font-size="([\d.]+)"/g)]
        .map((m) => m[1])
        .filter((size) => size !== digit);
      expect(new Set(sizes.map(Number))).toEqual(
        new Set([68, 48, 34, 28].filter((size) => sizes.includes(String(size)))),
      );
      expect(sizes.every((size) => ["68", "48", "34", "28"].includes(size))).toBe(true);
    }
  });

  // The member's place in the order (specs/concepts/member-number.md): the one
  // fact on the card that is the same today as the day they earned it.
  it("shows the member's number under their name, and nothing when they have none", () => {
    expect(memberCardSvg({ ...base, memberNumber: 42 })).toContain("MEDLEM NR. 42");
    expect(memberCardSvg(base)).not.toContain("MEDLEM NR.");
    expect(memberCardSvg({ ...base, memberNumber: null })).not.toContain("MEDLEM NR.");
    // A place in a queue starts at one; a zero would claim a place nobody holds.
    expect(memberCardSvg({ ...base, memberNumber: 0 })).not.toContain("MEDLEM NR.");
  });

  it("keeps the number on a lapsed card, since it was earned and never changes", () => {
    const svg = memberCardSvg({ ...base, memberNumber: 7, lapsed: true, periodText: "2024" });
    expect(svg).toContain("MEDLEM NR. 7");
    expect(svg).toContain("STØTTET T.O.M.");
  });

  it("names the number in the card's description, for a reader who cannot see it", () => {
    expect(memberCardSvg({ ...base, memberNumber: 42 })).toContain("støttemedlem nr. 42 i");
  });

  it("sets the number between the member's name and the streak heart", () => {
    const svg = memberCardSvg({ ...base, memberNumber: 42 });
    const at = (pattern: RegExp) => Number(pattern.exec(svg)?.[1]);
    const nameY = at(/<text [^>]*y="([\d.]+)"[^>]*>Kari Nordmann</);
    const numberY = at(/<text [^>]*y="([\d.]+)"[^>]*>MEDLEM NR\. 42</);
    const heartsY = at(/<text [^>]*y="([\d.]+)"[^>]*>Tredje året/);
    expect(numberY).toBeGreaterThan(nameY);
    expect(numberY).toBeLessThan(heartsY);
  });

  it("does not label itself above the name", () => {
    expect(memberCardSvg(base)).not.toContain(">STØTTEMEDLEM<");
  });

  it("escapes what people and organizations may actually be called", () => {
    const svg = memberCardSvg({ ...base, organizationName: 'Sang & "Spill" <Nord>' });
    expect(svg).toContain("Sang &amp; &quot;Spill&quot; &lt;Nord&gt;");
    expect(svg).not.toContain("<Nord>");
  });

  it("carries the logo inside the drawing, never as a link out", () => {
    const withLogo = memberCardSvg({ ...base, logoDataUri: "data:image/png;base64,AAAA" });
    expect(withLogo).toContain('href="data:image/png;base64,AAAA"');
    // Always in a circle, like every other place a logo is shown.
    expect(withLogo).toContain('clip-path="url(#logo-circle)"');
    expect(memberCardSvg(base)).not.toContain("<image");
  });

  it("says everything the member needs it to say, in one drawing", () => {
    const svg = memberCardSvg({
      ...base,
      hearts: 5,
      recruits: 2,
      logoDataUri: "data:image/png;base64,AAAA",
    });
    for (const said of [
      "Kari Nordmann",
      "Bakvendtland Skolekorps",
      ">2026</text>",
      ">Femte året</text>",
      ">som støttemedlem!</text>",
      "Vervet 2 medlemmer",
      "Skann og bli støttemedlem",
      "støttemedlem.no",
      'href="data:image/png;base64,AAAA"',
    ]) {
      expect(svg).toContain(said);
    }
  });

  it("keeps every drawn thing inside the canvas, however much there is", () => {
    // The card is laid out by stacking, so the case that would overflow a
    // hand-placed layout — long names, a two-digit streak, everything on — is
    // the one worth proving.
    const crowded = {
      ...base,
      memberName: "Anne-Margrethe Wollertsen Bjørnstad",
      organizationName: "Bakvendtland Korps og Ungdomsorkester",
      hearts: 34,
      recruits: 12,
      logoDataUri: "data:image/png;base64,AAAA",
    };
    const svg = memberCardSvg(crowded);
    const { width, height } = memberCardSize();
    // Every y a text baseline or a shape origin was placed at.
    const ys = [...svg.matchAll(/\by="(-?[\d.]+)"/g)].map((match) => Number(match[1]));
    const xs = [...svg.matchAll(/\bx="(-?[\d.]+)"/g)].map((match) => Number(match[1]));
    expect(Math.min(...ys, ...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThan(height);
    expect(Math.max(...xs)).toBeLessThan(width);
  });

  it("breaks a name that would run the width of the band, though it would fit", () => {
    const svg = memberCardSvg({
      ...base,
      organizationName: "Bakvendtland Skolekorps",
      logoDataUri: "data:image/png;base64,AAAA",
    });
    // Two lines beside the logo instead of one line reaching for the year.
    expect(svg).toContain(">Bakvendtland</text>");
    expect(svg).toContain(">Skolekorps</text>");
    expect(svg).not.toContain(">Bakvendtland Skolekorps</text>");
    // Breaking is not shrinking: the band keeps the title step.
    const size = Number(/font-size="([\d.]+)"[^>]*>Bakvendtland</.exec(svg)?.[1]);
    expect(size).toBe(48);
  });

  it("keeps a short organization name on one line", () => {
    // Short enough to read as one line: under the measure, so nothing wraps.
    const svg = memberCardSvg({ ...base, organizationName: "Bakvendtland Korps" });
    expect(svg).toContain(">Bakvendtland Korps</text>");
  });

  it("sets a long organization name on two lines rather than shrinking it", () => {
    // Beside a logo, where the band has the least room.
    const svg = memberCardSvg({
      ...base,
      organizationName: "Vestby Kor og Storband",
      logoDataUri: "data:image/png;base64,AAAA",
    });
    // Broken between words, and not so that the second line opens with "og".
    expect(svg).toContain(">Vestby Kor og</text>");
    expect(svg).toContain(">Storband</text>");
    // Still at the scale's title step, bigger than the year beside it:
    // wrapping bought the room, so nothing had to shrink.
    const size = Number(/font-size="([\d.]+)"[^>]*>Vestby/.exec(svg)?.[1]);
    expect(size).toBe(48);
  });

  it("wraps a very long organization name onto three even lines, never mid-word", () => {
    const name = "Bakvendtland Ungdomssymfoniorkester og Musikkforening";
    // With a logo the band is at its narrowest. The organization's lines are
    // the only text in the name's ink set from the left: the member's name is
    // centred, the year is set against the right edge, and the footer's lines
    // are in the muted ink.
    const svg = memberCardSvg({
      ...base,
      organizationName: name,
      hearts: 0,
      logoDataUri: "data:image/png;base64,AAAA",
    });
    const lines = [...svg.matchAll(/<text [^>]*fill="#221a12"[^>]*>([^<]*)<\/text>/g)]
      .filter((match) => !match[0].includes("text-anchor="))
      .map((match) => match[1]);
    expect(lines).toHaveLength(3);
    // Every word, in order, each whole: the lines re-join to the name itself.
    expect(lines.join(" ")).toBe(name);
    expect(svg).not.toContain("…");
  });

  it("keeps the code in the footer, beside the product's name", () => {
    // The code used to be a block in the middle of the card; it is small
    // enough now to sign the bottom corner instead, which leaves the middle to
    // the member (specs/concepts/member-card.md).
    const svg = memberCardSvg(base);
    const { width, height } = memberCardSize();
    const placed = /<g transform="translate\(([\d.]+) ([\d.]+)\)/.exec(svg);
    expect(placed).not.toBeNull();
    const [x, y] = [Number(placed?.[1]), Number(placed?.[2])];
    expect(x).toBeGreaterThan(width / 2);
    expect(y).toBeGreaterThan(height * 0.7);
    // The attribution shares the band, on the other side of it.
    const brand = /<text x="([\d.]+)" y="([\d.]+)"[^>]*>støttemedlem.no</.exec(svg);
    expect(Number(brand?.[1])).toBeLessThan(x);
    expect(Number(brand?.[2])).toBeGreaterThan(height * 0.7);
  });

  it("sets the product's name at the middle step, not the caption step", () => {
    // In the footer it is the product signing the card, not a footnote under
    // it (specs/concepts/brand-attribution.md).
    const size = /font-size="([\d.]+)"[^>]*>støttemedlem.no</.exec(memberCardSvg(base))?.[1];
    expect(Number(size)).toBe(34);
  });

  it("encodes the referral join address in the QR code", () => {
    // The modules are one path, so the proof a URL was encoded is that a
    // different URL draws a different path.
    const mine = memberCardSvg(base);
    const theirs = memberCardSvg({ ...base, joinUrl: `${base.joinUrl}-annen` });
    expect(mine).not.toBe(theirs);
  });
});

describe("memberCardNameBand", () => {
  /** Every baseline the card writes on, in card units. */
  function baselines(svg: string): number[] {
    return [...svg.matchAll(/<text [^>]*y="([\d.]+)"/g)].map((match) => Number(match[1]));
  }

  it("brackets the member's name and nothing else the card draws", () => {
    for (const options of [
      base,
      { ...base, hearts: 0 },
      { ...base, hearts: 12, recruits: 4 },
      { ...base, memberName: "Bartholomew Featherstonehaugh-Wollastonby" },
      { ...base, memberName: null },
      // A member number rides under the name and pushes the whole stack, so
      // the band has to move with it (specs/concepts/member-number.md).
      { ...base, memberNumber: 42 },
      { ...base, memberNumber: 2847, hearts: 0 },
      { ...base, memberNumber: 1, recruits: 2 },
    ]) {
      const band = memberCardNameBand(options);
      const top = band.top * MEMBER_CARD_HEIGHT;
      const bottom = band.bottom * MEMBER_CARD_HEIGHT;
      const svg = memberCardSvg(options);
      const nameLines = [...svg.matchAll(/font-size="68"/g)].length;
      const inside = baselines(svg).filter((y) => y > top && y <= bottom);
      // Only the member's name lives in the strip, every line of it. If
      // the layout moves and the band does not, a blank-card check would be
      // measuring the wrong paper (specs/concepts/member-card.md).
      expect(inside).toHaveLength(nameLines);
    }
  });

  it("moves with the member number, so a caller cannot leave it out and still be right", () => {
    // The number rides under the name and pushes the stack down, so a band
    // worked out without it describes a different card. Anything asking where
    // the name landed has to hand over the same facts the drawing was given.
    expect(memberCardNameBand({ ...base, memberNumber: 42 }).top).not.toBe(
      memberCardNameBand(base).top,
    );
  });

  it("is a real strip of the card, inside its own margins", () => {
    const band = memberCardNameBand(base);
    expect(band.top).toBeGreaterThan(0);
    expect(band.bottom).toBeGreaterThan(band.top);
    expect(band.bottom).toBeLessThan(1);
    expect(band.left).toBeGreaterThan(0);
    expect(band.right).toBeLessThan(1);
  });
});

/**
 * Where the streak heart was drawn, as `<x>,<y>,<size>`, or null on a card
 * with no streak. Every heart on either drawing is the same path at a
 * different scale, so the streak one is found by its size.
 */
function streakHeartAt(svg: string): string | null {
  const heart = 250 / 24;
  for (const match of svg.matchAll(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)/g)) {
    if (Math.abs(Number(match[3]) - heart) < 0.05) return `${match[1]},${match[2]}`;
  }
  return null;
}

describe("memberCardSkeletonSvg", () => {
  const words = {
    memberName: base.memberName,
    organizationName: base.organizationName,
    hearts: base.hearts,
  };

  it("is the same canvas as the card, so the page reserves one shape for both", () => {
    const skeleton = memberCardSkeletonSvg(words);
    expect(skeleton).toContain(`viewBox="0 0 ${MEMBER_CARD_WIDTH} ${MEMBER_CARD_HEIGHT}"`);
    expect(skeleton).toContain(`width="${MEMBER_CARD_WIDTH}"`);
  });

  it("puts its heart exactly where the card will put the drawn one", () => {
    // This is the whole point of the skeleton: the card fades in over it, and
    // a heart that moves on arrival is a card that jumps
    // (specs/concepts/member-card.md, specs/concepts/opening-a-page.md).
    for (const options of [
      base,
      { ...base, memberNumber: 42 },
      { ...base, memberNumber: null },
      { ...base, hearts: 1 },
      { ...base, hearts: 12, recruits: 3 },
      { ...base, lapsed: true },
      {
        ...base,
        memberName: "Anne-Margrethe Wollertsen Bjørnstad",
        organizationName: "Bakvendtland Korps og Ungdomsorkester",
        hearts: 7,
      },
    ]) {
      const { periodText: _periodText, joinUrl: _joinUrl, ...cardWords } = options;
      expect(streakHeartAt(memberCardSkeletonSvg(cardWords))).toBe(
        streakHeartAt(memberCardSvg(options)),
      );
    }
  });

  it("has no heart where the card has none", () => {
    // A first-year member gets a heart; someone with no supported period gets
    // no streak on the card, so the skeleton must not promise one.
    expect(streakHeartAt(memberCardSkeletonSvg({ ...words, hearts: 0 }))).toBeNull();
    expect(streakHeartAt(memberCardSvg({ ...base, hearts: 0 }))).toBeNull();
  });

  it("says nothing: it is the card's shape, not a draft of its words", () => {
    const skeleton = memberCardSkeletonSvg({ ...words, memberNumber: 42 });
    expect(skeleton).not.toContain("<text");
    expect(skeleton).not.toContain(base.memberName);
    expect(skeleton).not.toContain(base.organizationName);
  });

  it("stands on an ordinary card's proportions when nothing is known yet", () => {
    expect(streakHeartAt(memberCardSkeletonSvg())).not.toBeNull();
  });

  it("names its heart, so the page showing it can give it a pulse", () => {
    expect(memberCardSkeletonSvg(words)).toContain("data-card-heart");
  });
});
