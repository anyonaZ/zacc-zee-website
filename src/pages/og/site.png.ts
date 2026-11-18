// The site's own share image, used by every page without one of its own.
import type { APIRoute } from "astro";
import { renderCard } from "../../lib/og";

export const GET: APIRoute = async () => {
  const png = await renderCard({ kicker: "Software · Data · AI", title: "We build the systems your business will run on.", footer: "Apps, payments, data and AI agents" });
  return new Response(png as BodyInit, { headers: { "content-type": "image/png" } });
};
