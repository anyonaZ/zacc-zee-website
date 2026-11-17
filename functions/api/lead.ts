// The form back end: POST /api/lead (Cloudflare Pages Function, free plan).
//
// Receives a project brief or an AI readiness check, checks it for spam
// (Turnstile, a hidden honeypot field, a limit on repeated sends), saves it in D1
// so nothing is lost if email fails, and emails ZaccZee through Resend.
// Emails to the visitor (confirmation, readiness report) stay off until a domain
// is verified in Resend and CLIENT_EMAILS is set to "on".
//
// Accepts a normal form post (answers with a redirect, so the form works without
// JavaScript) or JSON (answers with JSON, used by the page scripts).

interface Env {
  DB?: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  CLIENT_EMAILS?: string;
  IP_SALT?: string;
  PUBLIC_CONTACT_PHONE?: string;
  PUBLIC_CONTACT_WHATSAPP?: string;
  PUBLIC_CONTACT_EMAIL?: string;
}

type Fields = Record<string, string>;
type Kind = "brief" | "readiness";

const MAX_PER_HOUR = 5;
const KEEP_DAYS = 365; // the privacy notice's retention period (proposed: 12 months)
const SHORT = 200;
const LONG = 4000;

const BRIEF_FIELDS = [
  "type", "description", "sector", "company", "size", "country", "stage", "timeline",
  "budget", "project", "name", "email", "phone", "contact_pref", "estimate",
] as const;
const READINESS_FIELDS = ["name", "email", "company", "phone", "answers", "score", "level", "top"] as const;

const LABELS: Record<string, string> = {
  type: "Wants to build", description: "In their words", sector: "Sector", company: "Company",
  size: "Company size", country: "Country", stage: "Stage", timeline: "Timeline", budget: "Budget",
  project: "Project name", name: "Name", email: "Email", phone: "Phone or WhatsApp",
  contact_pref: "Prefers", estimate: "From the estimator", score: "Readiness score",
  level: "Readiness level", top: "Top tasks to automate", answers: "Answers",
};

class LeadError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const wantsJson =
    (request.headers.get("content-type") ?? "").includes("application/json") ||
    (request.headers.get("accept") ?? "").includes("application/json");
  try {
    const fields = await readFields(request);
    const kind: Kind = fields.kind === "readiness" ? "readiness" : "brief";

    // Honeypot: people never see this field; bots fill it. Pretend all went well.
    if (fields.website) return done(wantsJson, kind, { ok: true, ref: "ZZ-000000", emailed: false }, fields);

    const lead = clean(kind, fields);
    const ip = request.headers.get("cf-connecting-ip") ?? "0.0.0.0";
    await checkTurnstile(env, fields["cf-turnstile-response"] ?? "", ip);
    const ipHash = await sha256(`${env.IP_SALT ?? "zacczee"}:${ip}`);
    await checkRate(env, ipHash);

    const id = crypto.randomUUID();
    const ref = `ZZ-${id.slice(0, 6).toUpperCase()}`;
    const page = (fields.page ?? "").slice(0, SHORT);
    const saved = await save(env, id, kind, lead, page);

    const emailed = await notifyZacc(env, kind, ref, lead, page);
    if (saved && emailed) waitUntil(markEmailed(env, id));
    const clientEmailed = env.CLIENT_EMAILS === "on" ? await notifyClient(env, kind, ref, lead) : false;

    if (!saved && !emailed) throw new LeadError(503, "We could not record your message just now.");
    return done(wantsJson, kind, { ok: true, ref, emailed: clientEmailed }, lead);
  } catch (err) {
    const status = err instanceof LeadError ? err.status : 500;
    const message = err instanceof LeadError ? err.message : "Something went wrong on our side.";
    if (!(err instanceof LeadError)) console.error("lead failed", err);
    return fail(wantsJson, status, message, env);
  }
};

async function readFields(request: Request): Promise<Fields> {
  const type = request.headers.get("content-type") ?? "";
  if (Number(request.headers.get("content-length") ?? 0) > 64_000) throw new LeadError(413, "That message is too long.");
  const out: Fields = {};
  if (type.includes("application/json")) {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") throw new LeadError(400, "The form could not be read.");
    for (const [k, v] of Object.entries(body)) {
      if (v == null) continue;
      out[k] = typeof v === "string" ? v : JSON.stringify(v);
    }
  } else if (type.includes("form")) {
    const form = await request.formData();
    for (const [k, v] of form.entries()) if (typeof v === "string") out[k] = v;
  } else {
    throw new LeadError(415, "The form could not be read.");
  }
  return out;
}

function clean(kind: Kind, f: Fields): Fields {
  const names = kind === "brief" ? BRIEF_FIELDS : READINESS_FIELDS;
  const lead: Fields = {};
  for (const n of names) {
    const max = ["description", "estimate", "answers", "top"].includes(n) ? LONG : SHORT;
    const v = (f[n] ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);
    if (v) lead[n] = v;
  }
  if (!lead.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) throw new LeadError(400, "Please give a valid email address.");
  if (!["on", "yes", "true", "1"].includes((f.consent ?? "").toLowerCase())) {
    throw new LeadError(400, "Please tick the box that lets us use your details to reply.");
  }
  if (kind === "brief") {
    if (!lead.name) throw new LeadError(400, "Please tell us your name.");
    if (!lead.description || lead.description.length < 10) throw new LeadError(400, "Please describe the project in a sentence or two.");
  }
  return lead;
}

async function checkTurnstile(env: Env, token: string, ip: string): Promise<void> {
  if (!env.TURNSTILE_SECRET_KEY) {
    console.warn("TURNSTILE_SECRET_KEY is not set: the spam check is skipped.");
    return;
  }
  if (!token) throw new LeadError(400, "The spam check did not finish. Please wait a moment and send again.");
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET_KEY);
  body.append("response", token);
  body.append("remoteip", ip);
  let out: { success?: boolean } = {};
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    out = (await res.json().catch(() => ({}))) as { success?: boolean };
  } catch (err) {
    console.error("Turnstile unreachable", err);
    throw new LeadError(503, "Our spam check is not answering just now. Please try again in a few minutes.");
  }
  if (!out.success) throw new LeadError(403, "The spam check failed. Please reload the page and try again.");
}

async function checkRate(env: Env, ipHash: string): Promise<void> {
  if (!env.DB) return;
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM lead_hits WHERE ip_hash = ?1 AND at > datetime('now', '-1 hour')",
  ).bind(ipHash).first<{ n: number }>();
  if ((row?.n ?? 0) >= MAX_PER_HOUR) throw new LeadError(429, "You have sent several messages in the last hour. Please try again later, or message us directly.");
  await env.DB.batch([
    env.DB.prepare("INSERT INTO lead_hits (ip_hash) VALUES (?1)").bind(ipHash),
    env.DB.prepare("DELETE FROM lead_hits WHERE at < datetime('now', '-1 day')"),
  ]);
}

async function save(env: Env, id: string, kind: Kind, lead: Fields, page: string): Promise<boolean> {
  if (!env.DB) {
    console.warn("No DB binding: the lead is only emailed.");
    return false;
  }
  try {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO leads (id, kind, name, email, phone, contact_pref, company, project, summary, payload, page)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
      ).bind(
        id, kind, lead.name ?? null, lead.email, lead.phone ?? null, lead.contact_pref ?? null,
        lead.company ?? null, lead.project ?? null, summaryLine(kind, lead), JSON.stringify(lead), page || null,
      ),
      env.DB.prepare(`DELETE FROM leads WHERE created_at < datetime('now', '-${KEEP_DAYS} days')`),
    ]);
    return true;
  } catch (err) {
    console.error("D1 insert failed", err);
    return false;
  }
}

async function markEmailed(env: Env, id: string): Promise<void> {
  await env.DB?.prepare("UPDATE leads SET emailed = 1 WHERE id = ?1").bind(id).run();
}

function summaryLine(kind: Kind, lead: Fields): string {
  if (kind === "readiness") return `AI readiness ${lead.score ?? "?"}/100 · ${lead.company ?? lead.name ?? lead.email}`;
  return [lead.type, lead.sector, lead.budget, lead.timeline].filter(Boolean).join(" · ").slice(0, SHORT);
}

async function sendEmail(env: Env, to: string, subject: string, text: string, html: string, replyTo?: string): Promise<boolean> {
  if (!env.RESEND_API_KEY || !to) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.LEAD_FROM_EMAIL || "ZaccZee website <onboarding@resend.dev>",
      to: [to], subject, text, html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  // A 429 means the free daily limit is used up: the lead is still in D1.
  if (!res.ok) console.error("Resend refused", res.status, await res.text().catch(() => ""));
  return res.ok;
}

function rows(lead: Fields): Array<[string, string]> {
  return Object.entries(lead).map(([k, v]) => [LABELS[k] ?? k, readable(k, v)]);
}

function readable(key: string, value: string): string {
  if (key === "top") {
    try {
      const top = JSON.parse(value) as Array<{ title?: string }>;
      return top.map((t, i) => `${i + 1}. ${t.title ?? ""}`).join("\n");
    } catch { return value; }
  }
  if (key === "answers" || key === "estimate") {
    try {
      const obj = JSON.parse(value) as Record<string, unknown>;
      return Object.entries(obj).map(([k, v]) => `${k}: ${String(v)}`).join("\n");
    } catch { return value; }
  }
  return value;
}

async function notifyZacc(env: Env, kind: Kind, ref: string, lead: Fields, page: string): Promise<boolean> {
  const who = lead.name ?? lead.email;
  const subject = kind === "brief"
    ? `New project brief: ${lead.project ?? lead.type ?? "a project"} (${who}) · ${ref}`
    : `AI readiness check: ${lead.score ?? "?"}/100 (${lead.company ?? who}) · ${ref}`;
  const list = rows(lead);
  if (page) list.push(["Sent from", page]);
  const text = `${subject}\n\n${list.map(([k, v]) => `${k}:\n${v}`).join("\n\n")}\n\nReply to this email to answer ${who}.`;
  const html = emailShell(
    kind === "brief" ? "A new project brief" : "A new AI readiness check",
    `<table style="border-collapse:collapse;width:100%;font-size:15px">${list
      .map(([k, v]) => `<tr><th style="text-align:left;vertical-align:top;padding:8px 12px 8px 0;color:#5F6B69;font-weight:600;white-space:nowrap">${esc(k)}</th><td style="padding:8px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join("")}</table><p style="margin-top:22px">Reply to this email to answer ${esc(who)}. Reference ${ref}.</p>`,
  );
  return sendEmail(env, env.LEAD_TO_EMAIL ?? "", subject, text, html, lead.email);
}

async function notifyClient(env: Env, kind: Kind, ref: string, lead: Fields): Promise<boolean> {
  const first = (lead.name ?? "").split(/\s+/)[0] || "there";
  const reach = [env.PUBLIC_CONTACT_EMAIL, env.PUBLIC_CONTACT_WHATSAPP || env.PUBLIC_CONTACT_PHONE].filter(Boolean).join(" or ");
  if (kind === "brief") {
    const subject = `We received your brief${lead.project ? `: ${lead.project}` : ""} · ${ref}`;
    const body = `Hello ${first},\n\nThank you for telling us about your project. We read every brief ourselves and will reply within one working day${lead.contact_pref ? ` by ${lead.contact_pref.toLowerCase()}` : ""}.\n\nYour reference is ${ref}.${reach ? `\n\nIf anything is urgent, reach us at ${reach}.` : ""}\n\nZaccZee Tech`;
    return sendEmail(env, lead.email, subject, body, emailShell("Your brief is with us", paras(body)));
  }
  let top: Array<{ title?: string; why?: string }> = [];
  try { top = JSON.parse(lead.top ?? "[]"); } catch { /* keep empty */ }
  const subject = `Your AI readiness result: ${lead.score ?? "?"}/100 · ${ref}`;
  const lines = top.map((t, i) => `${i + 1}. ${t.title ?? ""}${t.why ? `: ${t.why}` : ""}`).join("\n");
  const body = `Hello ${first},\n\nHere is your AI readiness result.\n\nScore: ${lead.score ?? "?"} out of 100${lead.level ? ` (${lead.level})` : ""}.\n\nThe three tasks most worth automating first:\n${lines}\n\nWe will be in touch about a short readiness session to check these against how your company really works.\n\nYour reference is ${ref}.\n\nZaccZee Tech`;
  return sendEmail(env, lead.email, subject, body, emailShell("Your AI readiness result", paras(body)));
}

function paras(text: string): string {
  return text.split("\n\n").map((p) => `<p style="margin:0 0 14px;white-space:pre-wrap">${esc(p)}</p>`).join("");
}

function emailShell(title: string, inner: string): string {
  return `<!doctype html><html><body style="margin:0;background:#F4EFE4;font-family:Inter,Arial,sans-serif;color:#14201F">
<div style="max-width:620px;margin:0 auto;padding:28px 22px">
<div style="background:#0C1F1E;color:#9ED8C6;padding:18px 22px;border-radius:14px 14px 0 0;font:700 13px Arial,sans-serif;letter-spacing:.3em">ZACCZEE · TECH</div>
<div style="background:#ffffff;padding:26px 22px;border-radius:0 0 14px 14px;line-height:1.55">
<h1 style="margin:0 0 18px;font:700 22px Arial,sans-serif;color:#16403C">${esc(title)}</h1>${inner}</div></div></body></html>`;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function done(wantsJson: boolean, kind: Kind, body: { ok: true; ref: string; emailed: boolean }, lead: Fields): Response {
  if (wantsJson) return Response.json(body);
  const to = kind === "readiness"
    ? `/ai/readiness?sent=${body.ref}`
    : `/start/thanks?ref=${encodeURIComponent(body.ref)}${lead.project ? `&p=${encodeURIComponent(lead.project)}` : ""}`;
  return new Response(null, { status: 303, headers: { location: to } });
}

function fail(wantsJson: boolean, status: number, message: string, env: Env): Response {
  if (wantsJson) return Response.json({ ok: false, error: message }, { status });
  const wa = (env.PUBLIC_CONTACT_WHATSAPP || env.PUBLIC_CONTACT_PHONE || "").replace(/\D/g, "");
  const mail = env.PUBLIC_CONTACT_EMAIL ?? "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not sent · ZaccZee Tech</title><meta name="robots" content="noindex"></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#071312;color:#F4EFE4;font:17px/1.6 Inter,Arial,sans-serif">
<main style="max-width:560px;padding:32px 22px"><p style="letter-spacing:.28em;font-size:11px;color:#9ED8C6">NOT SENT</p>
<h1 style="color:#9ED8C6;font:700 34px Arial,sans-serif;margin:8px 0 14px">Your message did not go through</h1>
<p>${esc(message)}</p><p>Go back to keep your answers and try again${wa || mail ? ", or reach us directly" : ""}.</p>
<p><a href="javascript:history.back()" style="color:#B8F0DE">← Back to the form</a></p>
${wa ? `<p><a href="https://wa.me/${wa}" style="color:#B8F0DE">Message on WhatsApp</a></p>` : ""}${mail ? `<p><a href="mailto:${esc(mail)}" style="color:#B8F0DE">Email ${esc(mail)}</a></p>` : ""}
</main></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}
