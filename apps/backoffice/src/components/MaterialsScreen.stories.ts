import type { MaterialBackdrop, MaterialTheme } from "@stottemedlem/qr";
import { materialsPath } from "../lib/materials";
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

const here = materialsPath(`${ORG_PATH}/materiell`);

const materials = (theme: MaterialTheme, backdrop: MaterialBackdrop = "solid") => ({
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
        themeHrefs: { light: here("light", backdrop), dark: here("dark", backdrop) },
        backdrop,
        backdropHrefs: { solid: here(theme, "solid"), none: here(theme, "none") },
        previews: materialPreviews(theme, backdrop),
        settingsHref: `${ORG_PATH}/innstillinger`,
      },
    },
  },
});

/** Everything the organization prints, posts and pastes, in the light edition. */
export const Default = { args: materials("light") };

/** The same screen on its dark address: every picture but the plain code turns. */
export const Dark = { args: materials("dark") };

/** Light pictures with no ground of their own, to lay on a light page or photograph. */
export const LightWithoutBackground = { args: materials("light", "none") };

/** Dark pictures with no ground: cream words, shown on ink so they can be seen. */
export const DarkWithoutBackground = { args: materials("dark", "none") };
