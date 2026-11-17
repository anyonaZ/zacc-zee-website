// Hall of Records behaviour.
// Torch: on desktop, the record under the pointer (or keyboard focus) is lit and the rest dim.
// Filters: buttons marked [data-filter] show only the records whose data-filters include it.
// Without JavaScript every record is shown and the filter bar stays hidden.

export function startHall(): void {
  document.querySelectorAll<HTMLElement>("[data-hall]").forEach((row) => {
    const light = (s: HTMLElement | null) => {
      row.classList.toggle("lit", Boolean(s));
      row.querySelectorAll(".stela.torch").forEach((t) => t.classList.remove("torch"));
      s?.classList.add("torch");
    };
    row.querySelectorAll<HTMLElement>(".stela").forEach((s) => {
      if (window.matchMedia("(pointer: fine)").matches) {
        s.addEventListener("pointerenter", () => light(s));
        s.addEventListener("pointerleave", () => light(null));
      }
      s.addEventListener("focusin", () => light(s));
      s.addEventListener("focusout", () => light(null));
    });
  });

  const bar = document.querySelector<HTMLElement>("[data-filter-bar]");
  const row = document.querySelector<HTMLElement>("[data-hall]");
  if (!bar || !row) return;
  bar.hidden = false;
  const count = document.querySelector<HTMLElement>("[data-hall-count]");
  const buttons = bar.querySelectorAll<HTMLButtonElement>("[data-filter]");
  const apply = (f: string) => {
    let shown = 0;
    row.querySelectorAll<HTMLElement>(".stela").forEach((s) => {
      const match = f === "all" || (s.dataset.filters ?? "").split(" ").includes(f);
      s.hidden = !match;
      if (match) shown++;
    });
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
    if (count) count.textContent = `${shown} ${shown === 1 ? "record" : "records"}`;
  };
  buttons.forEach((b) => b.addEventListener("click", () => apply(b.dataset.filter ?? "all")));
}
