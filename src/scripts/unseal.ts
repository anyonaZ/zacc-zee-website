// Opening a sealed scroll in the browser: the answer is turned into the key (PBKDF2-SHA256) and
// the scroll decrypted (AES-256-GCM). Nothing is sent anywhere; a wrong answer opens nothing.
// The same steps seal it on the laptop (scripts/seal.mjs); normalize() must match there.

export interface Seal { v: 1; kdf: "PBKDF2-SHA256"; iterations: number; salt: string; iv: string; data: string }

/** The answer as typed, made forgiving: case, accents' width forms, spaces and punctuation ignored. */
export function normalize(answer: string): string {
  return answer.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/** The scroll's HTML, or null if the answer is wrong. */
export async function unseal(seal: Seal, answer: string): Promise<string | null> {
  if (!crypto.subtle) return null;
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalize(answer)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(seal.salt), iterations: seal.iterations },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"],
  );
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(seal.iv) }, key, bytes(seal.data));
    return new TextDecoder().decode(plain);
  } catch {
    return null; // the seal holds
  }
}

// The Inner Pyramid (scripts/seal-chambers.mjs seals these)

/** Sealed with a key the seeker already holds: a chamber, opened with the key from the papyrus. */
export interface Locked { iv: string; data: string }
/** Sealed under words or a token: a door, or a layer behind a chamber's words. */
export interface Wrapped extends Locked { iterations: number; salt: string }

async function decrypt(raw: BufferSource, locked: Locked): Promise<string | null> {
  try {
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(locked.iv) }, key, bytes(locked.data));
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}

/** A chamber's contents, or null if the key does not fit (the chamber was sealed again since). */
export async function openWith(keyB64: string, locked: Locked): Promise<string | null> {
  if (!crypto.subtle) return null;
  try { return await decrypt(bytes(keyB64), locked); } catch { return null; }
}

/** What a door or a layer holds, or null if the words are wrong. */
export async function unwrap(wrapped: Wrapped, words: string): Promise<string | null> {
  if (!crypto.subtle) return null;
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalize(words)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(wrapped.salt), iterations: wrapped.iterations }, base, 256);
  return decrypt(bits, wrapped);
}
