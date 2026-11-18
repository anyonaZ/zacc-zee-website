// The brand's fifteen hieroglyph signs, used to spell names for cartouches, sigils and the
// titles of sealed scrolls. A loose sound match for decoration only (the signs are hidden from
// screen readers): letters with no sign in the set are left out, and the scroll closes a name.
export const BY_LETTER: Record<string, string> = {
  z: "𓊃", a: "𓄿", d: "𓂧", o: "𓍯", c: "𓎡", k: "𓎡", q: "𓎡", g: "𓎼", n: "𓈖", y: "𓇌",
  i: "𓇌", e: "𓇌", r: "𓂋", l: "𓂋", h: "𓐍", x: "𓐍", t: "𓏏", w: "𓅱", u: "𓅱", j: "𓆓", s: "𓋴",
};
export const SCROLL = "𓏛";

const spell = (word: string) => [...word.toLowerCase()].map((ch) => BY_LETTER[ch] ?? "").join("");

export function toSigns(name: string): string {
  const signs = spell(name);
  return signs ? `${[...signs].slice(0, 12).join("")}${SCROLL}` : SCROLL;
}

/** Each word spelled in signs, words kept apart, closed by the scroll (titles of sealed scrolls). */
export function toSignWords(title: string, maxWords = 4): string {
  const words = title.split(/\s+/).map(spell).filter(Boolean).slice(0, maxWords);
  return words.length ? `${words.map((w) => [...w].slice(0, 5).join("")).join(" ")} ${SCROLL}` : SCROLL;
}

const SMALL = new Set(["a", "an", "and", "the", "to", "of", "in", "on", "for", "with", "your", "you", "is", "it", "how", "why", "what", "my", "our", "we", "i", "at", "by", "or"]);

/** An article's sigil: three signs, one for each of the first three main words of its title. */
export function sigil(title: string): string {
  const words = title.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter((w) => w && !SMALL.has(w));
  const out: string[] = [];
  for (const w of words) {
    const signs = [...spell(w)];
    const pick = signs.find((x) => !out.includes(x)) ?? signs[0]; // three different signs where the words allow
    if (pick) out.push(pick);
    if (out.length === 3) break;
  }
  const rest = [...spell(title)];
  while (out.length < 3 && rest.length) out.push(rest.shift()!);
  while (out.length < 3) out.push(SCROLL);
  return out.join("");
}
