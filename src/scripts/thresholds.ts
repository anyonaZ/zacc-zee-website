// The thresholds: eight ways from the public site into the Inner Pyramid, all leading to the
// Entrance. Most are marked in the pages with `data-threshold` (a hairline on About, the full moon,
// the margin outside the box, a crack in the 404 wall); the rest are handled here:
//   the eye    hold the logo in the header for three seconds
//   the rain   click a column of rain while it falls in gold (scripts/hero.ts)
//   the band   type the words of the glyph band, anywhere (not in a form field)
//   the scroll type the word the How we work phases spell, anywhere
//   the source an HTML comment says to type enter() in the browser's console
// The typed words are kept only as salted hashes (src/labyrinth/<set>.json), so reading this file
// does not give them away. Nothing here runs until `npm run seal` has made a labyrinth.
import { LABYRINTH } from "./labyrinth-public";
import { calm } from "./prefs";

export function enter(): void {
  const to = LABYRINTH?.entrance;
  if (!to) return;
  if (calm()) { location.href = to; return; }
  document.documentElement.classList.add("zz-entering");
  setTimeout(() => { location.href = to; }, 700);
}

if (LABYRINTH) {
  const { salt, words } = LABYRINTH;
  window.addEventListener("zz-threshold", enter);
  (window as unknown as { enter: () => string }).enter = () => { enter(); return "The way is open."; };

  // marked thresholds
  document.addEventListener("click", (e) => {
    const t = (e.target as Element | null)?.closest?.("[data-threshold]");
    if (t) { e.preventDefault(); enter(); }
  });

  // the eye: hold the logo
  const logo = document.querySelector<HTMLElement>(".top__home");
  if (logo) {
    let timer = 0, held = false, x = 0, y = 0;
    const cancel = () => { clearTimeout(timer); logo.classList.remove("is-holding"); };
    logo.addEventListener("pointerdown", (e) => {
      held = false; x = e.clientX; y = e.clientY;
      logo.classList.add("is-holding");
      timer = window.setTimeout(() => { held = true; logo.classList.remove("is-holding"); enter(); }, 3000);
    });
    logo.addEventListener("pointermove", (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) cancel(); });
    for (const t of ["pointerup", "pointerleave", "pointercancel"]) logo.addEventListener(t, cancel);
    logo.addEventListener("click", (e) => { if (held) e.preventDefault(); });
    logo.addEventListener("contextmenu", (e) => { if (logo.classList.contains("is-holding")) e.preventDefault(); });
  }

  // the band and the scroll: typed words
  if (words.length && crypto.subtle) {
    const longest = Math.max(...words.map((w) => w.n));
    let typed = "";
    const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, "0")).join("");
    window.addEventListener("keydown", async (e) => {
      const el = e.target as HTMLElement;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!/^[a-z]$/i.test(e.key)) return;
      typed = (typed + e.key.toLowerCase()).slice(-longest);
      for (const w of words) {
        if (typed.length < w.n) continue;
        const h = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}/${typed.slice(-w.n)}`)));
        if (h === w.h) { typed = ""; enter(); return; }
      }
    });
  }
}
