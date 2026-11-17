// Rosetta reveal: headings marked [data-rosetta] appear first as hieroglyphs and
// translate into English letter by letter, once per visit.
// The English text stays in the page for screen readers and search engines;
// the effect is skipped for reduced motion and data saving.

const SIGNS = [..."𓊃𓄿𓂧𓍯𓎡𓎼𓈖𓇌𓂋𓐍𓏛𓏏𓅱𓆓𓋴"];
const KEY = "zz-rosetta-seen";

function skip(): boolean {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === "1"; } catch { /* storage may be blocked */ }
  return reduce || Boolean(conn?.saveData) || seen;
}

function translate(el: HTMLElement): void {
  const original = el.innerHTML;
  el.setAttribute("aria-label", el.textContent?.trim() ?? "");
  // split every text node into one span per character, keeping inner markup such as <em>
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  const letters: HTMLSpanElement[] = [];
  for (const t of texts) {
    const frag = document.createDocumentFragment();
    for (const ch of t.data) {
      const s = document.createElement("span");
      s.textContent = ch;
      s.setAttribute("aria-hidden", "true");
      frag.append(s);
      if (ch.trim()) letters.push(s);
    }
    t.replaceWith(frag);
  }
  // hide each letter and show a sign over it (an overlay, so nothing on the page moves)
  letters.forEach((s, i) => {
    s.classList.add("rz");
    s.dataset.g = SIGNS[(i * 7) % SIGNS.length];
  });
  const start = performance.now();
  const total = 1300;
  const frame = (now: number) => {
    const done = Math.floor(((now - start) / total) * letters.length);
    letters.forEach((s, i) => {
      if (i < done) {
        if (s.dataset.g !== undefined) { s.classList.remove("rz"); delete s.dataset.g; }
      } else if (Math.random() < 0.12) {
        s.dataset.g = SIGNS[Math.floor(Math.random() * SIGNS.length)];
      }
    });
    if (done < letters.length) requestAnimationFrame(frame);
    else { el.innerHTML = original; el.removeAttribute("aria-label"); }
  };
  requestAnimationFrame(frame);
}

const targets = document.querySelectorAll<HTMLElement>("[data-rosetta]");
if (targets.length && !skip()) {
  try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
  const run = () => targets.forEach(translate);
  (document.fonts?.load(`20px "ZZ Glyphs"`) ?? Promise.resolve()).then(run, run);
}
