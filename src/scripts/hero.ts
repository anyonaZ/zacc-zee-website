// Home hero animation: hieroglyph rain inside the pyramid, muon specks in the dark, and on
// desktop a lamp: a soft light that follows the pointer across the hero, like a lamp
// carried through a tomb (plan v1, Motion). Wherever it goes in the hero it shows something:
// the signs inside the pyramid glow, dust hanging in the air catches the light, and the muon
// specks brighten as they pass through it.
// Brand rule: every rain column is one of the founder's names, read top to bottom.
// Stops for reduced motion, data saving and Quiet mode (one still frame is drawn instead),
// and pauses whenever the hero is off screen or the tab is hidden.

import { calm, onModes } from "./prefs";

const NAMES = ["𓊃𓄿𓂧𓂧𓍯𓎡", "𓍯𓎼𓄿𓂧𓄿", "𓄿𓈖𓇌𓍯𓈖𓄿"].map((n) => [...n]); // Zaddock, Ogada, Anyona
const VERDIGRIS = "158,216,198";
const GOLD = "217,176,76";
const LAMP_REACH = 170; // px around the lamp in which the signs brighten
const DUST_REACH = 230; // px around the lamp in which the dust shows
const DUST_DENSITY = 5200; // px² of hero per mote

interface Column { x: number; y: number; speed: number; name: string[]; gold: boolean }
interface Speck { x: number; y: number; len: number; speed: number; alpha: number }
// Dust in the air of the chamber: always there, seen only in the lamplight
interface Mote { x: number; y: number; vx: number; vy: number; size: number; phase: number }


function fit(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function startHero(): void {
  const rainCanvas = document.querySelector<HTMLCanvasElement>("[data-rain]");
  const muonCanvas = document.querySelector<HTMLCanvasElement>("[data-muons]");
  const hero = rainCanvas?.closest("section");
  if (!rainCanvas || !muonCanvas || !hero) return;

  let rain = fit(rainCanvas);
  let muons = fit(muonCanvas);
  let columns: Column[] = [];
  let specks: Speck[] = [];
  let motes: Mote[] = [];
  let size = 20;
  let goldAt = performance.now() + 20000;

  // A column falling in gold is a threshold: clicked while it falls, it opens the Inner Pyramid
  hero.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a, button, input, label")) return;
    const r = rainCanvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, lineH = size * 1.2;
    const hit = columns.find((c) => c.gold && Math.abs(x - (c.x + size / 2)) < size && y > c.y - lineH && y < c.y + c.name.length * lineH + lineH);
    if (hit) window.dispatchEvent(new Event("zz-threshold"));
  });

  // The lamp: eased towards the pointer so it moves like something carried, not a cursor.
  const lampEl = hero.querySelector<HTMLElement>("[data-lamp]");
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, on: false, glow: 0, offX: 0, offY: 0 };
  if (lampEl && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const rc = rainCanvas.getBoundingClientRect(); // measured here, so a late layout shift never misplaces the light
      lamp.offX = rc.left - r.left;
      lamp.offY = rc.top - r.top;
      lamp.tx = e.clientX - r.left;
      lamp.ty = e.clientY - r.top;
      if (!lamp.on && lamp.glow < 0.02) { lamp.x = lamp.tx; lamp.y = lamp.ty; }
      lamp.on = true;
      kick();
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { lamp.on = false; });
  }
  function placeLamp(): void {
    if (!lampEl) return;
    lampEl.style.transform = `translate3d(${lamp.x}px, ${lamp.y}px, 0)`;
    lampEl.style.opacity = String(lamp.glow);
  }

  function setup(): void {
    rain = fit(rainCanvas!);
    muons = fit(muonCanvas!);
    const w = rainCanvas!.clientWidth;
    const h = rainCanvas!.clientHeight;
    size = Math.max(14, Math.min(22, w / 34));
    const step = size * 1.45;
    columns = [];
    let k = 0;
    for (let x = step * 0.6; x < w - size; x += step) {
      columns.push({ x, y: Math.random() * h * 1.4 - h * 0.4, speed: 18 + Math.random() * 26, name: NAMES[k++ % 3], gold: false });
    }
    const mw = muonCanvas!.clientWidth;
    const mh = muonCanvas!.clientHeight;
    specks = Array.from({ length: Math.round((mw * mh) / 26000) }, () => newSpeck(mw, mh, true));
    motes = Array.from({ length: Math.round((mw * mh) / DUST_DENSITY) }, () => ({
      x: Math.random() * mw, y: Math.random() * mh,
      vx: (Math.random() - 0.5) * 6, vy: -1 - Math.random() * 5, // drifting, mostly rising in the warm air
      size: 0.5 + Math.random() * 1.3, phase: Math.random() * Math.PI * 2,
    }));
  }

  function newSpeck(w: number, h: number, anywhere = false): Speck {
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : -20, len: 4 + Math.random() * 14, speed: 60 + Math.random() * 140, alpha: 0.06 + Math.random() * 0.2 };
  }

  function drawRain(): void {
    if (!rain) return;
    const w = rainCanvas!.clientWidth;
    const h = rainCanvas!.clientHeight;
    rain.clearRect(0, 0, w, h);
    rain.font = `${size}px "ZZ Glyphs"`;
    rain.textBaseline = "top";
    const lineH = size * 1.2;
    const lx = lamp.x - lamp.offX;
    const ly = lamp.y - lamp.offY;
    if (lamp.glow > 0.01) {
      // the lamp lights the stone itself, not only the air in front of it
      const pool = rain.createRadialGradient(lx, ly, 0, lx, ly, LAMP_REACH * 1.3);
      pool.addColorStop(0, `rgba(243,217,139,${0.1 * lamp.glow})`);
      pool.addColorStop(0.5, `rgba(217,176,76,${0.04 * lamp.glow})`);
      pool.addColorStop(1, "rgba(217,176,76,0)");
      rain.fillStyle = pool;
      rain.fillRect(lx - LAMP_REACH * 1.3, ly - LAMP_REACH * 1.3, LAMP_REACH * 2.6, LAMP_REACH * 2.6);
    }
    for (const c of columns) {
      const n = c.name.length;
      c.name.forEach((g, i) => {
        const y = c.y + i * lineH;
        if (y < -lineH || y > h) return;
        let a = 0.06 + 0.34 * ((i + 1) / n); // the newest sign, at the bottom, is brightest
        if (lamp.glow > 0.01) {
          const d = Math.hypot(c.x + size / 2 - lx, y + size / 2 - ly);
          if (d < LAMP_REACH) a += 0.62 * lamp.glow * (1 - d / LAMP_REACH) ** 2;
        }
        rain!.fillStyle = `rgba(${c.gold ? GOLD : VERDIGRIS},${Math.min(1, c.gold ? a * 1.6 : a)})`;
        rain!.fillText(g, c.x, y);
      });
    }
  }

  function drawMuons(): void {
    if (!muons) return;
    const w = muonCanvas!.clientWidth;
    const h = muonCanvas!.clientHeight;
    muons.clearRect(0, 0, w, h);
    muons.lineWidth = 1;
    const lit = lamp.glow > 0.01;
    for (const s of specks) {
      let a = s.alpha;
      if (lit) {
        const d = Math.hypot(s.x - lamp.x, s.y - lamp.y);
        if (d < DUST_REACH) a += 0.55 * lamp.glow * (1 - d / DUST_REACH);
      }
      muons.strokeStyle = `rgba(184,240,222,${Math.min(1, a)})`;
      muons.beginPath();
      muons.moveTo(s.x, s.y);
      muons.lineTo(s.x + s.len * 0.35, s.y + s.len);
      muons.stroke();
    }
    if (!lit) return;
    const t = performance.now() / 1000;
    for (const m of motes) {
      const d = Math.hypot(m.x - lamp.x, m.y - lamp.y);
      if (d > DUST_REACH) continue;
      const a = lamp.glow * (1 - d / DUST_REACH) ** 1.4 * (0.45 + 0.35 * Math.sin(m.phase + t * 1.7));
      muons.fillStyle = `rgba(255,236,190,${a.toFixed(3)})`;
      muons.beginPath();
      muons.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      muons.fill();
    }
  }

  function step(dt: number, now: number): void {
    const h = rainCanvas!.clientHeight;
    const lineH = size * 1.2;
    // now and then one column falls in gold: a threshold into the Inner Pyramid while it falls
    if (now > goldAt) {
      const c = columns[Math.floor(Math.random() * columns.length)];
      if (c) { c.gold = true; c.y = -c.name.length * lineH; }
      goldAt = now + 45000 + Math.random() * 30000;
    }
    for (const c of columns) {
      c.y += c.speed * dt;
      if (c.y > h + lineH) {
        c.y = -c.name.length * lineH - Math.random() * h * 0.6;
        c.speed = 18 + Math.random() * 26;
        c.gold = false;
      }
    }
    const ease = Math.min(1, dt * 7);
    lamp.x += (lamp.tx - lamp.x) * ease;
    lamp.y += (lamp.ty - lamp.y) * ease;
    lamp.glow += ((lamp.on ? 1 : 0) - lamp.glow) * Math.min(1, dt * 3);
    placeLamp();
    const mw = muonCanvas!.clientWidth;
    const mh = muonCanvas!.clientHeight;
    specks.forEach((s, i) => {
      s.y += s.speed * dt;
      s.x += s.speed * dt * 0.35;
      if (s.y > mh + 20 || s.x > mw + 20) specks[i] = newSpeck(mw, mh);
    });
    for (const m of motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -4) m.y = mh + 4;
      if (m.x < -4) m.x = mw + 4; else if (m.x > mw + 4) m.x = -4;
    }
  }

  setup();
  const paint = () => { drawRain(); drawMuons(); };
  document.fonts?.load(`20px "ZZ Glyphs"`).then(paint).catch(paint);
  paint();
  window.addEventListener("resize", () => { setup(); paint(); });

  let visible = true;
  let last = performance.now();
  let frame = 0;
  new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); if (visible) kick(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  onModes(() => {
    if (calm()) { lamp.on = false; lamp.glow = 0; placeLamp(); paint(); }
    kick();
  });

  function loop(now: number): void {
    frame = 0;
    if (!visible || document.hidden || calm()) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    step(dt, now);
    paint();
    frame = requestAnimationFrame(loop);
  }
  function kick(): void {
    if (frame || calm()) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
  kick();
}
