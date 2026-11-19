// robots.txt, with the sitemap's full address. /sanctum is a false door: listed as forbidden,
// so the curious go and look (src/pages/sanctum.astro).
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /sanctum\n\nSitemap: ${new URL("/sitemap-index.xml", site)}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
