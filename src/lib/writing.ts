// Shared by the Writing pages, the feed and the share images.
import { getCollection, type CollectionEntry } from "astro:content";
import { TOPICS } from "../content.config";
import { sigil } from "../scripts/signs";
import { ecDate } from "../scripts/ethiopian";

export type Article = CollectionEntry<"writing">;
export type Scroll = CollectionEntry<"scrolls">;

/** Example scrolls show on the dev server and in the preview build only, never on the live site. */
export const showExamples = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_EXAMPLES === "1";

/** Public articles, newest first. Drafts show on the dev server only. */
export async function articles(): Promise<Article[]> {
  const all = await getCollection("writing", (a) => import.meta.env.DEV || !a.data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Glimpsed scrolls: sealed, but listed on Writing in signs. Hidden scrolls are never listed. */
export async function glimpsed(): Promise<Scroll[]> {
  const all = await getCollection("scrolls", (s) => s.data.kind === "glimpsed" && (showExamples || !s.data.example));
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const sigilOf = (a: Article) => a.data.sigil ?? sigil(a.data.title);
export const topicName = (a: Article) => TOPICS[a.data.topic];

/** Minutes to read, at about 230 words a minute (code and markup ignored). */
export function readingTime(body = ""): number {
  const words = body.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ").replace(/[#*_>`\[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

// Public dates read in the Gregorian calendar; the Ethiopian day goes alongside, low-key
// (src/scripts/ethiopian.ts). <time datetime> stays ISO.
export const longDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const shortDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const ethiopianDate = (d: Date) => ecDate(d, true);

/** The next step offered at the end of an article, matched to its topic. */
export const NEXT_STEP: Record<keyof typeof TOPICS, { lead: string; label: string; href: string }> = {
  ai: { lead: "Want to know where AI would save your company the most time?", label: "Take the AI readiness check", href: "/ai/readiness" },
  building: { lead: "Planning an app, a platform or a payment system?", label: "Estimate your project", href: "/estimate" },
  data: { lead: "Have sales, stock or payment records you never have time to study?", label: "Talk to us about your data", href: "/start?type=data" },
  notes: { lead: "Have a project in mind?", label: "Start a project", href: "/start" },
};
