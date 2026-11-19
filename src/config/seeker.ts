// How deep a seeker has gone into the Inner Pyramid; public visitors stay at 0. From stage 1, the first
// code cracked, the pyramid cursor's capstone glows as a red sun (global.css, "The cursors").
//
// A chamber proves a depth by handing the page a key when it opens (scripts/seeker.ts, `reach`).
// Only the hash of each key is kept here, so nobody can reach a stage by editing their browser's
// storage. Make the key long and random (the chamber's sealing key, not the answer a seeker types),
// then put its hash below: node scripts/seeker-check.mjs <stage> <key>
// A stage left at null cannot be reached yet.

export type Stage = 1 | 2 | 3 | 4;

export const CHECKS: Record<Stage, string | null> = {
  1: null, // The Entrance (through any of the eight thresholds)
  2: null, // The Subterranean Chamber or the Ascending Passage
  3: null, // The Queen's Chamber or the Grand Gallery (the Well Shaft leads here)
  4: null, // The King's Chamber: all eight signs, in order
};
