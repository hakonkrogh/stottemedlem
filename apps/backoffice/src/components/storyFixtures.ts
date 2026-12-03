// Fictitious organization for the back-office screen stories — never a real
// organization's details, since stories are committed and screenshotted.
//
// The stories are also how this back office is reviewed: every link a screen
// renders is mapped to the story that shows where it leads, so the whole tabbed
// back office can be clicked through in Storybook without running the app.
import { CANONICAL_ORIGIN, CANONICAL_ORIGIN_DISPLAY, DPA_VERSION } from "@stottemedlem/core";
import type {
  MembershipTier,
  Organization,
  OrganizationStats,
  SupportTrendMonth,
} from "@stottemedlem/db";
import {
  type MaterialBackdrop,
  type MaterialKind,
  type MaterialTheme,
  materialSvg,
  type PhotoKind,
  photoCardSvg,
  qrCardSvg,
  qrSvg,
} from "@stottemedlem/qr";
import {
  FIXTURE_BANNER_URL,
  FIXTURE_LOGO_URL,
} from "@stottemedlem/ui/components/OrgIdentityHeader.fixtures.ts";
import type { AdministratorEntry, PendingInviteEntry } from "../lib/administrators";
import { withEmbeddedCardFont } from "../lib/cardFont";
import { PHOTO_GROUPS, type PictureKind } from "../lib/materials";
import type { OrgIdentity } from "../lib/orgImages";
import type { OrgWarning } from "../lib/orgWarnings";
import { orgWarnings } from "../lib/orgWarnings";

export const ORG: Organization = {
  id: "org-1",
  workosOrgId: "org_01story",
  name: "Bakvendtland Skolekorps",
  slug: "bakvendtland-skolekorps",
  orgnr: "912345678",
  contactEmail: "post@bakvendtland.example",
  websiteUrl: "https://bakvendtland.example",
  annualFeeNok: null,
  logoKey: null,
  bannerKey: null,
  bannerFocusX: null,
  bannerFocusY: null,
  // Signed up after the agreement existed, which is the ordinary case
  // (specs/concepts/data-processing-agreement.md).
  dpaAcceptedAt: "2026-01-04T09:00:00.000Z",
  dpaVersion: DPA_VERSION,
  // Asks for postal addresses with the standard reason, as every
  // organization does until it opts out (specs/use-cases/collect-postal-addresses.md).
  postalAddressReason: null,
  postalAddressesDeclinedAt: null,
  createdAt: "2026-01-04",
};

/** The same organization, having opted out of postal addresses. */
export const ORG_OPTED_OUT_OF_ADDRESSES: Organization = {
  ...ORG,
  postalAddressesDeclinedAt: "2026-09-22T09:00:00.000Z",
};

/**
 * The same organization once it has uploaded its imagery. The keys are the
 * shape the app stores (content-hashed object keys); the pictures they resolve
 * to in a story come from `storyImageSrc` below.
 */
export const ORG_WITH_IMAGES: Organization = {
  ...ORG,
  logoKey: "org/org-1/logo-1a2b3c4d5e6f7a8b.png",
  bannerKey: "org/org-1/banner-8b7a6f5e4d3c2b1a.jpg",
};

// The drawn logo an organization that has uploaded one is shown with, in the
// public identity header and in the back office's own chrome alike.
export { FIXTURE_LOGO_URL };

/**
 * The organization as the chrome presents it, built the way `orgIdentity`
 * builds it but off the drawn fixtures: a story about an org with no banner
 * shows the name alone above its screen, exactly as the app would.
 */
export function storyIdentity(org: Organization): OrgIdentity {
  return {
    name: org.name,
    logoUrl: org.logoKey ? FIXTURE_LOGO_URL : null,
    bannerUrl: org.bannerKey ? FIXTURE_BANNER_URL : null,
    bannerFocus:
      org.bannerFocusX !== null && org.bannerFocusY !== null
        ? { x: org.bannerFocusX, y: org.bannerFocusY }
        : null,
  };
}

/** The set-up organization every screen story wears by default. */
export const ORG_IDENTITY: OrgIdentity = storyIdentity(ORG_WITH_IMAGES);

export const ORG_PATH = `/o/${ORG.slug}`;
// Written with the ø, as the back office shows it to an administrator.
export const JOIN_URL = `${CANONICAL_ORIGIN_DISPLAY}/bli-medlem/${ORG.slug}`;
export const TERMS_URL = `${JOIN_URL}/vilkar`;
export const QR_CARD_URL = `${JOIN_URL}/qr`;
/** The same two addresses in the form a machine reads, for pasted code. */
export const EMBED_JOIN_URL = `${CANONICAL_ORIGIN}/bli-medlem/${ORG.slug}`;
export const EMBED_QR_CARD_URL = `${EMBED_JOIN_URL}/qr`;

/**
 * The very pictures the Materiell tab's addresses serve, drawn here instead
 * of fetched: a story has no worker behind it, and a broken picture would say
 * nothing about how the tab presents them.
 *
 * With the typeface inside, exactly as the app serves them: each is an
 * `<img>`, which loads no webfont, so without that the story would review the
 * pictures in Georgia while every real surface shows Fraunces.
 */
const PLAIN_CODE_SVG = await qrSvg(EMBED_JOIN_URL);

export function materialPreviews(
  theme: MaterialTheme,
  backdrop: MaterialBackdrop = "solid",
): Partial<Record<PictureKind | PhotoKind, string>> {
  const inline = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withEmbeddedCardFont(svg))}`;
  const options = {
    joinUrl: EMBED_JOIN_URL,
    organizationName: ORG.name,
    displayUrl: JOIN_URL,
    theme,
    backdrop,
  };
  const kinds: MaterialKind[] = ["poster", "square", "story", "banner", "screen", "button"];
  return {
    card: inline(qrCardSvg(options)),
    qr: inline(PLAIN_CODE_SVG),
    ...Object.fromEntries(kinds.map((kind) => [kind, inline(materialSvg(kind, options))])),
    // A story has no uploaded photo or logo: the pictures without a code show
    // the ground and the heart they fall back to.
    ...Object.fromEntries(
      PHOTO_GROUPS.flatMap((group) => group.pictures).map((picture) => [
        picture.kind,
        inline(photoCardSvg(picture.kind, { organizationName: ORG.name })),
      ]),
    ),
  };
}
export const WEBHOOK_URL = `${CANONICAL_ORIGIN}/api/vipps/${ORG.slug}`;
export const ADMIN_NAME = "Kari Nordmann";

/**
 * The people who may act for the organization, and the invitation still
 * waiting (specs/use-cases/manage-administrators.md). The first of them is
 * the administrator reading the screen.
 */
export const ADMINISTRATORS: AdministratorEntry[] = [
  {
    userId: "user_01story",
    membershipId: "om_01story",
    name: ADMIN_NAME,
    email: "kari@bakvendtland.example",
    isYou: true,
  },
  {
    userId: "user_02story",
    membershipId: "om_02story",
    name: "Ola Nordmann",
    email: "ola@bakvendtland.example",
    isYou: false,
  },
  {
    userId: "user_03story",
    membershipId: "om_03story",
    name: null,
    email: "kasserer@bakvendtland.example",
    isYou: false,
  },
];

export const PENDING_INVITES: PendingInviteEntry[] = [
  {
    id: "invitation_01story",
    email: "nils@bakvendtland.example",
    sentAt: "2026-09-08T09:00:00.000Z",
    expiresAt: "2026-09-15T09:00:00.000Z",
  },
];

/**
 * The organization in numbers, counted from the very same supporters
 * `everyone` in memberFixtures holds, so the front page, the chrome's member
 * pill and the member list never disagree in a story: four current supporters
 * (one of them ending, which is also the one stop this period), one lapsed,
 * and one who has approved but not paid yet.
 */
export const ORG_STATS: OrganizationStats = {
  annualSupportNok: 1900,
  activeMembers: 4,
  renewingMembers: 3,
  endingMembers: 1,
  lapsedMembers: 1,
  newMembers: 2,
  stoppedMembers: 1,
  paidThisPeriodNok: 965,
  paidAllTimeNok: 5200,
};

/**
 * Twelve months of an organization finding its feet: a spring of joins, one
 * leaving in the summer, a few more after the autumn concert. Ends on
 * ORG_STATS.annualSupportNok, as the real trend always does.
 */
export const SUPPORT_TREND: SupportTrendMonth[] = [
  { month: "2026-01", annualSupportNok: 300, joined: 1, stopped: 0 },
  { month: "2026-02", annualSupportNok: 300, joined: 0, stopped: 0 },
  { month: "2026-03", annualSupportNok: 800, joined: 1, stopped: 0 },
  { month: "2026-04", annualSupportNok: 1100, joined: 1, stopped: 0 },
  { month: "2026-05", annualSupportNok: 1100, joined: 0, stopped: 0 },
  { month: "2026-06", annualSupportNok: 1400, joined: 1, stopped: 0 },
  { month: "2026-07", annualSupportNok: 900, joined: 0, stopped: 1 },
  { month: "2026-08", annualSupportNok: 900, joined: 0, stopped: 0 },
  { month: "2026-09", annualSupportNok: 1200, joined: 1, stopped: 0 },
  { month: "2026-10", annualSupportNok: 1600, joined: 2, stopped: 1 },
  { month: "2026-11", annualSupportNok: 1600, joined: 0, stopped: 0 },
  { month: "2026-12", annualSupportNok: 1900, joined: 1, stopped: 0 },
];

/**
 * Everything since a first supporter in March 2024: almost three years, which
 * is more months than can each be named. Ends on the same figure.
 */
export const SUPPORT_TREND_ALL_TIME: SupportTrendMonth[] = [
  ...[
    300, 300, 300, 600, 600, 600, 600, 600, 900, 900, 900, 900, 600, 600, 600, 900, 1200, 1200,
    1200, 1200, 1200, 1200, 800, 800,
  ].map((annualSupportNok, i, all) => {
    const index = 2024 * 12 + 2 + i;
    const previous = all[i - 1] ?? 0;
    return {
      month: `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`,
      annualSupportNok,
      joined: annualSupportNok > previous ? 1 : 0,
      stopped: annualSupportNok < previous ? 1 : 0,
    };
  }),
  ...SUPPORT_TREND.slice(2),
];

/** Supporters current this period, the pill the member tab carries. */
export const ACTIVE_MEMBERS = ORG_STATS.activeMembers;

/** The period the stories are set in, as a screen would say it. */
export const PERIOD_LABEL = "2026";

/** An organization nobody has joined yet: every figure is nothing. */
export const NO_STATS: OrganizationStats = {
  annualSupportNok: 0,
  activeMembers: 0,
  renewingMembers: 0,
  endingMembers: 0,
  lapsedMembers: 0,
  newMembers: 0,
  stoppedMembers: 0,
  paidThisPeriodNok: 0,
  paidAllTimeNok: 0,
};

export function fixtureTier(
  id: string,
  name: string,
  annualFeeNok: number,
  description: string | null,
): MembershipTier {
  return {
    id,
    orgId: ORG.id,
    key: id,
    name,
    annualFeeNok,
    description,
    archivedAt: null,
    createdAt: "2026-01-04",
  };
}

export const BASIC_TIER: MembershipTier = fixtureTier(
  "tier-1",
  "Støttemedlem",
  300,
  "Du støtter korpset gjennom året og får medlemsbrevet vårt.",
);

export const VIP_TIER: MembershipTier = fixtureTier(
  "tier-2",
  "Gullstøttemedlem",
  1000,
  "Ekstra god støtte — og navnet på takkelista.",
);

export const TIERS: MembershipTier[] = [BASIC_TIER, VIP_TIER];

/** The stored Vipps keys as the screen shows them: secrets already masked. */
export const STORED_KEYS = {
  merchantSerialNumber: "123456",
  clientId: "fb492b5e-7f2a-4a37-9c2e-1f0e2b3c4d5e",
  clientSecretMasked: "••••9f2a",
  subscriptionKeyMasked: "••••41cd",
  validatedDate: "27.08.2026",
  webhookUrl: WEBHOOK_URL,
  webhookRegisteredDate: "27.08.2026",
};

/** Every warning at once — the back office of an organization set up halfway. */
export const ALL_WARNINGS: OrgWarning[] = orgWarnings({
  orgPath: ORG_PATH,
  orgnr: null,
  contactEmail: null,
  tierCount: 0,
  vippsKeys: null,
  webhookUrl: WEBHOOK_URL,
  dpaAccepted: false,
});

/** What an organization owes the moment it has signed up: the create form
 *  took its profile, its first membership and the agreement, so only Vipps
 *  is left. */
export const NEW_ORG_WARNINGS: OrgWarning[] = orgWarnings({
  orgPath: ORG_PATH,
  orgnr: ORG.orgnr,
  contactEmail: ORG.contactEmail,
  tierCount: 1,
  vippsKeys: null,
  webhookUrl: WEBHOOK_URL,
  dpaAccepted: true,
});

/** Just the one warning a connected-but-unreachable payment setup produces. */
export const PAYMENT_EVENT_WARNING: OrgWarning[] = orgWarnings({
  orgPath: ORG_PATH,
  orgnr: ORG.orgnr,
  contactEmail: ORG.contactEmail,
  tierCount: TIERS.length,
  vippsKeys: {
    clientId: STORED_KEYS.clientId,
    clientSecret: "x",
    subscriptionKey: "x",
    merchantSerialNumber: STORED_KEYS.merchantSerialNumber,
    validatedAt: "2026-08-27T09:00:00.000Z",
  },
  webhookUrl: WEBHOOK_URL,
  dpaAccepted: true,
});

/**
 * Which story shows the screen behind each address of the back office. Any
 * link the stories do not cover is left dead rather than sent somewhere wrong.
 */
const STORY_ROUTES: Record<string, string> = {
  [ORG_PATH]: "backoffice-oversikt--default",
  [`${ORG_PATH}#utvikling`]: "backoffice-oversikt--default",
  [`${ORG_PATH}?utvikling=alt#utvikling`]: "backoffice-oversikt--all-time",
  [`${ORG_PATH}/innstillinger`]: "backoffice-innstillinger--default",
  [`${ORG_PATH}/innstillinger?rediger=1`]: "backoffice-innstillinger--editing",
  [`${ORG_PATH}/administratorer`]: "backoffice-administratorer--default",
  [`${ORG_PATH}/vipps`]: "backoffice-vipps--stored-keys",
  [`${ORG_PATH}/vipps?rediger=1`]: "backoffice-vipps--replacing-keys",
  [`${ORG_PATH}/medlemmer`]: "backoffice-medlemsliste--default",
  [`${ORG_PATH}/medlemmer/medlemsbevis`]: "backoffice-medlemsbevis-til-utskrift--this-year",
  [`${ORG_PATH}/medlemmer/m-1`]: "backoffice-medlem--continuing",
  [`${ORG_PATH}/medlemmer/m-1?rediger=1`]: "backoffice-medlem--editing",
  [`${ORG_PATH}/medlemmer/m-1?refunder=chr-2026`]: "backoffice-medlem--confirming-refund",
  // Where a search for a payment reference leads (the list story
  // "Searching by payment reference"): the member, opened on that payment.
  [`${ORG_PATH}/medlemmer/m-1?betaling=chr-p36cU6a#betaling-chr-p36cU6a`]:
    "backoffice-medlem--found-by-payment-reference",
  [`${ORG_PATH}/medlemmer/m-2`]: "backoffice-medlem--continuing",
  [`${ORG_PATH}/medlemmer/m-3`]: "backoffice-medlem--lapsed-with-history",
  [`${ORG_PATH}/medlemmer/m-4`]: "backoffice-medlem--without-name",
  [`${ORG_PATH}/medlemmer/m-5`]: "backoffice-medlem--nothing-paid-yet",
  [`${ORG_PATH}/medlemmer/m-6`]: "backoffice-medlem--no-way-to-reach",
  [`${ORG_PATH}/medlemskap`]: "backoffice-medlemskap--default",
  [`${ORG_PATH}/materiell`]: "backoffice-materiell--default",
  [`${ORG_PATH}/materiell?utgave=mork`]: "backoffice-materiell--dark",
  [`${ORG_PATH}/medlemskap/ny`]: "backoffice-medlemskap-skjema--new-tier",
  [`${ORG_PATH}/medlemskap/tier-1`]: "backoffice-medlemskap-skjema--edit-tier",
  [`${ORG_PATH}/medlemskap/tier-2`]: "backoffice-medlemskap-skjema--edit-tier",
};

/**
 * Storybook serves no org images: the public addresses a screen renders for
 * the logo and banner are swapped for the drawn fixtures, so a screen that
 * shows the organization's imagery shows something instead of a broken icon.
 */
export function storyImageSrc(src: string): string {
  if (src.startsWith(`/bli-medlem/${ORG.slug}/logo`)) return FIXTURE_LOGO_URL;
  if (src.startsWith(`/bli-medlem/${ORG.slug}/banner`)) return FIXTURE_BANNER_URL;
  return src;
}

/** A story's own address inside Storybook's preview iframe. */
export function storyHref(path: string): string {
  const id = STORY_ROUTES[path];
  return id ? `iframe.html?viewMode=story&id=${id}` : "#";
}
