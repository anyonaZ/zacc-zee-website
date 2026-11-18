// The Writing feed: public articles only. Sealed scrolls never appear here.
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { articles, topicName } from "../../lib/writing";
import { site } from "../../config/site";

export async function GET(context: APIContext) {
  const list = await articles();
  return rss({
    title: `${site.name}: Writing`,
    description: "Plain notes on building software, putting AI to work and reading data.",
    site: context.site ?? "https://zacczee-web.pages.dev",
    items: list.map((a) => ({
      title: a.data.title,
      description: a.data.summary,
      pubDate: a.data.date,
      link: `/writing/${a.id}`,
      categories: [topicName(a), ...a.data.tags],
    })),
    customData: "<language>en</language>",
    trailingSlash: false, // pages are served as /writing/<slug>, without a slash
  });
}
