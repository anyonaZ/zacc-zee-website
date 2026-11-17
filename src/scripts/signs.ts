// Spell a name in the brand's fifteen hieroglyph signs, for cartouches.
// A loose sound match for decoration only (the signs are hidden from screen readers):
// letters with no sign in the set are left out, and the scroll closes the name.
const BY_LETTER: Record<string, string> = {
  z: "𓊃", a: "𓄿", d: "𓂧", o: "𓍯", c: "𓎡", k: "𓎡", q: "𓎡", g: "𓎼", n: "𓈖", y: "𓇌",
  i: "𓇌", e: "𓇌", r: "𓂋", l: "𓂋", h: "𓐍", x: "𓐍", t: "𓏏", w: "𓅱", u: "𓅱", j: "𓆓", s: "𓋴",
};

export function toSigns(name: string): string {
  const signs = [...name.toLowerCase()].map((ch) => BY_LETTER[ch] ?? "").join("");
  return signs ? `${[...signs].slice(0, 12).join("")}𓏛` : "𓏛";
}
