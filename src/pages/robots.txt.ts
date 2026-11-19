// robots.txt, with the sitemap's full address. The Inner Pyramid is closed to search engines:
// its chambers and the papyrus (/p/) and the false door (/sanctum, src/pages/sanctum.astro, which
// the curious find by reading this file). The pages also say noindex, nofollow, in their HTML and in
// an X-Robots-Tag header (public/_headers), for crawlers that skip this file.
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /p/\nDisallow: /sanctum\n\nSitemap: ${new URL("/sitemap-index.xml", site)}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
