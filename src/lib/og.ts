// Share images (1200 × 630), drawn at build time so links look right on WhatsApp, LinkedIn and X.
// satori lays the card out and turns the text into shapes; resvg turns that into a PNG.
// Runs only during the build, so none of it reaches visitors.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node =>
  ({ type, props: { style, children, ...extra } });

const root = process.cwd();
const font = (p: string) => readFile(join(root, p));
let fonts: Promise<Array<{ name: string; data: Buffer; weight: 400 | 500 | 600 | 700; style: "normal" }>> | null = null;
const loadFonts = () => (fonts ??= Promise.all([
  font("node_modules/@fontsource/inter/files/inter-latin-400-normal.woff").then((data) => ({ name: "Inter", data, weight: 400 as const, style: "normal" as const })),
  font("node_modules/@fontsource/inter/files/inter-latin-600-normal.woff").then((data) => ({ name: "Inter", data, weight: 600 as const, style: "normal" as const })),
  font("node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff").then((data) => ({ name: "Space Grotesk", data, weight: 500 as const, style: "normal" as const })),
  font("node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff").then((data) => ({ name: "Space Grotesk", data, weight: 700 as const, style: "normal" as const })),
  font("src/assets/fonts/zz-glyphs.ttf").then((data) => ({ name: "ZZ Glyphs", data, weight: 400 as const, style: "normal" as const })),
]));
let logo: Promise<string> | null = null;
const loadLogo = () => (logo ??= readFile(join(root, "public/brand/logo-dark.svg")).then((b) => `data:image/svg+xml;base64,${b.toString("base64")}`));

// The survey-drawn pyramid with its gilded capstone, as on the home page
const PYRAMID = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -70 420 370" width="420" height="370">
<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9C7428"/><stop offset=".5" stop-color="#F3D98B"/><stop offset=".62" stop-color="#FFF1BF"/><stop offset="1" stop-color="#D9B04C"/></linearGradient>
<radialGradient id="h"><stop offset="0" stop-color="#F3D98B" stop-opacity=".45"/><stop offset="1" stop-color="#F3D98B" stop-opacity="0"/></radialGradient></defs>
${Array.from({ length: 9 }, (_, i) => `<line x1="${210 - (i + 1) * 21.6}" x2="${210 + (i + 1) * 21.6}" y1="${10 + (i + 1) * 28}" y2="${10 + (i + 1) * 28}" stroke="rgba(158,216,198,.1)"/>`).join("")}
<path d="M210 10 L410 290 L10 290 Z" fill="rgba(12,31,30,.6)" stroke="rgba(158,216,198,.55)" stroke-width="1.5"/>
<circle cx="210" cy="26" r="50" fill="url(#h)"/><path d="M210 10 L222 27 L198 27 Z" fill="url(#g)"/></svg>`).toString("base64")}`;

export interface Card {
  kicker: string; // small line above the title, e.g. "Writing · AI at work"
  title: string;
  sigil?: string; // three signs
  footer?: string; // e.g. "7 min read"
}

export async function renderCard(card: Card): Promise<Uint8Array> {
  const [fontList, logoSrc] = await Promise.all([loadFonts(), loadLogo()]);
  const size = card.title.length > 70 ? 54 : card.title.length > 44 ? 62 : 72;
  const tree = h("div", {
    width: "1200px", height: "630px", display: "flex", position: "relative", fontFamily: "Inter",
    background: "radial-gradient(700px 520px at 85% 30%, rgba(26,107,95,0.45), rgba(7,19,18,0) 70%), #071312",
    color: "#F4EFE4", padding: "64px 72px",
  }, [
    h("img", { position: "absolute", left: "720px", top: "191px", width: "420px", height: "370px" }, undefined, { src: PYRAMID, width: 420, height: 370 }),
    h("div", { position: "absolute", left: "0px", top: "560px", width: "1200px", height: "1px", background: "rgba(158,216,198,0.3)" }),
    h("div", { display: "flex", flexDirection: "column", width: "640px", height: "480px" }, [
      card.sigil
        ? h("div", {
            display: "flex", alignItems: "center", justifyContent: "center", width: "150px", height: "62px",
            border: "2px solid rgba(158,216,198,0.6)", borderRadius: "999px", color: "#9ED8C6",
            fontFamily: "ZZ Glyphs", fontSize: "30px", letterSpacing: "4px", marginBottom: "34px",
          }, card.sigil)
        : h("div", { display: "flex", height: "10px" }),
      h("div", { display: "flex", fontFamily: "Space Grotesk", fontWeight: 500, fontSize: "19px", letterSpacing: "5px", textTransform: "uppercase", color: "#9ED8C6", marginBottom: "18px" }, card.kicker),
      h("div", { display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: `${size}px`, lineHeight: 1.06, letterSpacing: "-1.5px", color: "#F4EFE4" }, card.title),
      h("div", { display: "flex", flexGrow: 1 }),
      h("div", { display: "flex", alignItems: "center", gap: "28px", paddingBottom: "4px" }, [
        h("img", { height: "34px", width: "170px" }, undefined, { src: logoSrc, width: 170, height: 34 }),
        card.footer ? h("div", { display: "flex", fontSize: "20px", color: "#A9B8B4" }, card.footer) : h("div", { display: "flex" }),
      ]),
    ]),
  ]);
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: fontList });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}
