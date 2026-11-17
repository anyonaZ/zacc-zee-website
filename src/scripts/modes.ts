// Daylight and Quiet modes, switched in the footer and remembered on this device.
// Daylight: the light papyrus theme. Quiet: every animation off.
// An inline script in the page head applies the saved choice before the first paint.
const KEYS = { theme: "zz-theme", quiet: "zz-quiet" } as const;
const root = document.documentElement;

function apply(kind: "theme" | "quiet", on: boolean): void {
  if (kind === "theme") {
    if (on) root.dataset.theme = "daylight"; else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? "#F4EFE4" : "#071312");
  } else if (on) root.dataset.quiet = "on"; else delete root.dataset.quiet;
  try { localStorage.setItem(KEYS[kind], on ? (kind === "theme" ? "daylight" : "on") : ""); } catch { /* storage may be off */ }
  window.dispatchEvent(new Event("zz-modes"));
}

const group = document.querySelector<HTMLElement>("[data-modes]");
if (group) {
  group.hidden = false;
  group.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((btn) => {
    const kind = btn.dataset.mode as "theme" | "quiet";
    const isOn = () => (kind === "theme" ? root.dataset.theme === "daylight" : root.dataset.quiet === "on");
    btn.setAttribute("aria-pressed", String(isOn()));
    btn.addEventListener("click", () => {
      apply(kind, !isOn());
      btn.setAttribute("aria-pressed", String(isOn()));
    });
  });
}
