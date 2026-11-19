// The seeker's papyrus: what they have found in the Inner Pyramid, kept on their device only
// (localStorage "zz-papyrus"). It holds each chamber's key, so a found chamber opens again on return.
// A restore code carries it to another browser; nothing is ever sent anywhere.

export interface Found {
  key: string; // the chamber's key (base64)
  name: string;
  number: string | null;
  place: string;
  sign: string | null;
  at: string; // the day it was first opened, YYYY-MM-DD by the seeker's own clock (shown in the Ethiopian calendar)
}

export interface Papyrus {
  v: 1;
  found: Record<string, Found>; // by address (slug)
  gives: string[]; // what the chambers handed over: torch, scanner, rod
  mirror: Record<string, string>; // the Mirror's questions and the seeker's answers
  hints: Record<string, number>; // hints shown, by chamber
  layers: Record<string, string[]>; // the answers that opened each layer, by chamber
  scanned?: boolean; // the scanner has been used: the Big Void shows on the map
  raised?: boolean; // the torch is raised: every word is lit
}

const KEY = "zz-papyrus";

/** Today by the seeker's own clock, YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const empty = (): Papyrus => ({ v: 1, found: {}, gives: [], mirror: {}, hints: {}, layers: {} });

export function read(): Papyrus {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    return p && p.v === 1 ? { ...empty(), ...p } : empty();
  } catch {
    return empty();
  }
}

export function write(p: Papyrus): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage may be off: the papyrus lasts this visit only */ }
}

export function update(fn: (p: Papyrus) => void): Papyrus {
  const p = read();
  fn(p);
  write(p);
  return p;
}

/** The signs gathered so far, in the order of the chambers' numbers. */
export function signs(p: Papyrus = read()): string[] {
  return Object.values(p.found).filter((f) => f.sign).sort((a, b) => order(a.number) - order(b.number)).map((f) => f.sign!);
}

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
/** "XI.3" → 11.3, so chambers sort the way they are numbered. */
export function order(n: string | null): number {
  if (!n) return 999;
  const [whole, part] = n.split(".");
  let v = 0;
  for (let i = 0; i < whole.length; i++) {
    const a = ROMAN[whole[i]] ?? 0, b = ROMAN[whole[i + 1]] ?? 0;
    v += a < b ? -a : a;
  }
  return v + (part ? Number(part) / 10 : 0);
}

// The restore code: the papyrus as base64url text, with a short prefix so a stray paste is caught
const PREFIX = "ZZP1.";
const toB64url = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));

export function restoreCode(p: Papyrus = read()): string {
  return PREFIX + toB64url(JSON.stringify(p));
}

/** Merges a restore code into this device's papyrus. False if the code is not one. */
export function restore(code: string): boolean {
  const text = code.replace(/\s+/g, "");
  if (!text.startsWith(PREFIX)) return false;
  try {
    const p = JSON.parse(fromB64url(text.slice(PREFIX.length))) as Papyrus;
    if (p.v !== 1 || typeof p.found !== "object") return false;
    update((mine) => {
      Object.assign(mine.found, p.found);
      mine.gives = [...new Set([...mine.gives, ...(p.gives ?? [])])];
      mine.mirror = { ...(p.mirror ?? {}), ...mine.mirror };
      mine.layers = { ...(p.layers ?? {}), ...mine.layers };
      for (const [k, n] of Object.entries(p.hints ?? {})) mine.hints[k] = Math.max(n, mine.hints[k] ?? 0);
      mine.scanned ||= p.scanned;
    });
    return true;
  } catch {
    return false;
  }
}

/** Forget everything on this device (the papyrus page asks first). */
export function burn(): void {
  try { localStorage.removeItem(KEY); localStorage.removeItem("zz-seeker"); localStorage.removeItem("zz-seeker-stage"); } catch { /* nothing kept */ }
}
