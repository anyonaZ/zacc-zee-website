// How deep a seeker has gone into the Inner Pyramid; public visitors stay at 0. From stage 1, the first
// code cracked, the pyramid cursor's capstone glows as a red sun (global.css, "The cursors").
//
// A chamber proves a depth by handing the page a key when it opens (scripts/seeker.ts, `reach`).
// Only the hash of each key is kept, so nobody can reach a stage by editing their browser's storage.
// `npm run seal` makes the keys from the vault's secret, seals each one inside its chambers, and
// writes the hashes to src/labyrinth/<set>.json; they are read here. A stage no chamber gives
// cannot be reached.
import { LABYRINTH } from "../scripts/labyrinth-public";

export type Stage = 1 | 2 | 3 | 4;

// 1: the Entrance (through any threshold). 2: the Subterranean Chamber or the Ascending Passage.
// 3: the Queen's Chamber or the Grand Gallery (the Well Shaft leads here). 4: the King's Chamber.
export const CHECKS: Record<Stage, string | null> = {
  1: LABYRINTH?.checks["1"] ?? null,
  2: LABYRINTH?.checks["2"] ?? null,
  3: LABYRINTH?.checks["3"] ?? null,
  4: LABYRINTH?.checks["4"] ?? null,
};
