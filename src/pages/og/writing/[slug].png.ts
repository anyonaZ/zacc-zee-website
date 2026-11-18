// A share image for every public article (sealed scrolls get none).
import type { APIRoute } from "astro";
import { articles, sigilOf, topicName, readingTime, type Article } from "../../../lib/writing";
import { renderCard } from "../../../lib/og";

export async function getStaticPaths() {
  return (await articles()).map((a) => ({ params: { slug: a.id }, props: { a } }));
}

export const GET: APIRoute = async ({ props }) => {
  const a = (props as { a: Article }).a;
  const png = await renderCard({ kicker: `Writing · ${topicName(a)}`, title: a.data.title, sigil: sigilOf(a), footer: `${readingTime(a.body)} min read` });
  return new Response(png as BodyInit, { headers: { "content-type": "image/png" } });
};
