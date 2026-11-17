// The eye cursor: on desktop, a ring with a point of light follows the pointer and opens over links.
// Off on touch screens and for reduced motion; the normal cursor is never hidden.
const ring = document.querySelector<HTMLElement>(".eye-cursor");
const fine = window.matchMedia("(pointer: fine)").matches;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (ring && fine && !reduce) {
  let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
  const tick = () => {
    cx += (x - cx) * 0.22;
    cy += (y - cy) * 0.22;
    ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
  };
  window.addEventListener("pointermove", (e) => {
    x = e.clientX; y = e.clientY;
    ring.classList.add("on");
    ring.classList.toggle("open", Boolean((e.target as Element | null)?.closest("a, button, summary, [role='button']")));
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.addEventListener("pointerleave", () => ring.classList.remove("on"));
}
