// The AI readiness check: scored in the browser; sent only if the visitor asks.
import { questions, opportunities, levels, privateNote } from "../config/readiness";
import { calm } from "./prefs";

declare global {
  interface Window { turnstile?: { reset: (el?: string | HTMLElement) => void } }
}

interface Outcome {
  score: number;
  level: (typeof levels)[number];
  top: typeof opportunities;
  answers: Record<string, string>;
  privateData: boolean;
}

function score(form: HTMLFormElement): Outcome {
  const data = new FormData(form);
  let r = 0, rMax = 0;
  const weights: Record<string, number> = Object.fromEntries(opportunities.map((o) => [o.id, 0]));
  const answers: Record<string, string> = {};
  for (const q of questions) {
    const i = Number(data.get(q.id));
    const opt = q.options[i];
    if (!opt) continue;
    answers[q.text] = opt.label;
    if (q.options.some((o) => o.r !== undefined)) { rMax += 3; r += opt.r ?? 0; }
    for (const [k, w] of Object.entries(opt.o ?? {})) weights[k] += w;
  }
  const s = rMax ? Math.round((r / rMax) * 100) : 0;
  const top = [...opportunities].sort((a, b) => weights[b.id] - weights[a.id]).slice(0, 3);
  return {
    score: s,
    level: levels.find((l) => s >= l.min) ?? levels[levels.length - 1],
    top,
    answers,
    privateData: Number(data.get("data")) === 1,
  };
}

export function startReadiness(): void {
  const quiz = document.querySelector<HTMLFormElement>("[data-quiz]");
  const result = document.querySelector<HTMLElement>("[data-result]");
  if (!quiz || !result) return;
  const $ = <T extends HTMLElement>(s: string) => result.querySelector<T>(s)!;
  const count = document.querySelector<HTMLElement>("[data-count]")!;
  let outcome: Outcome | null = null;

  const answered = () => questions.filter((q) => quiz.querySelector(`input[name="${q.id}"]:checked`)).length;
  quiz.addEventListener("change", () => { count.textContent = `${answered()} of ${questions.length} answered`; });

  quiz.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!quiz.reportValidity()) return;
    outcome = score(quiz);
    render(outcome);
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
  });

  function render(o: Outcome): void {
    $("[data-score]").textContent = String(o.score);
    $("[data-level]").textContent = o.level.name;
    $("[data-level-text]").textContent = o.level.text;
    const fill = result!.querySelector<SVGRectElement>("[data-fill]")!;
    const y = 142 - (134 * o.score) / 100;
    if (calm()) fill.setAttribute("y", String(y));
    else {
      fill.setAttribute("y", "150");
      requestAnimationFrame(() => requestAnimationFrame(() => fill.setAttribute("y", String(y))));
    }
    const list = $("[data-top]");
    list.replaceChildren(...o.top.map((t) => {
      const li = document.createElement("li");
      const b = document.createElement("b"); b.textContent = t.title;
      const why = document.createElement("p"); why.textContent = t.why;
      const pilot = document.createElement("p"); pilot.className = "pilot"; pilot.textContent = `A pilot: ${t.pilot}`;
      li.append(b, why, pilot);
      return li;
    }));
    const note = $("[data-note]");
    note.hidden = !o.privateData;
    note.textContent = o.privateData ? privateNote : "";
    try {
      sessionStorage.setItem("zz-readiness", JSON.stringify({
        type: "ai",
        text: `From the AI readiness check: score ${o.score}/100 (${o.level.name}). Tasks to look at first: ${o.top.map((t) => t.title.toLowerCase()).join("; ")}.\n\n`,
      }));
    } catch { /* ignore */ }
  }

  $("[data-print]").addEventListener("click", () => window.print());
  $("[data-again]").addEventListener("click", () => {
    result.hidden = true;
    quiz.querySelector<HTMLInputElement>("input")?.focus();
  });

  // ---- send the result (optional)
  const send = $<HTMLFormElement>("[data-send-form]");
  const msg = $("[data-send-msg]");
  const button = send.querySelector<HTMLButtonElement>("button[type=submit]")!;
  send.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!outcome || !send.reportValidity()) return;
    button.disabled = true;
    button.textContent = "Sending…";
    send.setAttribute("aria-busy", "true"); // the scarab cursor while it sends
    msg.hidden = true;
    msg.classList.remove("is-error");
    const body: Record<string, string> = Object.fromEntries([...new FormData(send).entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
    body.score = String(outcome.score);
    body.level = outcome.level.name;
    body.top = JSON.stringify(outcome.top.map((t) => ({ title: t.title, why: t.why })));
    body.answers = JSON.stringify(outcome.answers);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(body),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; emailed?: boolean; error?: string };
      if (!res.ok || !out.ok) throw new Error(out.error || "Your result did not go through.");
      msg.textContent = out.emailed
        ? `Sent. A copy is on its way to your inbox, and we will be in touch within one working day. Reference ${out.ref}.`
        : `Sent. We will be in touch within one working day to arrange a session. Reference ${out.ref}. To keep a copy now, use “Save as PDF or print”.`;
      msg.hidden = false;
      send.querySelectorAll<HTMLInputElement>("input, button").forEach((el) => { el.disabled = true; });
      button.textContent = "Sent";
      send.removeAttribute("aria-busy");
    } catch (err) {
      msg.classList.add("is-error");
      msg.textContent = err instanceof TypeError
        ? "We could not reach our server. Check your connection and try again, or use “Discuss it with us”."
        : `${(err as Error).message} You can also use “Discuss it with us”.`;
      msg.hidden = false;
      window.turnstile?.reset();
      button.disabled = false;
      button.textContent = "Send my result";
      send.removeAttribute("aria-busy");
    }
  });
}
