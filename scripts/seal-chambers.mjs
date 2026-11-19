// Sealing the Inner Pyramid: every chamber in <vault>/chambers/*.md becomes one encrypted file in
// src/content/chambers/, and the few things the public site needs (where the Entrance is, the
// checks for the seeker's stages, the typed words) go in src/labyrinth/<set>.json.
// Run through `npm run seal` (the real vault, vault/) or `npm run seal -- --example`
// (the placeholders in docs/labyrinth/example-vault/). The full guide: docs/labyrinth/README.md.
//
// How it holds together:
// - Every chamber has its own key and address, both made from the vault's secret (HMAC-SHA256), so
//   sealing again gives the same addresses and nobody can work one out without the secret.
// - A chamber's words, hints and doors are encrypted with its key (AES-256-GCM). Its doors sit
//   inside it: each door holds the next chamber's key, locked under the answer (PBKDF2-SHA256,
//   600,000 rounds) or under a token the page hands over when something happens (stillness, a
//   compass bearing, night, a held note, the scanner). Only a seeker standing in a chamber sees its
//   doors, and only the right answer opens one.
// - The Entrance is the one chamber anyone can open: its key is public, and every threshold on the
//   public site leads to it. Everything past it is sealed.
// - Nothing is random at seal time: salts and IVs come from the secret and the content, so an
//   unchanged chamber seals to the same bytes and Git shows only real changes.
import { readFile, writeFile, readdir, unlink, mkdir } from "node:fs/promises";
import { webcrypto as crypto, createHash, createHmac, randomBytes } from "node:crypto";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { marked } from "marked";
import { normalize } from "./seal-common.mjs";

const ITERATIONS = 600_000; // an answer a person types: slow to guess, about a second to open on a phone
const TOKEN_ITERATIONS = 1_000; // a token is long and random already
const OUT = "src/content/chambers";
const PUBLIC = "src/labyrinth";
const DOOR_KINDS = ["answer", "parts", "signs", "stillness", "compass", "voice", "night", "outside", "scan"];
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const b64 = (bytes) => Buffer.from(bytes).toString("base64");

function split(source, file) {
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter block at the top`);
  try {
    return { meta: parseYaml(m[1]) ?? {}, body: m[2] };
  } catch (err) {
    throw new Error(`${file}: the front matter is not valid YAML (put quotes around text with a colon in it): ${err.message.split("\n")[0]}`);
  }
}

export async function sealChambers({ example = false } = {}) {
  const vault = example ? "docs/labyrinth/example-vault" : "vault";
  const set = example ? "example" : "real";
  let settings;
  try {
    settings = parseYaml(await readFile(join(vault, "labyrinth.yml"), "utf8")) ?? {};
  } catch {
    if (example) throw new Error(`${vault}/labyrinth.yml is missing`);
    console.log(`No ${vault}/labyrinth.yml: no chambers to seal. Copy docs/labyrinth/example-vault/ to vault/ to start.`);
    return 0;
  }
  if (!settings.secret || settings.secret === "REPLACE") {
    if (example) throw new Error("the example vault has no secret");
    settings.secret = randomBytes(32).toString("hex"); // made once, on the first seal, and kept
    const text = await readFile(join(vault, "labyrinth.yml"), "utf8");
    await writeFile(join(vault, "labyrinth.yml"), /^secret:.*$/m.test(text)
      ? text.replace(/^secret:.*$/m, `secret: ${settings.secret}`) : `secret: ${settings.secret}\n${text}`);
    console.log(`made a secret for ${vault}/labyrinth.yml; keep that file safe and never commit it`);
  }
  const secret = String(settings.secret);
  if (secret.length < 32) throw new Error("labyrinth.yml: the secret must be at least 32 characters");
  const hmac = (label) => createHmac("sha256", secret).update(label).digest();
  const keyOf = (id) => hmac(`key/${id}`);
  const slugOf = (id) => hmac(`slug/${id}`).toString("hex").slice(0, 10);
  const stageKey = (n) => hmac(`stage/${n}`).toString("hex");
  const tokenOf = (label) => hmac(`token/${label}`).toString("hex");
  const ivOf = (label, text) => hmac(`iv/${label}/${createHash("sha256").update(text).digest("hex")}`).subarray(0, 12);

  async function lock(rawKey, text, label) {
    const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
    const iv = ivOf(label, text);
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
    return { iv: b64(iv), data: b64(new Uint8Array(data)) };
  }
  async function wrap(words, text, label, iterations = ITERATIONS) {
    const salt = hmac(`salt/${label}`).subarray(0, 16);
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalize(words)), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, base, 256);
    return { iterations, salt: b64(salt), ...(await lock(new Uint8Array(bits), text, `wrap/${label}`)) };
  }

  // Read every chamber
  const dir = join(vault, "chambers");
  const files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".md")).sort();
  if (!files.length) throw new Error(`no chambers in ${dir}/`);
  const chambers = [];
  for (const file of files) {
    const { meta, body } = split(await readFile(join(dir, file), "utf8"), file);
    for (const k of ["id", "name"]) if (!meta[k]) throw new Error(`${file}: "${k}" is missing`);
    if (!/^[a-z0-9-]+$/.test(meta.id)) throw new Error(`${file}: id may hold only a-z, 0-9 and -`);
    if (chambers.some((c) => c.id === meta.id)) throw new Error(`${file}: the id "${meta.id}" is used twice`);
    if (meta.stage != null && ![1, 2, 3, 4].includes(meta.stage)) throw new Error(`${file}: stage must be 1, 2, 3 or 4`);
    chambers.push({ ...meta, file, body, doors: meta.doors ?? [] });
  }
  const byId = new Map(chambers.map((c) => [c.id, c]));
  const entrance = chambers.filter((c) => c.doors.some((d) => d.from === "threshold"));
  if (entrance.length !== 1) throw new Error(`exactly one chamber needs a door "from: threshold" (found ${entrance.length})`);
  const signs = chambers.filter((c) => c.sign).map((c) => String(c.sign));

  // The doors, gathered on the chamber they lead out of
  const exits = new Map(chambers.map((c) => [c.id, []]));
  const ways = []; // for the walkthrough
  for (const to of chambers) {
    for (const [i, d] of to.doors.entries()) {
      if (d.from === "threshold") { ways.push(`- **${to.name}**: from any threshold on the public site`); continue; }
      const from = byId.get(d.from);
      if (!from) throw new Error(`${to.file}: door ${i + 1} comes from "${d.from}", which is not a chamber id`);
      const kinds = DOOR_KINDS.filter((k) => d[k] != null);
      if (kinds.length !== 1) throw new Error(`${to.file}: door ${i + 1} needs exactly one of ${DOOR_KINDS.join(", ")}`);
      const kind = kinds[0];
      const label = `${d.from}/${to.id}/${i}`;
      const opens = JSON.stringify({ slug: slugOf(to.id), key: b64(keyOf(to.id)) });
      const exit = { kind, label: d.label ? String(d.label) : null };
      let how;
      if (kind === "answer") {
        exit.wrap = await wrap(String(d.answer), opens, label);
        how = `the answer "${d.answer}"`;
      } else if (kind === "parts") {
        if (!Array.isArray(d.parts) || d.parts.length < 2) throw new Error(`${to.file}: door ${i + 1}: parts needs a list of two or more`);
        exit.parts = d.parts.map((p, n) => ({ label: String(p.label ?? `Part ${n + 1}`), type: p.type === "sign" ? "sign" : "text" }));
        exit.wrap = await wrap(d.parts.map((p) => normalize(String(p.answer))).join(" | "), opens, label);
        how = `all of ${d.parts.map((p) => `"${p.answer}"`).join(", ")}`;
      } else if (kind === "signs") {
        if (signs.length < 2) throw new Error(`${to.file}: a signs door needs chambers that give signs`);
        exit.count = signs.length;
        exit.wrap = await wrap(signs.join(""), opens, label);
        how = `every sign in order: ${signs.join(" ")}`;
      } else {
        // a door opened by something the seeker does: the page hands over the token when it happens
        const token = tokenOf(label);
        exit.token = token;
        exit.wrap = await wrap(token, opens, label, TOKEN_ITERATIONS);
        if (kind === "stillness") {
          exit.seconds = Number(d.stillness);
          if (!(exit.seconds >= 5 && exit.seconds <= 600)) throw new Error(`${to.file}: stillness is a number of seconds (5 to 600)`);
          how = `${exit.seconds} seconds without moving`;
        } else if (kind === "compass") {
          const bearing = { north: 0, east: 90, south: 180, west: 270 }[String(d.compass).toLowerCase()] ?? Number(d.compass);
          if (!Number.isFinite(bearing)) throw new Error(`${to.file}: compass is north, east, south, west or degrees`);
          exit.bearing = bearing;
          how = `facing ${d.compass} with a phone`;
        } else if (kind === "voice") {
          const note = String(d.voice).toUpperCase();
          if (!NOTES.includes(note)) throw new Error(`${to.file}: voice is a note name: ${NOTES.join(" ")}`);
          exit.note = note;
          how = `a steady ${note} (hummed or sung, any octave)`;
        } else if (kind === "night") {
          exit.from = 18; exit.to = 6; // by the visitor's own clock
          how = "visiting between 18:00 and 06:00";
        } else if (kind === "outside") {
          how = "the mark outside the box";
        } else if (kind === "scan") {
          how = "the door the scanner shows";
        }
      }
      exits.get(from.id).push(exit);
      ways.push(`- **${to.name}**: from ${from.name}, by ${how}`);
    }
  }

  // Hidden scrolls shelved in a chamber travel inside it
  const scrolls = [];
  for (const f of (await readdir("src/content/scrolls").catch(() => [])).filter((x) => x.endsWith(".json"))) {
    const s = JSON.parse(await readFile(join("src/content/scrolls", f), "utf8"));
    if (s.kind === "hidden" && Boolean(s.example) === example) scrolls.push({ id: f.replace(/\.json$/, ""), ...s });
  }

  await mkdir(OUT, { recursive: true });
  await mkdir(PUBLIC, { recursive: true });
  const made = new Set();
  const walk = [];
  for (const c of chambers) {
    const parts = c.body.split(/<!--\s*layer:\s*([\s\S]*?)\s*-->/);
    const first = await marked.parse(parts[0]);
    const layers = [];
    for (let n = 1; n < parts.length; n += 2) {
      layers.push(await wrap(parts[n], await marked.parse(parts[n + 1] ?? ""), `${c.id}/layer/${layers.length}`));
    }
    const shelf = scrolls.filter((s) => s.chamber === c.id).map(({ id, sigil, glyphs, seal }) => ({ id, sigil, glyphs, seal }));
    const payload = {
      v: 1,
      id: c.id,
      number: c.number != null ? String(c.number) : null,
      name: String(c.name),
      purpose: c.purpose ? String(c.purpose) : null,
      place: String(c.place ?? c.id),
      sign: c.sign ? String(c.sign) : null,
      stage: c.stage ?? null,
      stageKey: c.stage ? stageKey(c.stage) : null,
      gives: (c.gives ?? []).map(String),
      html: first,
      layers,
      hints: (c.hints ?? []).map(String),
      exits: exits.get(c.id),
      mirror: (c.mirror ?? []).map(String),
      coffer: Boolean(c.coffer),
      keepsake: Boolean(c.keepsake),
      pit: Boolean(c.pit),
      newest: Boolean(c.newest),
      void: Boolean(c.void),
      shelf: c.shelf ? shelf : [],
    };
    const slug = slugOf(c.id);
    const isEntrance = c === entrance[0];
    const file = {
      set,
      ...(isEntrance ? { entrance: b64(keyOf(c.id)) } : {}), // the one public key
      seal: await lock(keyOf(c.id), JSON.stringify(payload), `chamber/${c.id}`),
    };
    await writeFile(join(OUT, `${slug}.json`), `${JSON.stringify(file, null, 2)}\n`);
    made.add(`${slug}.json`);
    walk.push(`| ${c.number ?? ""} | ${c.name} | \`/p/${slug}\` | ${c.stage ?? ""} | ${c.sign ?? ""} | ${layers.length ? parts.filter((_, n) => n % 2).map((a) => `"${a}"`).join(" → ") : ""} |`);
    if (!c.doors.length && !c.void) console.warn(`warning: ${c.file}: no door leads into this chamber`);
    if (c.shelf && !shelf.length) console.log(`note: ${c.file}: the shelf is empty (no hidden scroll with chamber: ${c.id})`);
  }
  // A chamber no longer in the vault (or a renamed id) leaves an old file behind: remove it
  for (const f of (await readdir(OUT)).filter((x) => x.endsWith(".json") && !made.has(x))) {
    const old = JSON.parse(await readFile(join(OUT, f), "utf8"));
    if (old.set === set) { await unlink(join(OUT, f)); console.log(`removed ${OUT}/${f} (no longer in the vault)`); }
  }

  // The few public things: where the Entrance is, the stage checks, the typed words (as salted hashes)
  const sha = (text) => createHash("sha256").update(text).digest("hex");
  const salt = hmac("words").toString("hex").slice(0, 16);
  const words = Object.entries(settings.words ?? {}).map(([name, w]) => {
    const letters = String(w).toLowerCase().replace(/[^a-z]/g, "");
    if (letters.length < 4) throw new Error(`labyrinth.yml: the word for "${name}" needs at least four letters`);
    return { n: letters.length, h: sha(`${salt}/${letters}`) };
  });
  const stages = [...new Set(chambers.map((c) => c.stage).filter(Boolean))].sort();
  const checks = Object.fromEntries([1, 2, 3, 4].map((s) => [s, stages.includes(s) ? sha(`zz-seeker/${s}/${stageKey(s)}`) : null]));
  await writeFile(join(PUBLIC, `${set}.json`), `${JSON.stringify({ entrance: `/p/${slugOf(entrance[0].id)}`, checks, salt, words }, null, 2)}\n`);

  // A private map for the author: every address, door and answer. It stays in the vault.
  const guide = [
    `# The ${example ? "example " : ""}Inner Pyramid: walkthrough`,
    "",
    `Made by \`npm run seal${example ? " -- --example" : ""}\`. ${example ? "These are placeholders, so this file may be committed." : "**Never commit this file: it holds every answer.**"}`,
    "",
    "| No. | Chamber | Address | Stage | Sign | Layers |",
    "|---|---|---|---|---|---|",
    ...walk,
    "",
    "## The ways in",
    "",
    ...ways,
    "",
    `The King's Chamber signs, in order: ${signs.join(" ")}`,
    "",
  ].join("\n");
  await writeFile(join(vault, "walkthrough.md"), guide);
  console.log(`sealed ${chambers.length} chambers (${set}) -> ${OUT}/; entrance /p/${slugOf(entrance[0].id)}; walkthrough in ${vault}/walkthrough.md`);
  return chambers.length;
}

