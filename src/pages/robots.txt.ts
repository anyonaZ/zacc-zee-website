// robots.txt, with the sitemap's full address (phase 5 adds its false door here)
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site)}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
