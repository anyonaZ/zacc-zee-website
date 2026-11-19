// The little the public site knows about the Inner Pyramid, written by `npm run seal`
// (src/labyrinth/real.json, or example.json for the placeholders): the Entrance's address, the
// checks for the seeker's stages, and the typed words as salted hashes. Safe in the browser.
export interface Labyrinth {
  entrance: string; // the Entrance's address, /p/<slug>
  checks: Record<"1" | "2" | "3" | "4", string | null>;
  salt: string;
  words: { n: number; h: string }[]; // a word typed anywhere: its letter count and salted SHA-256
}

// The example set is only bundled where examples may show, so the live site never carries it
const real = import.meta.glob<Labyrinth>("../labyrinth/real.json", { eager: true, import: "default" })["../labyrinth/real.json"];
const example = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_EXAMPLES === "1"
  ? import.meta.glob<Labyrinth>("../labyrinth/example.json", { eager: true, import: "default" })["../labyrinth/example.json"]
  : undefined;

/** Which chambers this build shows: the real ones once sealed, else the examples where allowed. */
export const SET: "real" | "example" | null = real ? "real" : example ? "example" : null;

export const LABYRINTH: Labyrinth | null = real ?? example ?? null;
