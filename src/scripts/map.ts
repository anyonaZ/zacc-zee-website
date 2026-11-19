// The Seeker's map: a cross-section of the Great Pyramid, north on the left, drawn to scale
// (about 2.26 px a metre). Every passage shows faintly; a chamber lights up and gets its name once
// the seeker has found it. The Big Void appears only after the scanner has been used.
import { order, type Papyrus } from "./papyrus";

const NS = "http://www.w3.org/2000/svg";
type Shape = { d: string; label: [number, number]; anchor?: "start" | "end" | "middle" };

// passages: always drawn, faint (the pyramid's anatomy is well known)
const PASSAGES = [
  "M90 342 L139 366 L300 446", // descending passage, down to the Subterranean Chamber
  "M139 366 L218 328", // ascending passage
  "M218 328 L320 333", // to the Queen's Chamber
  "M218 328 L310 285", // the Grand Gallery
  "M214 331 L232 372 L262 404 L300 437", // the well shaft
  "M326 330 L404 249", // the Queen's southern shaft
  "M343 272 L202 199", // the King's northern shaft
  "M343 272 L441 204", // the King's southern shaft
  "M95 336 L130 318", // the corridor behind the north face
];

// chambers and places, by the `place` in each chamber's file
const PLACES: Record<string, Shape> = {
  entrance: { d: "M84 336 h14 v12 h-14 z", label: [80, 330], anchor: "end" },
  "north-corridor": { d: "M104 320 l26 -2 v7 l-26 2 z", label: [104, 310], anchor: "end" },
  subterranean: { d: "M292 440 h40 v12 h-40 z", label: [340, 458], anchor: "start" },
  "well-shaft": { d: "M226 360 l8 0 l30 44 l-8 2 z", label: [270, 392], anchor: "start" },
  ascending: { d: "M150 358 l60 -29 l3 6 l-60 29 z", label: [170, 380], anchor: "middle" },
  queens: { d: "M314 324 h16 v14 h-16 z", label: [322, 352], anchor: "middle" },
  gantenbrink: { d: "M400 248 h8 v8 h-8 z", label: [414, 258], anchor: "start" },
  "grand-gallery": { d: "M222 322 l84 -40 l4 12 l-84 40 z", label: [236, 298], anchor: "end" },
  "two-truths": { d: "M302 278 h10 v12 h-10 z", label: [298, 268], anchor: "end" },
  antechamber: { d: "M316 280 h8 v8 h-8 z", label: [320, 300], anchor: "middle" },
  kings: { d: "M330 268 h26 v14 h-26 z", label: [362, 282], anchor: "start" },
  "relieving-1": { d: "M330 258 h26 v7 h-26 z", label: [362, 264], anchor: "start" },
  "relieving-2": { d: "M330 248 h26 v7 h-26 z", label: [362, 254], anchor: "start" },
  "relieving-3": { d: "M330 238 h26 v7 h-26 z", label: [362, 244], anchor: "start" },
  "relieving-4": { d: "M330 228 h26 v7 h-26 z", label: [362, 234], anchor: "start" },
  "relieving-5": { d: "M326 214 l17 -10 l17 10 z", label: [362, 214], anchor: "start" },
  "star-shafts": { d: "M200 196 l5 6 l-4 2 z M440 200 l3 7 l-5 1 z", label: [446, 196], anchor: "start" },
  "big-void": { d: "M238 236 l70 -30 l2 6 l-70 30 z", label: [236, 228], anchor: "end" },
};

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

export function drawMap(svg: SVGSVGElement, p: Papyrus): void {
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 640 470");
  svg.append(
    el("path", { d: "M20 380 H620", class: "map__ground" }),
    el("path", { d: "M60 380 L320 40 L580 380", class: "map__face" }),
    ...PASSAGES.map((d) => el("path", { d, class: "map__passage" })),
  );
  const found = Object.entries(p.found).filter(([, f]) => f.name).sort(([, a], [, b]) => order(a.number) - order(b.number));
  const lit = new Set(found.map(([, f]) => f.place));
  for (const [place, s] of Object.entries(PLACES)) {
    if (place === "big-void" && !p.scanned && !lit.has(place)) continue;
    svg.append(el("path", { d: s.d, class: lit.has(place) ? "map__room is-found" : place === "big-void" ? "map__room is-void" : "map__room" }));
  }
  for (const [slug, f] of found) {
    const s = PLACES[f.place];
    if (!s) continue;
    const a = el("a", { href: `/p/${slug}`, tabindex: "-1" });
    const t = el("text", { x: String(s.label[0]), y: String(s.label[1]), "text-anchor": s.anchor ?? "start", class: "map__label" });
    t.textContent = f.number ?? f.name;
    const title = el("title", {});
    title.textContent = f.name;
    a.append(title, el("path", { d: s.d, class: "map__hit" }), t);
    svg.append(a);
  }
}
