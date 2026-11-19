// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Code blocks in articles: a Temple Night panel in the brand's colours.
/** @type {import("shiki").ThemeRegistration} */
const zzCode = {
  name: "zacczee",
  type: "dark",
  colors: { "editor.background": "#0C1F1E", "editor.foreground": "#E9EFEC" },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#8FA39E", fontStyle: "italic" } },
    { scope: ["string", "string.quoted", "string.template"], settings: { foreground: "#F3D98B" } },
    { scope: ["constant.numeric", "constant.language", "constant.character"], settings: { foreground: "#B8F0DE" } },
    { scope: ["keyword", "storage", "storage.type", "keyword.control"], settings: { foreground: "#9ED8C6" } },
    { scope: ["entity.name.function", "support.function", "meta.function-call"], settings: { foreground: "#FFF1BF" } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"], settings: { foreground: "#D9B04C" } },
    { scope: ["variable", "variable.other", "meta.object-literal.key"], settings: { foreground: "#E9EFEC" } },
    { scope: ["entity.name.tag", "support.type.property-name", "meta.property-name"], settings: { foreground: "#9ED8C6" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: "#A9B8B4" } },
  ],
};

// Pages kept out of the sitemap: sealed scrolls, thank-you and offline pages, and anything private
const PRIVATE = /\/(writing\/scroll\/|start\/thanks|offline|404|p\/|sanctum)/;

export default defineConfig({
  // Replace with the real domain once it is bought (see HANDOFF.md).
  site: process.env.SITE_URL ?? "https://zacczee-web.pages.dev",
  devToolbar: { enabled: false },
  // about.html rather than about/index.html: Cloudflare Pages then serves /about
  // directly, with no redirect to /about/.
  build: { format: "file" },
  markdown: { shikiConfig: { theme: zzCode, wrap: false } },
  integrations: [sitemap({ filter: (page) => !PRIVATE.test(page) })],
});
