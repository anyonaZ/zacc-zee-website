// The project estimator on /estimate: five answers give a rough timeline in phases,
// and a price only once Zacc has set price bands in src/config/pricing.ts.
import { kinds, factors, fixedWeeks, phaseLength, type EstimateKind } from "../config/pricing";
import { toSigns } from "./signs";

type Opt = { value: string; label: string; x?: number; add?: readonly [number, number] | readonly number[] };

const find = (list: readonly Opt[], v: string): Opt => list.find((o) => o.value === v) ?? list[0];
const kes = (n: number) => `KES ${(Math.round(n / 10000) * 10000).toLocaleString("en-KE")}`;

export function startEstimator(): void {
  const form = document.querySelector<HTMLFormElement>("[data-estimator]");
  if (!form) return;
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const result = $("[data-result]");
  const empty = $("[data-empty]");
  const use = $<HTMLButtonElement>("[data-use]");
  const nameEl = $("[data-cartouche-name]");
  const signsEl = $("[data-cartouche-signs]");
  let carried: Record<string, unknown> | null = null;

  const update = () => {
    const data = new FormData(form);
    const project = String(data.get("project") ?? "").trim();
    nameEl.textContent = project || "Your project";
    signsEl.textContent = project ? toSigns(project) : "𓏛";

    const kind = data.get("kind") as EstimateKind | null;
    if (!kind || !kinds[kind]) { result.hidden = true; empty.hidden = false; use.disabled = true; return; }
    const rule = kinds[kind];
    const users = find(factors.users, String(data.get("users")));
    const pay = find(factors.payments, String(data.get("payments")));
    const conn = find(factors.connections, String(data.get("connections")));
    const stage = find(factors.stage, String(data.get("stage")));

    const x = (users.x ?? 1) * (stage.x ?? 1);
    const add = [(pay.add?.[0] ?? 0) + (conn.add?.[0] ?? 0), (pay.add?.[1] ?? 0) + (conn.add?.[1] ?? 0)];
    const build = [Math.max(1, Math.round(rule.weeks[0] * x + add[0])), Math.max(1, Math.round(rule.weeks[1] * x + add[1]))];
    if (build[1] < build[0]) build[1] = build[0];
    const total = [build[0] + fixedWeeks.plan + fixedWeeks.launch, build[1] + fixedWeeks.plan + fixedWeeks.launch];
    const nPhases = Math.max(1, Math.ceil(build[1] / phaseLength));

    $("[data-weeks]").textContent = total[0] === total[1] ? `${total[0]}` : `${total[0]}–${total[1]}`;
    const phases = $("[data-phases]");
    phases.replaceChildren();
    const row = (title: string, time: string, note: string) => {
      const li = document.createElement("li");
      const b = document.createElement("b"); b.textContent = title;
      const em = document.createElement("em"); em.textContent = time;
      const small = document.createElement("small"); small.textContent = note;
      li.append(b, em, small);
      phases.append(li);
    };
    const wk = (n: number) => `${n} week${n === 1 ? "" : "s"}`;
    row("Plan", wk(fixedWeeks.plan), "A written plan in phases, with a price for each phase.");
    row("Build", build[0] === build[1] ? wk(build[0]) : `${build[0]}–${build[1]} weeks`,
      nPhases === 1 ? "One phase, ending with a preview link." : `${nPhases} phases, each ending with a preview link you can try.`);
    row("Launch and hand over", wk(fixedWeeks.launch), "Go live, train your team, hand over the code and the handbook.");

    let priceText = "Price: agreed for each phase after a short call, once we understand the details.";
    if (rule.price) {
      const lo = rule.price[0] * x * (1 + add[0] / rule.weeks[0]);
      const hi = rule.price[1] * x * (1 + add[1] / rule.weeks[1]);
      priceText = `Price guide: ${kes(lo)} to ${kes(hi)}, paid phase by phase. Confirmed after a short call.`;
    }
    $("[data-price]").textContent = priceText;
    result.hidden = false;
    empty.hidden = true;
    use.disabled = false;

    const summary = [rule.label, users.label, pay.label, conn.label].join("; ");
    carried = {
      type: rule.briefType,
      stage: stage.value,
      project: project || undefined,
      text: `From the estimator: ${summary}. Rough timeline ${total[0] === total[1] ? total[0] : `${total[0]} to ${total[1]}`} weeks.\n\n`,
      data: { kind: rule.label, users: users.label, payments: pay.label, connections: conn.label, stage: stage.label, weeks: `${total[0]}-${total[1]}` },
    };
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  use.addEventListener("click", () => {
    if (!carried) return;
    try { sessionStorage.setItem("zz-estimate", JSON.stringify(carried)); } catch { /* ignore */ }
    location.href = "/start?from=estimate";
  });
  update();
}
