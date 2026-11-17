#!/usr/bin/env node
// Copies brand files from anyonaZ/zacc-zee-brand into this site, and writes the
// contact details from contact.yml into .env.local (ignored by Git).
//
//   npm run brand                      # brand repo cloned next to this one
//   BRAND_DIR=/path/to/zacc-zee-brand npm run brand
//
// Logos and colour tokens are committed (the build on Cloudflare needs them).
// Contact details are not: on Cloudflare, set the same PUBLIC_CONTACT_* variables
// in the project's environment settings (see HANDOFF.md).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = resolve(process.env.BRAND_DIR ?? join(root, "..", "zacc-zee-brand"));
if (!existsSync(join(brand, "contact.yml"))) {
  console.error(`Brand repository not found at ${brand}. Clone anyonaZ/zacc-zee-brand next to this repo, or set BRAND_DIR.`);
  process.exit(1);
}

const copies = [
  ["logos/full/clean/zacczee-logo-for-dark-backgrounds.svg", "public/brand/logo-dark.svg"],
  ["logos/full/clean/zacczee-logo-for-light-backgrounds.svg", "public/brand/logo-light.svg"],
  ["logos/icon/clean/zacczee-icon-for-dark-backgrounds.svg", "public/brand/icon-dark.svg"],
  ["logos/icon/web/zacczee-head-plain-solid-dark.svg", "public/brand/icons/favicon.svg"],
  ["logos/icon/web/zacczee-head-solid-dark-32.png", "public/brand/icons/favicon-32.png"],
  ["logos/icon/web/zacczee-icon-solid-dark-180.png", "public/brand/icons/apple-touch-icon.png"],
  ["logos/icon/web/zacczee-icon-solid-dark-192.png", "public/brand/icons/icon-192.png"],
  ["logos/icon/web/zacczee-icon-solid-dark-512.png", "public/brand/icons/icon-512.png"],
  ["tokens/colours.css", "src/styles/brand-tokens.css"],
];
for (const [from, to] of copies) {
  const dest = join(root, to);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(brand, from), dest);
  console.log(`copied ${from} -> ${to}`);
}

// contact.yml: simple `key: "value"` lines
const contact = {};
for (const line of readFileSync(join(brand, "contact.yml"), "utf8").split("\n")) {
  const m = line.match(/^(\w+):\s*"(.*)"\s*$/);
  if (m) contact[m[1]] = m[2];
}
const keys = ["full_name", "sign_off_name", "title", "company", "phone", "whatsapp", "email", "website", "address"];
const env = keys.map((k) => `PUBLIC_CONTACT_${k.toUpperCase()}=${JSON.stringify(contact[k] ?? "")}`).join("\n");
writeFileSync(join(root, ".env.local"), `# Written by scripts/sync-brand.mjs from contact.yml. Do not commit.\n${env}\n`);
const empty = keys.filter((k) => !contact[k]);
console.log("wrote .env.local from contact.yml");
if (empty.length) console.warn(`contact.yml has no value for: ${empty.join(", ")} (the site shows a placeholder or leaves them out)`);
