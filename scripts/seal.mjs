// npm run seal: seal every scroll in vault/scrolls (ignored by Git) into src/content/scrolls, then
// every chamber in vault/chambers (scripts/seal-chambers.mjs; guide: docs/labyrinth/README.md).
// npm run seal -- --example: seal only the example chambers in docs/labyrinth/example-vault.
//
// A scroll is a Markdown file with a front matter block:
//   ---
//   title: The words the seeker sees once it opens
//   answer: the words that open it (keep them long for anything personal)
//   kind: glimpsed            # glimpsed: listed on Writing in signs; hidden: only inside a chamber
//   chamber: grand-gallery    # where a hidden scroll is shelved (phase 5)
//   date: 2026-11-18
//   sigil: 𓂋𓐍𓏛               # optional; made from the title when left out
//   example: true             # optional; shown on the dev server and the preview only
//   ---
//   The scroll itself, in Markdown.
//
// The title and the text are turned into HTML, then encrypted with AES-256-GCM under a key made
// from the answer (PBKDF2-SHA256). Only the sealed file is written; the plain text and the answer
// never leave the vault. The browser opens it with the same steps (src/scripts/unseal.ts).
//   --prune   also delete sealed scrolls whose source file is no longer in the vault
import { readFile, writeFile, readdir, unlink, mkdir } from "node:fs/promises";
import { webcrypto as crypto, createHash } from "node:crypto";
import { join, basename } from "node:path";
import { parse as parseYaml } from "yaml";
import { marked } from "marked";
import { normalize } from "./seal-common.mjs";
import { sealChambers } from "./seal-chambers.mjs";

const VAULT = "vault/scrolls";
const OUT = "src/content/scrolls";
const ITERATIONS = 600_000; // takes a phone about a second per attempt: slow to guess, fine to open
const BY_LETTER = {
  z: "𓊃", a: "𓄿", d: "𓂧", o: "𓍯", c: "𓎡", k: "𓎡", q: "𓎡", g: "𓎼", n: "𓈖", y: "𓇌",
  i: "𓇌", e: "𓇌", r: "𓂋", l: "𓂋", h: "𓐍", x: "𓐍", t: "𓏏", w: "𓅱", u: "𓅱", j: "𓆓", s: "𓋴",
}; // the same letters as src/scripts/signs.ts
const SCROLL = "𓏛";
const SMALL = new Set(["a", "an", "and", "the", "to", "of", "in", "on", "for", "with", "your", "you", "is", "it", "how", "why", "what", "my", "our", "we", "i", "at", "by", "or"]);


const spell = (w) => [...w.toLowerCase()].map((c) => BY_LETTER[c] ?? "").join("");
const signWords = (title) => {
  const words = title.split(/\s+/).map(spell).filter(Boolean).slice(0, 4);
  return words.length ? `${words.map((w) => [...w].slice(0, 5).join("")).join(" ")} ${SCROLL}` : SCROLL;
};
const sigil = (title) => {
  const out = [];
  for (const w of title.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter((x) => x && !SMALL.has(x))) {
    const signs = [...spell(w)];
    const pick = signs.find((x) => !out.includes(x)) ?? signs[0]; // the same rule as src/scripts/signs.ts
    if (pick) out.push(pick);
    if (out.length === 3) break;
  }
  while (out.length < 3) out.push(SCROLL);
  return out.join("");
};
const b64 = (bytes) => Buffer.from(bytes).toString("base64");

async function seal(text, answer) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalize(answer)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt"],
  );
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { v: 1, kdf: "PBKDF2-SHA256", iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) };
}

function split(source, file) {
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter block at the top`);
  return { meta: parseYaml(m[1]) ?? {}, body: m[2] };
}

const prune = process.argv.includes("--prune");
if (process.argv.includes("--example")) {
  try { await sealChambers({ example: true }); process.exit(0); }
  catch (err) { console.error(String(err.message ?? err)); process.exit(1); }
}
await mkdir(VAULT, { recursive: true });
await mkdir(OUT, { recursive: true });
const files = (await readdir(VAULT)).filter((f) => f.endsWith(".md"));
if (!files.length) console.log(`No scrolls in ${VAULT}/. Write one there (see the top of scripts/seal.mjs).`);
const made = new Set();
let problems = 0;
for (const file of files) {
  try {
    const { meta, body } = split(await readFile(join(VAULT, file), "utf8"), file);
    for (const k of ["title", "answer", "kind", "date"]) if (!meta[k]) throw new Error(`${file}: "${k}" is missing`);
    if (!["glimpsed", "hidden"].includes(meta.kind)) throw new Error(`${file}: kind must be glimpsed or hidden`);
    if (normalize(String(meta.answer)).length < 6) console.warn(`warning: ${file}: a short answer can be guessed; use a longer one for anything personal`);
    // the address of a scroll: stable while the file and answer stay the same, and says nothing about either
    const id = createHash("sha256").update(`zz-scroll/${basename(file, ".md")}/${normalize(String(meta.answer))}`).digest("hex").slice(0, 12);
    const html = `<h1>${String(meta.title).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</h1>\n${await marked.parse(body)}`;
    const date = meta.date instanceof Date ? meta.date.toISOString().slice(0, 10) : String(meta.date);
    const sealed = {
      kind: meta.kind,
      ...(meta.chamber ? { chamber: String(meta.chamber) } : {}),
      date,
      sigil: meta.sigil ? String(meta.sigil) : sigil(String(meta.title)),
      glyphs: meta.glyphs ? String(meta.glyphs) : signWords(String(meta.title)),
      ...(meta.example ? { example: true } : {}),
      source: createHash("sha256").update(basename(file)).digest("hex").slice(0, 10), // lets --prune match files, reveals nothing
      seal: await seal(html, String(meta.answer)),
    };
    await writeFile(join(OUT, `${id}.json`), `${JSON.stringify(sealed, null, 2)}\n`);
    made.add(`${id}.json`);
    console.log(`sealed ${file} -> ${OUT}/${id}.json (${meta.kind})`);
  } catch (err) {
    problems++;
    console.error(String(err.message ?? err));
  }
}
// Re-sealing changes the address only when the answer or the file name changes; old copies are reported
for (const f of (await readdir(OUT)).filter((x) => x.endsWith(".json") && !made.has(x))) {
  const { source } = JSON.parse(await readFile(join(OUT, f), "utf8"));
  const stillHere = files.some((v) => createHash("sha256").update(v).digest("hex").slice(0, 10) === source);
  if (prune && (stillHere || files.length)) { await unlink(join(OUT, f)); console.log(`removed old ${f}`); }
  else console.log(`note: ${OUT}/${f} has no matching scroll in the vault${stillHere ? " (an older seal of a scroll you changed)" : ""}; run with --prune to remove it`);
}
// Chambers come after scrolls: a hidden scroll travels inside the chamber that shelves it
try { await sealChambers(); } catch (err) { problems++; console.error(String(err.message ?? err)); }
process.exit(problems ? 1 : 0);
