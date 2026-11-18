// The seeker's depth, kept on their device. It is painted early by the inline script in Base.astro
// (from "zz-seeker-stage") and confirmed here against the keys, so a made-up number does not last.
import { CHECKS, type Stage } from "../config/seeker";

const KEYS = "zz-seeker";
const STAGE = "zz-seeker-stage";
const STAGES: Stage[] = [1, 2, 3, 4];
const root = document.documentElement;

async function hash(stage: Stage, key: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`zz-seeker/${stage}/${key}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function keys(): Partial<Record<Stage, string>> {
  try { return JSON.parse(localStorage.getItem(KEYS) || "{}"); } catch { return {}; }
}

function show(stage: number): void {
  if (stage > 0) root.dataset.seeker = String(stage); else delete root.dataset.seeker;
  window.dispatchEvent(new Event("zz-seeker"));
}

/** The deepest stage this device holds a true key for (0 for every public visitor). */
export async function depth(): Promise<number> {
  if (!crypto.subtle) return 0;
  const held = keys();
  let deepest = 0;
  for (const s of STAGES) {
    const key = held[s], check = CHECKS[s];
    if (key && check && (await hash(s, key)) === check) deepest = s;
  }
  return deepest;
}

async function settle(): Promise<void> {
  const stage = await depth();
  try { localStorage.setItem(STAGE, String(stage)); } catch { /* storage may be off */ }
  show(stage);
}

/** A chamber calls this when it opens, with the key it hands out. False if the key is wrong. */
export async function reach(stage: Stage, key: string): Promise<boolean> {
  const check = CHECKS[stage];
  if (!check || !crypto.subtle || (await hash(stage, key)) !== check) return false;
  try { localStorage.setItem(KEYS, JSON.stringify({ ...keys(), [stage]: key })); } catch { return false; }
  await settle();
  return true;
}

// On the development server only, ?seeker=0 to 4 shows a stage without keys, to see each cursor.
const preview = import.meta.env.DEV ? new URLSearchParams(location.search).get("seeker") : null;
if (preview && /^[0-4]$/.test(preview)) show(Number(preview));
else void settle();
