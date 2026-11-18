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
