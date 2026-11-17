// When the site should keep still: the visitor asked their system for less motion,
// their browser is saving data, or they chose Quiet mode (footer, stored on the device).
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

export function calm(): boolean {
  return reduce.matches || saveData || document.documentElement.dataset.quiet === "on";
}

/** Run `fn` whenever Daylight or Quiet changes (see scripts/modes.ts). */
export function onModes(fn: () => void): void {
  window.addEventListener("zz-modes", fn);
  reduce.addEventListener?.("change", fn);
}
