// The check for a seeker stage's key, for src/config/seeker.ts.
// usage: node scripts/seeker-check.mjs <stage 1-4> <key>
// Run it on the laptop; never commit the key itself (it belongs with the chamber, sealed in vault/).
import { createHash } from "node:crypto";

const [stage, key] = process.argv.slice(2);
if (!/^[1-4]$/.test(stage ?? "") || !key) {
  console.error("usage: node scripts/seeker-check.mjs <stage 1-4> <key>");
  process.exit(1);
}
if (key.length < 24) console.warn("warning: a short key can be guessed from its hash; use the chamber's long random sealing key");
console.log(createHash("sha256").update(`zz-seeker/${stage}/${key}`).digest("hex"));
