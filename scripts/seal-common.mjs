// Shared by scripts/seal.mjs and scripts/seal-chambers.mjs.

/** The answer as typed, made forgiving: same rules as normalize() in src/scripts/unseal.ts */
export function normalize(answer) {
  return String(answer).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
