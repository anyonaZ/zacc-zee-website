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

// Topics on the Writing page. Each one decides the next step offered at the end of an article.
export const TOPICS = {
  building: "Building",
  ai: "AI at work",
  data: "Data",
  notes: "Notes",
} as const;
type TopicKey = keyof typeof TOPICS;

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

// Public articles: Markdown files written on the laptop (src/content/writing/<slug>.md).
const writing = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(), // one or two sentences: shown in lists, under the title and in search results
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(Object.keys(TOPICS) as [TopicKey, ...TopicKey[]]),
    tags: z.array(z.string()).default([]),
    // three of the brand's signs; made from the title when left out (src/scripts/signs.ts)
    sigil: z.string().optional(),
    draft: z.boolean().default(false), // drafts show on the dev server only
  }),
});

// Sealed scrolls: written in vault/scrolls (ignored by Git) and sealed by `npm run seal`.
// Only these encrypted files are committed; nobody can read them without the answer.
const scrolls = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/scrolls" }),
  schema: z.object({
    kind: z.enum(["glimpsed", "hidden"]), // glimpsed: listed on Writing; hidden: shelved only in a chamber
    chamber: z.string().optional(),
    date: z.coerce.date(),
    sigil: z.string(),
    glyphs: z.string(), // the title in signs, the only title the public sees
    example: z.boolean().default(false), // shown on the dev server and in the preview only, never live
    seal: z.object({
      v: z.literal(1),
      kdf: z.literal("PBKDF2-SHA256"),
      iterations: z.number().int(),
      salt: z.string(),
      iv: z.string(),
      data: z.string(),
    }),
  }),
});

// The Inner Pyramid's chambers: written in vault/chambers (ignored by Git) and sealed by `npm run seal`
// (or the placeholders in docs/labyrinth/example-vault, by `npm run seal -- --example`). Each file is
// one chamber, encrypted with its own key; only the Entrance carries its key in the open.
const chambers = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/chambers" }),
  schema: z.object({
    set: z.enum(["real", "example"]), // example chambers show on the dev server and in the preview only
    entrance: z.string().optional(),
    seal: z.object({ iv: z.string(), data: z.string() }),
  }),
});

export const collections = { work, writing, scrolls, chambers };
