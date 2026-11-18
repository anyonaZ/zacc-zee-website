// The glint: when the pointer rests on the Wedjat or Thoth cursor, the gold eye twinkles once.
// The cursors themselves are plain CSS (global.css, "The cursors"); this only adds the twinkle.
// Off on touch screens, for reduced motion and in Quiet mode, and at most once every 12 seconds.
import { calm } from "./prefs";

const glint = document.querySelector<HTMLElement>(".glint");
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// The sparkle sits just outside the arrow's edge, beside the eye's outer corner (the cursor itself
// is drawn above the page, so it would hide anything placed on the eye). Offsets from the hotspot.
const AT_X = 17;
const AT_Y = 9.5;
const REST_MS = 1500;
const GAP_MS = 12000;
const EYED = /\/cursors\/(wedjat|thoth)\.(svg|png)/;

if (glint && fine) {
  let x = 0, y = 0, timer = 0, last = -GAP_MS;
  let target: Element | null = null;

  const hide = () => { glint.classList.remove("on"); clearTimeout(timer); };
  const twinkle = () => {
    if (calm() || !target || performance.now() - last < GAP_MS) return;
    if (!EYED.test(getComputedStyle(target).cursor)) return;
    last = performance.now();
    glint.style.left = `${x + AT_X}px`;
    glint.style.top = `${y + AT_Y}px`;
    glint.classList.remove("on");
    void glint.offsetWidth; // restart the animation
    glint.classList.add("on");
  };

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    hide();
    x = e.clientX; y = e.clientY; target = e.target as Element | null;
    timer = window.setTimeout(twinkle, REST_MS);
  }, { passive: true });
  window.addEventListener("pointerdown", hide, { passive: true });
  window.addEventListener("wheel", hide, { passive: true });
  document.addEventListener("pointerleave", hide);
  glint.addEventListener("animationend", () => glint.classList.remove("on"));
}
