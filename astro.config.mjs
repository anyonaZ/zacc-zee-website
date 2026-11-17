// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  // Replace with the real domain once it is bought (see HANDOFF.md).
  site: process.env.SITE_URL ?? "https://zacczee-web.pages.dev",
  devToolbar: { enabled: false },
  // about.html rather than about/index.html: Cloudflare Pages then serves /about
  // directly, with no redirect to /about/.
  build: { format: "file" },
});
