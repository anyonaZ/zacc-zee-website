import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Filters on the Work page. A case can sit under several.
export const FILTERS = {
  fintech: "Fintech",
  agritech: "Agritech",
  ai: "AI and agents",
  data: "Data",
  web: "Web",
  mobile: "Mobile",
  "small-business": "Small business",
} as const;

const frame = z.enum(["phone", "tablet", "desktop", "plain"]);

const work = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/work" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      kind: z.string(), // short sector line shown above the title, e.g. "Agritech · Marketplace"
      filters: z.array(z.enum(Object.keys(FILTERS) as [keyof typeof FILTERS, ...(keyof typeof FILTERS)[]])),
      order: z.number(),
      featured: z.boolean().default(false), // shown in the home page's Hall of Records
      client: z.string(),
      role: z.string(),
      period: z.coerce.string(),
      status: z.string(),
      stack: z.array(z.string()),
      outcomes: z.array(z.string()),
      // a tall image for the stone record, and a wide one for the top of the case study
      card: z.object({ src: image(), alt: z.string() }).optional(),
      hero: z.object({ src: image(), alt: z.string(), frame: frame.default("desktop") }).optional(),
      // drawn instead of a screenshot when there is none to show
      diagram: z.enum(["agents", "analytics"]).optional(),
      gallery: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string(), frame: frame.default("desktop") }))
        .default([]),
      links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
      credit: z.string().optional(),
      note: z.string().optional(),
    }),
});

export const collections = { work };
