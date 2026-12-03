// Screen stories render inside the same chrome the app ships (StoryScreen wraps
// OrgScreen), and every link points at the story that shows where it leads — so
// the whole back office can be clicked through here, tabs included.
import type { OrgWarning } from "../lib/orgWarnings";
import OrgOverviewScreen from "./OrgOverviewScreen.astro";
import StoryScreen from "./StoryScreen.astro";
import {
  ACTIVE_MEMBERS,
  ALL_WARNINGS,
  JOIN_URL,
  NEW_ORG_WARNINGS,
  NO_STATS,
  ORG,
  ORG_PATH,
  ORG_STATS,
  PERIOD_LABEL,
  SUPPORT_TREND,
  SUPPORT_TREND_ALL_TIME,
  storyIdentity,
} from "./storyFixtures";

// Six people have ever supported the story organization here (four current,
// two lapsed): one more than the trend waits for.
const STATS_WITH_HISTORY = { ...ORG_STATS, lapsedMembers: 2 };

export default {
  title: "Backoffice/Oversikt",
  component: StoryScreen,
};

const overview = (
  props: Record<string, unknown> = {},
  warnings: OrgWarning[] = [],
  activeMembers = ACTIVE_MEMBERS,
) => ({
  active: "oversikt",
  warnings,
  activeMembers,
  slots: {
    default: {
      component: OrgOverviewScreen,
      props: {
        orgPath: ORG_PATH,
        joinUrl: JOIN_URL,
        stats: STATS_WITH_HISTORY,
        periodLabel: PERIOD_LABEL,
        trend: SUPPORT_TREND,
        ...props,
      },
    },
  },
});

/** An organization in order: nothing to fix, its figures, and this year so far. */
export const Default = { args: overview() };

/** Everything a half-finished organization still owes, as the setup guide:
 *  the first step (creating it) ticked, the next one with its button.
 *  Nobody has joined it, so it carries no figures at all, and it has uploaded
 *  no logo or banner either: the chrome then shows its name alone. */
export const NeedsSetup = {
  args: {
    ...overview({ warnings: ALL_WARNINGS, stats: NO_STATS, trend: [] }, ALL_WARNINGS, 0),
    identity: storyIdentity(ORG),
  },
};

/** Just signed up: the agreement was accepted and a membership stated on the
 *  create form, so the guide opens two steps in with Vipps as what is next. */
export const JustSignedUp = {
  args: {
    ...overview({ warnings: NEW_ORG_WARNINGS, stats: NO_STATS, trend: [] }, NEW_ORG_WARNINGS, 0),
    identity: storyIdentity(ORG),
  },
};

/** Set up and waiting for its first supporter: every figure is a nothing, and
 *  one line says it is ready and where to start sharing. */
export const NobodyHasJoinedYet = {
  args: overview({ stats: NO_STATS, trend: [] }, [], 0),
};

/** Everything since the first supporter: a dashed line marks each 1 January
 *  with its year, too many months to name each, and the line goes without dots. */
export const AllTime = {
  args: overview({ trend: SUPPORT_TREND_ALL_TIME, trendRange: "all" }),
};

/** Five people have ever supported it: too few for a trend to say anything,
 *  so the page ends with the figures and no "Utvikling" at all. */
export const TooFewForATrend = {
  args: overview({ stats: ORG_STATS }),
};

/** Straight after a price change: who was told, and who the org must tell. */
export const AfterPriceChange = {
  args: overview({ feeNotice: { told: 22, unreached: 2 } }),
};
