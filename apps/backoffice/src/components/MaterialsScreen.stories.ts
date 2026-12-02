import type { MaterialTheme } from "@stottemedlem/qr";
import MaterialsScreen from "./MaterialsScreen.astro";
import StoryScreen from "./StoryScreen.astro";
import {
  EMBED_JOIN_URL,
  EMBED_QR_CARD_URL,
  JOIN_URL,
  materialPreviews,
  ORG,
  ORG_PATH,
  QR_CARD_URL,
} from "./storyFixtures";

export default {
  title: "Backoffice/Materiell",
  component: StoryScreen,
};

const materials = (theme: MaterialTheme) => ({
  active: "materiell",
  slots: {
    default: {
      component: MaterialsScreen,
      props: {
        orgName: ORG.name,
        joinUrl: JOIN_URL,
        embedJoinUrl: EMBED_JOIN_URL,
        imageUrl: QR_CARD_URL,
        embedImageUrl: EMBED_QR_CARD_URL,
        theme,
        themeHrefs: { light: `${ORG_PATH}/materiell`, dark: `${ORG_PATH}/materiell?utgave=mork` },
        previews: materialPreviews(theme),
      },
    },
  },
});

/** Everything the organization prints, posts and pastes, in the light edition. */
export const Default = { args: materials("light") };

/** The same screen on its dark address: every picture but the plain code turns. */
export const Dark = { args: materials("dark") };
