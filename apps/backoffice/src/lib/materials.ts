import {
  MATERIAL_SIZES,
  type MaterialBackdrop,
  type MaterialKind,
  type MaterialTheme,
  QR_CARD_HEIGHT,
  QR_CARD_WIDTH,
} from "@stottemedlem/qr";

// What the Materiell tab offers (specs/use-cases/promote-with-qr-card.md):
// the pictures an organization downloads, and the words it copies. Kept apart
// from the screen so the stories and the page are fed the very same list.

/** A picture on the tab: the card, one of its siblings, or the plain code. */
export type PictureKind = MaterialKind | "card" | "qr";

export interface Picture {
  kind: PictureKind;
  name: string;
  /** Where it is meant to go, in the organization's own words. */
  use: string;
  width: number;
  height: number;
  /** The plain code has one edition: a code is dark on light or it is not read. */
  themed: boolean;
}

export const PICTURES: Picture[] = [
  {
    kind: "card",
    name: "QR-kort",
    use: "Heng det opp, del det ut, eller legg det på nettsidene deres.",
    width: QR_CARD_WIDTH,
    height: QR_CARD_HEIGHT,
    themed: true,
  },
  {
    kind: "poster",
    name: "Plakat (A4)",
    use: "Til oppslagstavla, inngangsdøra eller programbladet.",
    ...MATERIAL_SIZES.poster,
    themed: true,
  },
  {
    kind: "square",
    name: "Innlegg",
    use: "Kvadratisk bilde til Facebook og Instagram.",
    ...MATERIAL_SIZES.square,
    themed: true,
  },
  {
    kind: "story",
    name: "Story",
    use: "Til story på Instagram og Facebook. Nederst er det plass til en lenke.",
    ...MATERIAL_SIZES.story,
    themed: true,
  },
  {
    kind: "banner",
    name: "Banner",
    use: "Til nettsiden, nyhetsbrevet eller et arrangement på Facebook.",
    ...MATERIAL_SIZES.banner,
    themed: true,
  },
  {
    kind: "screen",
    name: "Storskjerm",
    use: "Vis den på lerretet i pausen, eller på en skjerm i lokalet.",
    ...MATERIAL_SIZES.screen,
    themed: true,
  },
  {
    kind: "button",
    name: "Knapp",
    use: "En liten knapp til nettsiden deres. Koden for å lime den inn står lenger ned.",
    ...MATERIAL_SIZES.button,
    themed: true,
  },
  {
    kind: "qr",
    name: "Bare QR-koden",
    use: "Til plakater og programmer dere lager selv. Den finnes bare i lys utgave, for at mobilen skal klare å lese den.",
    width: 512,
    height: 512,
    themed: false,
  },
];

/**
 * The Materiell screen's own address for a choice of edition and background.
 * The usual choice (light, with its background) is the bare address.
 */
export function materialsPath(base: string) {
  return (theme: MaterialTheme, backdrop: MaterialBackdrop): string => {
    const query: string[] = [];
    if (theme === "dark") query.push("utgave=mork");
    if (backdrop === "none") query.push("bakgrunn=uten");
    return query.length > 0 ? `${base}?${query.join("&")}` : base;
  };
}

/** One picture's address: `base` is the organization's `/qr` address. */
export function pictureUrl(
  base: string,
  kind: PictureKind,
  theme: MaterialTheme,
  options: { format?: "svg" | "png"; download?: boolean; backdrop?: MaterialBackdrop } = {},
): string {
  const query: string[] = [];
  if (kind !== "card") query.push(`variant=${kind}`);
  if (theme === "dark" && kind !== "qr") query.push("theme=dark");
  // The plain code is nothing but a code on white: it has no ground to leave out.
  if (options.backdrop === "none" && kind !== "qr") query.push("backdrop=none");
  // The plain code is a PNG unless asked otherwise, everything else an SVG.
  const usual = kind === "qr" ? "png" : "svg";
  const format = options.format ?? "svg";
  if (format !== usual) query.push(`format=${format}`);
  if (options.download) query.push("download=1");
  return query.length > 0 ? `${base}?${query.join("&")}` : base;
}

export interface PromoText {
  id: string;
  name: string;
  /** Where the words are meant to go. */
  use: string;
  text: string;
}

/**
 * Words an organization can paste as they are. They speak in the
 * organization's own voice ("oss"), and promise nothing the product does not
 * do: a yearly amount, paid with Vipps, stopped whenever the member wants.
 */
export function promoTexts(orgName: string, joinUrl: string): PromoText[] {
  return [
    {
      id: "lenke",
      name: "Lenken",
      use: "Adressen til innmeldingssiden. Lim den inn hvor som helst.",
      text: joinUrl,
    },
    {
      id: "innlegg",
      name: "Innlegg i sosiale medier",
      use: "Til Facebook, Instagram eller gruppa deres.",
      text: `Vil du støtte ${orgName}? Bli støttemedlem! Du betaler et fast beløp i året med Vipps, og det tar bare et øyeblikk å melde seg inn:\n${joinUrl}`,
    },
    {
      id: "nyhetsbrev",
      name: "Nyhetsbrev eller e-post",
      use: "Et avsnitt til nyhetsbrevet, eller en e-post til dem som heier på dere.",
      text: `Bli støttemedlem i ${orgName}\n\nSom støttemedlem er du med og holder oss i gang, år etter år. Du melder deg inn på et øyeblikk og betaler med Vipps. Medlemskapet fornyes én gang i året, og du kan si det opp når du vil.\n\nMeld deg inn her: ${joinUrl}`,
    },
    {
      id: "melding",
      name: "SMS eller melding",
      use: "Kort nok til en tekstmelding.",
      text: `Hei! Vil du bli støttemedlem i ${orgName}? Det tar bare et øyeblikk med Vipps: ${joinUrl}`,
    },
    {
      id: "scenen",
      name: "Fra scenen",
      use: "Noe å si høyt på konserten, kampen eller årsfesten, mens koden står på skjermen eller plakaten.",
      text: `Liker du det vi holder på med? Da kan du bli støttemedlem i ${orgName}. Skann QR-koden med mobilen, så er du i gang med en gang. Tusen takk for støtten!`,
    },
  ];
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * The snippets an organization pastes into its own website. `joinUrl` and
 * `imageBase` are the machine forms (punycode): a raw ø in an href breaks in
 * some publishing tools.
 */
export function embedSnippets(
  orgName: string,
  joinUrl: string,
  imageBase: string,
  theme: MaterialTheme,
  backdrop: MaterialBackdrop = "solid",
): PromoText[] {
  const alt = escapeAttribute(`Bli støttemedlem i ${orgName}`);
  const snippet = (kind: "card" | "button", width: number, height: number) =>
    `<a href="${joinUrl}"><img src="${escapeAttribute(pictureUrl(imageBase, kind, theme, { backdrop }))}" alt="${alt}" width="${width}" height="${height}"></a>`;
  return [
    {
      id: "kode-knapp",
      name: "Knappen",
      use: "En knapp som fører rett til innmeldingssiden.",
      text: snippet("button", MATERIAL_SIZES.button.width / 2, MATERIAL_SIZES.button.height / 2),
    },
    {
      id: "kode-kort",
      name: "QR-kortet",
      use: "Hele kortet, som også kan trykkes på. Det holder seg oppdatert av seg selv.",
      text: snippet("card", QR_CARD_WIDTH, QR_CARD_HEIGHT),
    },
  ];
}
