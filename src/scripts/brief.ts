// The project brief on /start.
// Without JavaScript the form is one page and posts straight to /api/lead.
// With it: one step at a time, a pyramid of courses for progress, a draft kept on the
// device if the signal drops, a review before sending, prefill from the services,
// estimator and readiness pages, and a WhatsApp or email fallback if sending fails.

const DRAFT_KEY = "zz-brief-draft";
const DRAFT_DAYS = 30;
const SKIP = new Set(["kind", "page", "website", "consent", "cf-turnstile-response"]);
const LABELS: Record<string, string> = {
  type: "Building", description: "About it", sector: "Sector", company: "Company", size: "Size",
  country: "Country", stage: "Stage", timeline: "When", budget: "Budget", project: "Project name",
  name: "Name", email: "Email", phone: "Phone", contact_pref: "Reply by",
};

declare global {
  interface Window { turnstile?: { reset: (el?: string | HTMLElement) => void } }
}

export function startBrief(): void {
  const form = document.querySelector<HTMLFormElement>("[data-brief]");
  if (!form) return;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-step]")];
  const courses = [...document.querySelectorAll<HTMLElement>("[data-course]")];
  const label = form.querySelector<HTMLElement>("[data-step-label]")!;
  const back = form.querySelector<HTMLButtonElement>("[data-back]")!;
  const next = form.querySelector<HTMLButtonElement>("[data-next]")!;
  const send = form.querySelector<HTMLButtonElement>("[data-send]")!;
  const errorBox = form.querySelector<HTMLElement>("[data-error]")!;
  let current = 0;

  form.classList.add("is-stepped");
  form.noValidate = true; // steps are checked here, so a hidden step cannot block sending
  next.hidden = false;

  const show = (i: number, focus = true) => {
    current = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, n) => s.classList.toggle("is-current", n === current));
    courses.forEach((c) => {
      const n = Number(c.dataset.course);
      c.classList.toggle("is-laid", n < current);
      c.classList.toggle("is-current", n === current);
    });
    label.textContent = `Step ${current + 1} of ${steps.length}`;
    back.hidden = current === 0;
    next.hidden = current === steps.length - 1;
    send.hidden = current !== steps.length - 1;
    if (current === steps.length - 1) renderReview();
    if (focus) steps[current].querySelector<HTMLElement>("legend")?.scrollIntoView({ block: "nearest" });
    if (focus) steps[current].querySelector<HTMLElement>("input:not([type=hidden]), textarea, select")?.focus({ preventScroll: true });
  };

  const valid = (step: HTMLFieldSetElement) => {
    for (const el of step.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select")) {
      if (!el.checkValidity()) { el.reportValidity(); return false; }
    }
    return true;
  };

  next.addEventListener("click", () => { if (valid(steps[current])) show(current + 1); });
  back.addEventListener("click", () => show(current - 1));
  // Enter in a text field moves on rather than sending half a brief
  form.addEventListener("keydown", (e) => {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && t.tagName === "INPUT" && current < steps.length - 1) { e.preventDefault(); next.click(); }
  });

  // ---- the draft, kept on this device only
  const fields = () => Object.fromEntries([...new FormData(form).entries()].filter(([k, v]) => !SKIP.has(k) && typeof v === "string" && v.trim()) as Array<[string, string]>);
  const saveDraft = () => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ at: Date.now(), step: current, fields: fields() })); } catch { /* storage may be off */ }
  };
  const fill = (data: Record<string, string>) => {
    for (const [k, v] of Object.entries(data)) {
      const els = form.querySelectorAll<HTMLInputElement>(`[name="${CSS.escape(k)}"]`);
      els.forEach((el) => {
        if (el.type === "radio") el.checked = el.value === v;
        else el.value = v;
      });
    }
  };
  let restoredStep = 0;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    const draft = raw ? (JSON.parse(raw) as { at: number; step: number; fields: Record<string, string> }) : null;
    if (draft && Date.now() - draft.at < DRAFT_DAYS * 86400000 && Object.keys(draft.fields).length > 1) {
      fill(draft.fields);
      restoredStep = draft.step ?? 0;
      form.querySelector<HTMLElement>("[data-restored]")!.hidden = false;
    }
  } catch { /* ignore a broken draft */ }
  form.querySelector("[data-reset]")?.addEventListener("click", () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    form.reset();
    (form.querySelector("[data-estimate-field]") as HTMLInputElement).value = "";
    form.querySelector<HTMLElement>("[data-restored]")!.hidden = true;
    show(0);
  });
  form.addEventListener("input", saveDraft);
  form.addEventListener("change", saveDraft);

  // ---- prefill from links on other pages
  const params = new URLSearchParams(location.search);
  const pick = (attr: string, value: string) => {
    const el = form.querySelector<HTMLInputElement>(`[${attr}="${CSS.escape(value)}"]`);
    if (el) el.checked = true;
  };
  const type = params.get("type");
  if (type) pick("data-type", type);
  const from = params.get("from");
  if (from === "estimate" || from === "readiness") {
    try {
      const raw = sessionStorage.getItem(`zz-${from}`);
      const carried = raw ? (JSON.parse(raw) as { type?: string; stage?: string; project?: string; text?: string; data?: unknown }) : null;
      if (carried) {
        if (carried.type) pick("data-type", carried.type);
        if (carried.stage) pick("data-stage", carried.stage);
        const set = (name: string, v?: string) => { const el = form.elements.namedItem(name) as HTMLInputElement | null; if (el && v && !el.value) el.value = v; };
        set("project", carried.project);
        set("description", carried.text);
        if (from === "estimate" && carried.data) (form.querySelector("[data-estimate-field]") as HTMLInputElement).value = JSON.stringify(carried.data);
        saveDraft();
      }
    } catch { /* ignore */ }
  }

  // ---- the review before sending
  function renderReview(): void {
    const list = form!.querySelector<HTMLElement>("[data-review-list]")!;
    const data = fields();
    list.replaceChildren();
    for (const [k, v] of Object.entries(data)) {
      if (!LABELS[k] || ["name", "email", "phone", "contact_pref"].includes(k)) continue;
      const dt = document.createElement("dt");
      dt.textContent = LABELS[k];
      const dd = document.createElement("dd");
      dd.textContent = v.length > 160 ? `${v.slice(0, 157)}…` : v;
      list.append(dt, dd);
    }
    form!.querySelector<HTMLElement>("[data-review]")!.hidden = list.childElementCount === 0;
  }

  // ---- sending
  const summary = (data: Record<string, string>) =>
    Object.entries(data).filter(([k]) => LABELS[k]).map(([k, v]) => `${LABELS[k]}: ${v}`).join("\n");

  const showError = (message: string) => {
    const data = fields();
    const text = `Hello ZaccZee Tech, here is my project brief.\n\n${summary(data)}`;
    errorBox.querySelector("[data-error-text]")!.textContent = message;
    const wa = form.dataset.wa;
    const mail = form.dataset.email;
    const waLink = errorBox.querySelector<HTMLAnchorElement>("[data-fallback-wa]")!;
    const mailLink = errorBox.querySelector<HTMLAnchorElement>("[data-fallback-mail]")!;
    if (wa) { waLink.href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`; waLink.hidden = false; }
    if (mail) { mailLink.href = `mailto:${mail}?subject=${encodeURIComponent(`Project brief${data.project ? `: ${data.project}` : ""}`)}&body=${encodeURIComponent(text)}`; mailLink.hidden = false; }
    errorBox.hidden = false;
    errorBox.scrollIntoView({ block: "nearest" });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    for (const s of steps) {
      if (!valid(s)) { show(steps.indexOf(s), false); valid(s); return; }
    }
    errorBox.hidden = true;
    send.disabled = true;
    send.textContent = "Sending…";
    form.setAttribute("aria-busy", "true"); // the scarab cursor while it sends
    const body = Object.fromEntries([...new FormData(form).entries()].filter(([, v]) => typeof v === "string"));
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(body),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; error?: string };
      if (!res.ok || !out.ok) throw new Error(out.error || "Your brief did not go through.");
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      const q = new URLSearchParams({ ref: out.ref ?? "" });
      if (body.project) q.set("p", String(body.project));
      location.href = `/start/thanks?${q}`;
    } catch (err) {
      const offline = err instanceof TypeError;
      showError(offline ? "We could not reach our server. Check your connection." : (err as Error).message);
      window.turnstile?.reset();
      send.disabled = false;
      send.textContent = "Send my brief";
      form.removeAttribute("aria-busy");
    }
  });

  show(Math.min(restoredStep, steps.length - 1), false);
}
