// The keepsake from the last Relieving Chamber: the seeker's name in the builders' signs, set in a
// cartouche on papyrus, with a red builder's mark in the corner. Drawn on the device, saved as a PNG.
import { toSigns } from "./signs";
import { ecYear } from "./ethiopian";

const PAPYRUS = "#F4EFE4", INK = "#14201F", GOLD = "#D9B04C", AGED = "#7D5F1A", OCHRE = "#A63A24";

export async function keepsake(name: string): Promise<Blob | null> {
  const signs = toSigns(name);
  const w = 1200, h = 900;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  if (!g) return null;
  await Promise.all([
    document.fonts.load('120px "ZZ Glyphs"', signs),
    document.fonts.load('700 56px "Space Grotesk"', name),
  ]).catch(() => undefined);

  // papyrus, with faint fibres
  g.fillStyle = PAPYRUS;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(125, 95, 26, 0.07)";
  for (let y = 12; y < h; y += 9) {
    g.lineWidth = 1 + ((y * 7) % 3);
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + ((y * 13) % 5) - 2); g.stroke();
  }

  // the cartouche: a rope oval with a tie-bar at its end
  const cx = w / 2, cy = 360, rw = Math.min(980, 260 + [...signs].length * 70), rh = 230;
  const x = cx - rw / 2, y = cy - rh / 2, r = rh / 2;
  g.lineWidth = 8;
  g.strokeStyle = GOLD;
  g.beginPath(); g.roundRect(x, y, rw, rh, r); g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = AGED;
  g.beginPath(); g.roundRect(x + 16, y + 16, rw - 32, rh - 32, r - 16); g.stroke();
  g.fillStyle = GOLD;
  g.fillRect(x + rw + 22, y + 34, 10, rh - 68);

  // the signs, and the name under them
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = '110px "ZZ Glyphs", serif';
  g.fillText(signs, cx, cy + 6, rw - 120);
  g.font = '700 54px "Space Grotesk", Arial, sans-serif';
  g.fillText(name.toUpperCase().slice(0, 28), cx, 600, w - 160);

  // the builder's mark, in red ochre like the marks in the Relieving Chambers
  g.strokeStyle = OCHRE;
  g.fillStyle = OCHRE;
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath(); g.moveTo(w - 170, h - 110); g.lineTo(w - 120, h - 190); g.lineTo(w - 70, h - 110); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(w - 150, h - 135); g.lineTo(w - 90, h - 135); g.stroke();
  g.font = '500 22px "Space Grotesk", Arial, sans-serif';
  g.textAlign = "left";
  g.fillText("FOUND IN THE RELIEVING CHAMBERS", 80, h - 120);
  g.fillStyle = "rgba(166, 58, 36, 0.75)";
  g.fillText(`ZACCZEE TECH · ${ecYear(new Date())}`, 80, h - 86);

  return new Promise((done) => c.toBlob(done, "image/png"));
}
