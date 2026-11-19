// A chamber of the Inner Pyramid, opened in the browser. The page holds only the sealed chamber
// (src/pages/p/[slug].astro); its key comes from the seeker's papyrus (or, for the Entrance, from
// the page). Everything here is drawn from the decrypted chamber, written by Zacc on his laptop.
import { openWith, unwrap, unseal, normalize, type Locked, type Wrapped, type Seal } from "./unseal";
import { read, update, signs as gathered, type Papyrus } from "./papyrus";
import { reach } from "./seeker";
import { calm } from "./prefs";
import { BY_LETTER, SCROLL, toSigns } from "./signs";
import { stillness, compass, hasCompass, voice, isNight } from "./doors";
import { keepsake } from "./keepsake";
import type { Stage } from "../config/seeker";

interface Exit {
  kind: "answer" | "parts" | "signs" | "stillness" | "compass" | "voice" | "night" | "outside" | "scan";
  label: string | null;
  wrap: Wrapped;
  token?: string;
  parts?: { label: string; type: "text" | "sign" }[];
  count?: number;
  seconds?: number;
  bearing?: number;
  note?: string;
  from?: number;
  to?: number;
}
interface Shelved { id: string; sigil: string; glyphs: string; seal: Seal }
export interface Chamber {
  v: 1;
  id: string;
  number: string | null;
  name: string;
  purpose: string | null;
  place: string;
  sign: string | null;
  stage: Stage | null;
  stageKey: string | null;
  gives: string[];
  html: string;
  layers: Wrapped[];
  hints: string[];
  exits: Exit[];
  mirror: string[];
  coffer: boolean;
  keepsake: boolean;
  pit: boolean;
  newest: boolean;
  void: boolean;
  shelf: Shelved[];
}

const SIGNS = [...new Set([...Object.values(BY_LETTER), SCROLL])];
const GIFTS: Record<string, string> = {
  torch: "You take the torch. Words are read only where its light falls; you can raise it at any time.",
  scanner: "You take the scanner. It sees through stone what the eye does not.",
  rod: "You take a measuring rod, marked in palms and fingers.",
};

/** Builds an element: h("p", { class: "x" }, "text", child). */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean | undefined> = {}, ...kids: (Node | string | null | undefined)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) el.append(kid);
  return el;
}

const root = document.querySelector<HTMLElement>("[data-chamber]")!;
const slug = root.dataset.chamber!;
const page = JSON.parse(document.getElementById("chamber-seal")!.textContent || "{}") as { seal: Locked; entrance?: string };
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
let uid = 0;
const id = (base: string) => `${base}-${++uid}`;

function sealed(moved = false): void {
  $("[data-sealed]").hidden = false;
  if (moved) $("[data-moved]").hidden = false;
}

async function main(): Promise<void> {
  const held = read().found[slug]?.key;
  const key = page.entrance ?? held;
  if (!key) return sealed();
  const text = await openWith(key, page.seal);
  if (!text) return sealed(Boolean(held));
  const c = JSON.parse(text) as Chamber;
  const first = !read().found[slug]?.name;
  const p = update((pp) => {
    pp.found[slug] = { key, name: c.name, number: c.number, place: c.place, sign: c.sign, at: pp.found[slug]?.at ?? new Date().toISOString().slice(0, 10) };
    pp.gives = [...new Set([...pp.gives, ...c.gives])];
  });
  if (c.stage && c.stageKey) void reach(c.stage, c.stageKey);
  render(c, p, first);
}

function render(c: Chamber, p: Papyrus, first: boolean): void {
  document.title = `${c.name} · ZaccZee Tech`;
  root.dataset.place = c.place;
  $("[data-num]").textContent = c.number ? `Chamber ${c.number}` : "";
  $("[data-name]").textContent = c.name;
  $("[data-purpose]").textContent = c.purpose ?? "";
  $("[data-text]").innerHTML = c.html; // sealed by Zacc on his laptop: trusted
  if (c.sign) $("[data-sign]").append(h("span", { class: "glyphs", "aria-hidden": "true" }, c.sign), h("span", {}, first ? "This chamber gives you a sign. It is kept in your papyrus." : "This chamber's sign is in your papyrus."));
  else $("[data-sign]").remove();
  const gifts = c.gives.filter((g) => GIFTS[g]);
  for (const g of gifts) $("[data-gifts]").append(h("p", {}, GIFTS[g]));
  if (!gifts.length) $("[data-gifts]").remove();

  layers(c, p);
  tools(c, p);
  extras(c, p);
  doors(c);

  $("[data-open]").hidden = false;
  $("[data-tools]").hidden = false;
  $("[data-open]").focus({ preventScroll: true });
}

// ---------------------------------------------------------------- layers: doors behind doors
function layers(c: Chamber, p: Papyrus): void {
  const box = $("[data-layers]");
  const known = p.layers[slug] ?? [];
  const next = async (n: number): Promise<void> => {
    if (n >= c.layers.length) return;
    const answer = known[n];
    if (answer) {
      const html = await unwrap(c.layers[n], answer);
      if (html) { box.append(h("div", { class: "ch__layer" })); (box.lastElementChild as HTMLElement).innerHTML = html; return next(n + 1); }
    }
    const fid = id("layer");
    const form = h("form", { class: "ch__form", autocomplete: "off" },
      h("label", { for: fid }, "Behind this, another door"),
      h("div", { class: "ch__row" }, h("input", { id: fid, name: "words", type: "text", required: true, spellcheck: "false", autocapitalize: "off" }), h("button", { type: "submit", class: "cart cart--line" }, "Open")),
      h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const words = String(new FormData(form).get("words") ?? "");
      const html = await busy(form, () => unwrap(c.layers[n], words));
      if (!html) return say(form, "The door holds.");
      update((pp) => { (pp.layers[slug] ??= [])[n] = words; });
      const layer = h("div", { class: "ch__layer", tabindex: "-1" });
      layer.innerHTML = html;
      form.replaceWith(layer);
      layer.focus();
      void next(n + 1);
    });
    box.append(form);
  };
  void next(0);
}

// ---------------------------------------------------------------- the seeker's tools
function tools(c: Chamber, p: Papyrus): void {
  const lit = $("[data-lit]");
  const torch = $<HTMLButtonElement>("[data-torch]");
  if (p.gives.includes("torch") && !calm()) { // in Quiet or reduced motion every word stays lit
    torch.hidden = false;
    const set = (raised: boolean) => {
      lit.classList.toggle("is-dark", !raised && !calm());
      torch.setAttribute("aria-pressed", String(raised));
      torch.textContent = raised ? "Lower the torch" : "Raise the torch";
    };
    set(Boolean(p.raised));
    torch.addEventListener("click", () => { const r = !read().raised; update((pp) => { pp.raised = r; }); set(r); });
    const move = (x: number, y: number) => {
      const r = lit.getBoundingClientRect();
      lit.style.setProperty("--tx", `${x - r.left}px`);
      lit.style.setProperty("--ty", `${y - r.top}px`);
    };
    window.addEventListener("pointermove", (e) => move(e.clientX, e.clientY), { passive: true });
    window.addEventListener("pointerdown", (e) => move(e.clientX, e.clientY), { passive: true });
    lit.addEventListener("focusin", (e) => { const r = (e.target as HTMLElement).getBoundingClientRect(); move(r.left + r.width / 2, r.top + r.height / 2); });
  }
  const scanner = $<HTMLButtonElement>("[data-scanner]");
  if (p.gives.includes("scanner")) {
    scanner.hidden = false;
    scanner.addEventListener("click", () => {
      const on = document.documentElement.dataset.scan !== "on";
      if (on) document.documentElement.dataset.scan = "on"; else delete document.documentElement.dataset.scan;
      scanner.setAttribute("aria-pressed", String(on));
      if (on) update((pp) => { pp.scanned = true; });
      announce(on ? "The scanner is on. Hidden doors show as outlines." : "The scanner is off.");
    });
  }
  const eye = $<HTMLButtonElement>("[data-eye]");
  if (c.hints.length) {
    eye.hidden = false;
    const list = $("[data-hints]");
    const show = (n: number) => {
      list.replaceChildren(...c.hints.slice(0, n).map((t) => h("li", {}, t)));
      list.hidden = n === 0;
      eye.disabled = n >= c.hints.length;
      eye.lastChild!.textContent = n >= c.hints.length ? "The eye has said all it will" : n ? "Ask the eye again" : "Ask the eye";
    };
    show(p.hints[slug] ?? 0);
    eye.addEventListener("click", () => {
      const n = Math.min(c.hints.length, (read().hints[slug] ?? 0) + 1);
      update((pp) => { pp.hints[slug] = n; });
      show(n);
      (list.lastElementChild as HTMLElement | null)?.setAttribute("tabindex", "-1");
      (list.lastElementChild as HTMLElement | null)?.focus();
    });
  }
}

// ---------------------------------------------------------------- what some chambers hold
function extras(c: Chamber, p: Papyrus): void {
  const box = $("[data-extras]");
  if (c.mirror.length) {
    const sec = h("section", { class: "ch__panel ch__mirror", "aria-labelledby": "mirror-h" },
      h("h2", { id: "mirror-h" }, "The Mirror"),
      h("p", { class: "ch__note" }, "Your answers stay in this browser. Nobody else reads them."));
    for (const q of c.mirror) {
      const fid = id("mirror");
      const area = h("textarea", { id: fid, rows: "3" });
      area.value = p.mirror[q] ?? "";
      area.addEventListener("input", () => update((pp) => { pp.mirror[q] = area.value; }));
      sec.append(h("div", { class: "ch__field" }, h("label", { for: fid }, q), area));
    }
    box.append(sec);
  }
  if (c.coffer) {
    const answers = Object.entries(p.mirror).filter(([, a]) => a.trim());
    const sec = h("section", { class: "ch__panel ch__coffer", "aria-labelledby": "coffer-h" },
      h("h2", { id: "coffer-h" }, "The coffer"),
      h("p", {}, answers.length ? "The coffer is empty. All that is here is what you brought with you:" : "The coffer is empty."));
    if (answers.length) sec.append(h("dl", {}, ...answers.flatMap(([q, a]) => [h("dt", {}, q), h("dd", {}, a)])));
    box.append(sec);
  }
  if (c.keepsake) {
    const fid = id("name");
    const preview = h("p", { class: "ch__cartouche glyphs", "aria-hidden": "true" }, SCROLL);
    const form = h("form", { class: "ch__form", autocomplete: "off" },
      h("label", { for: fid }, "Your name, in the builders' signs"),
      h("div", { class: "ch__row" }, h("input", { id: fid, name: "name", type: "text", maxlength: "28", required: true, autocapitalize: "words" }), h("button", { type: "submit", class: "cart cart--glow" }, "Keep it")),
      h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
    const input = form.querySelector("input")!;
    input.addEventListener("input", () => { preview.textContent = toSigns(input.value); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const blob = await keepsake(input.value.trim());
      if (!blob) return say(form, "This browser cannot draw the keepsake.");
      const a = h("a", { href: URL.createObjectURL(blob), download: "cartouche.png" });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      say(form, "Your cartouche is saved as cartouche.png.");
    });
    box.append(h("section", { class: "ch__panel", "aria-label": "The keepsake" }, preview, form));
  }
  if (c.shelf.length) {
    const sec = h("section", { class: "ch__panel ch__shelf", "aria-labelledby": "shelf-h" }, h("h2", { id: "shelf-h" }, "On the shelf"));
    for (const s of c.shelf) sec.append(scroll(s));
    box.append(sec);
  }
  if (c.newest) {
    const items = JSON.parse(document.getElementById("chamber-newest")?.textContent || "[]") as { title: string; href: string; date: string }[];
    if (items.length) box.append(h("section", { class: "ch__panel", "aria-labelledby": "newest-h" },
      h("h2", { id: "newest-h" }, "Newest in the pyramid"),
      h("ul", { class: "ch__newest" }, ...items.map((i) => h("li", {}, h("a", { href: i.href }, i.title), " ", h("span", { class: "ch__note" }, i.date))))));
  }
  if (c.pit) box.append(h("p", { class: "ch__pit" }, h("a", { href: "/", "data-door": true }, "Climb down into the pit")));
}

const OPENED = "zz-scrolls"; // the same store as the scroll pages: an opened scroll opens again
function scroll(s: Shelved): HTMLElement {
  const fid = id("scroll");
  const open = h("div", { class: "ch__scroll-text", hidden: true, tabindex: "-1" });
  const form = h("form", { class: "ch__form", autocomplete: "off" },
    h("label", { for: fid }, "The words that open it"),
    h("div", { class: "ch__row" }, h("input", { id: fid, name: "words", type: "text", required: true, spellcheck: "false", autocapitalize: "off" }), h("button", { type: "submit", class: "cart cart--line" }, "Break the seal")),
    h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
  const remembered = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(OPENED) || "{}"); } catch { return {}; } };
  const tryOpen = async (words: string, focus: boolean) => {
    const html = await busy(form, () => unseal(s.seal, words));
    if (!html) return say(form, "The seal holds.");
    open.innerHTML = html;
    open.hidden = false;
    form.hidden = true;
    try { localStorage.setItem(OPENED, JSON.stringify({ ...remembered(), [s.id]: words })); } catch { /* storage may be off */ }
    if (focus) open.focus();
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); void tryOpen(String(new FormData(form).get("words") ?? ""), true); });
  const known = remembered()[s.id];
  if (known) void tryOpen(known, false);
  return h("article", { class: "ch__scroll" },
    h("p", { class: "ch__scroll-title" }, h("span", { class: "sr-only" }, "A sealed scroll"), h("span", { class: "glyphs", "aria-hidden": "true" }, s.glyphs)),
    form, open);
}

// ---------------------------------------------------------------- the doors out
function doors(c: Chamber): void {
  const box = $("[data-doors]");
  if (!c.exits.length) { box.remove(); return; }
  for (const exit of c.exits) {
    const el = door(exit);
    if (el) box.append(el);
  }
  if (!box.children.length) box.remove();
}

async function go(exit: Exit, words: string, where: HTMLElement): Promise<boolean> {
  const text = await unwrap(exit.wrap, words);
  if (!text) return false;
  const { slug: to, key } = JSON.parse(text) as { slug: string; key: string };
  update((pp) => { pp.found[to] = { ...(pp.found[to] ?? { name: "", number: null, place: "", sign: null, at: new Date().toISOString().slice(0, 10) }), key }; });
  where.classList.add("is-opening");
  announce("The door opens.");
  setTimeout(() => { location.href = `/p/${to}`; }, calm() ? 0 : 650);
  return true;
}

function door(exit: Exit): HTMLElement | null {
  const title = exit.label ?? "A sealed door";
  if (exit.kind === "answer") return wordDoor(exit, title, [{ label: "The word that opens it", type: "text" }]);
  if (exit.kind === "parts") return wordDoor(exit, title, exit.parts!);
  if (exit.kind === "signs") return signDoor(exit, title);

  const el = h("div", { class: "ch__door", "data-door": true, role: "group", "aria-label": title });
  const msg = h("p", { class: "ch__msg", role: "status", "aria-live": "polite" });
  const sayHere = (t: string) => { msg.textContent = t; };
  const opener = () => void go(exit, exit.token!, el);
  if (exit.kind === "stillness") {
    el.classList.add("ch__still");
    el.append(h("h2", {}, title), h("p", { class: "ch__feather glyphs", "aria-hidden": "true" }, "𓆄"), h("p", { class: "ch__note" }, "The judges are waiting."), msg);
    stillness(exit.seconds!, el, () => { sayHere("The feather settles. The scales are level."); opener(); });
    return el;
  }
  if (exit.kind === "compass") {
    el.append(h("h2", {}, title));
    if (!hasCompass()) { el.append(h("p", { class: "ch__note" }, "This wall answers only to a phone held in the hand.")); return el; }
    const b = h("button", { type: "button", class: "cart cart--line" }, "Face the wall");
    b.addEventListener("click", () => { b.disabled = true; void compass(exit.bearing!, sayHere, opener); });
    el.append(b, msg);
    return el;
  }
  if (exit.kind === "voice") {
    el.append(h("h2", {}, title));
    if (!navigator.mediaDevices?.getUserMedia) { el.append(h("p", { class: "ch__note" }, "This browser cannot listen.")); return el; }
    const b = h("button", { type: "button", class: "cart cart--line" }, "Hum a steady note");
    b.addEventListener("click", () => { b.disabled = true; void voice(exit.note!, sayHere, opener).finally(() => { b.disabled = false; }); });
    el.append(b, h("p", { class: "ch__note" }, "Uses your microphone while you hum. Nothing is recorded or sent."), msg);
    return el;
  }
  if (exit.kind === "night") {
    el.append(h("h2", {}, title));
    if (!isNight(exit.from ?? 18, exit.to ?? 6)) { el.append(h("p", { class: "ch__note" }, "The shafts are dark. Come back when the sky is.")); return el; }
    const b = h("button", { type: "button", class: "cart cart--line" }, "Climb toward the stars");
    b.addEventListener("click", opener);
    el.append(b, msg);
    return el;
  }
  if (exit.kind === "outside") {
    // the box takes anything and gives nothing back; the way on is the mark outside it
    const fid = id("box");
    const form = h("form", { class: "ch__form ch__box", autocomplete: "off" },
      h("label", { for: fid }, "The box"),
      h("div", { class: "ch__row" }, h("input", { id: fid, name: "words", type: "text", spellcheck: "false" }), h("button", { type: "submit", class: "cart cart--line" }, "Put it in the box")),
      h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
    form.addEventListener("submit", (e) => { e.preventDefault(); form.reset(); say(form, "The box keeps what you put in it."); });
    const mark = h("button", { type: "button", class: "ch__mark", "data-door": true, "aria-label": "A mark scratched on the wall, outside the box" }, h("span", { class: "glyphs", "aria-hidden": "true" }, "𓉐"));
    mark.addEventListener("click", opener);
    const wrap = h("div", { class: "ch__outside" }, form, mark);
    return wrap;
  }
  if (exit.kind === "scan") {
    el.classList.add("ch__scan-door");
    el.dataset.scanOnly = "";
    const b = h("button", { type: "button", class: "cart cart--line" }, "Go through");
    b.addEventListener("click", opener);
    el.append(h("h2", {}, title), h("p", { class: "ch__note" }, "Seen only through the scanner."), b, msg);
    return el;
  }
  return null;
}

function wordDoor(exit: Exit, title: string, parts: { label: string; type: "text" | "sign" }[]): HTMLElement {
  const form = h("form", { class: "ch__door ch__form", "data-door": true, autocomplete: "off", "aria-label": title }, h("h2", {}, title));
  const inputs = parts.map((part) => {
    const fid = id("door");
    const input = h("input", { id: fid, type: "text", required: true, spellcheck: "false", autocapitalize: "off" });
    const field = h("div", { class: "ch__field" }, h("label", { for: fid }, part.label), input);
    if (part.type === "sign") {
      input.classList.add("glyphs", "ch__sign-input");
      field.append(palette((s) => { input.value = s; }));
    }
    form.append(field);
    return input;
  });
  const button = h("button", { type: "submit", class: "cart cart--line" }, parts.length > 1 ? "Try them all" : "Open");
  form.append(button, h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const words = parts.length > 1 ? inputs.map((i) => normalize(i.value)).join(" | ") : inputs[0].value;
    const ok = await busy(form, () => go(exit, words, form));
    if (!ok) say(form, parts.length > 1 ? "Something still holds. Every part must be right." : "The door holds.");
  });
  return form;
}

function signDoor(exit: Exit, title: string): HTMLElement {
  const fid = id("signs");
  const form = h("form", { class: "ch__door ch__form", "data-door": true, autocomplete: "off", "aria-label": title }, h("h2", {}, title));
  const input = h("input", { id: fid, type: "text", required: true, class: "glyphs ch__sign-input", spellcheck: "false" });
  const yours = gathered();
  form.append(
    h("div", { class: "ch__field" }, h("label", { for: fid }, `All ${exit.count} signs, in order`), input,
      palette((s) => { input.value = [...input.value, s].slice(0, exit.count).join(""); input.focus(); }),
      h("button", { type: "button", class: "ch__clear" }, "Clear")),
    h("p", { class: "ch__note" }, yours.length ? `Your papyrus holds ${yours.length} of them.` : "Your papyrus holds none of them yet."),
    h("button", { type: "submit", class: "cart cart--line" }, "Open the sanctum"),
    h("p", { class: "ch__msg", role: "status", "aria-live": "polite" }));
  form.querySelector(".ch__clear")!.addEventListener("click", () => { input.value = ""; input.focus(); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = await busy(form, () => go(exit, input.value, form));
    if (!ok) say(form, "The door holds.");
  });
  return form;
}

/** Buttons for every sign, to choose one without a hieroglyph keyboard. */
function palette(pick: (sign: string) => void): HTMLElement {
  const row = h("div", { class: "ch__palette", role: "group", "aria-label": "Signs" });
  SIGNS.forEach((s, i) => {
    const b = h("button", { type: "button", class: "glyphs", "aria-label": `Sign ${i + 1}` }, s);
    b.addEventListener("click", () => pick(s));
    row.append(b);
  });
  return row;
}

// ---------------------------------------------------------------- small helpers
async function busy<T>(form: HTMLElement, work: () => Promise<T>): Promise<T> {
  const buttons = [...form.querySelectorAll("button")];
  buttons.forEach((b) => { b.disabled = true; });
  form.setAttribute("aria-busy", "true");
  say(form, "The stone is turning…");
  try { return await work(); } finally {
    buttons.forEach((b) => { b.disabled = false; });
    form.removeAttribute("aria-busy");
    say(form, "");
  }
}

function say(form: HTMLElement, text: string): void {
  const msg = form.querySelector<HTMLElement>(".ch__msg");
  if (msg) msg.textContent = text;
}

function announce(text: string): void {
  const live = $("[data-live]");
  live.textContent = "";
  setTimeout(() => { live.textContent = text; }, 30);
}

void main();
