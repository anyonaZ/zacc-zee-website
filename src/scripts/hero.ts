// Home hero animation: hieroglyph rain inside the pyramid and muon specks in the dark.
// Brand rule: every rain column is one of the founder's names, read top to bottom.
// Stops for reduced motion and data saving (one still frame is drawn instead),
// and pauses whenever the hero is off screen or the tab is hidden.

const NAMES = ["𓊃𓄿𓂧𓂧𓍯𓎡", "𓍯𓎼𓄿𓂧𓄿", "𓄿𓈖𓇌𓍯𓈖𓄿"].map((n) => [...n]); // Zaddock, Ogada, Anyona
const VERDIGRIS = "158,216,198";
const GOLD = "217,176,76";

interface Column { x: number; y: number; speed: number; name: string[]; gold: boolean }
interface Speck { x: number; y: number; len: number; speed: number; alpha: number }

function calm(): boolean {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return reduce || Boolean(conn?.saveData);
}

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
  let size = 20;
  let goldAt = performance.now() + 20000;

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
    for (const c of columns) {
      const n = c.name.length;
      c.name.forEach((g, i) => {
        const y = c.y + i * lineH;
        if (y < -lineH || y > h) return;
        const a = 0.06 + 0.34 * ((i + 1) / n); // the newest sign, at the bottom, is brightest
        rain!.fillStyle = `rgba(${c.gold ? GOLD : VERDIGRIS},${c.gold ? a * 1.6 : a})`;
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
    for (const s of specks) {
      muons.strokeStyle = `rgba(184,240,222,${s.alpha})`;
      muons.beginPath();
      muons.moveTo(s.x, s.y);
      muons.lineTo(s.x + s.len * 0.35, s.y + s.len);
      muons.stroke();
    }
  }

  function step(dt: number, now: number): void {
    const h = rainCanvas!.clientHeight;
    const lineH = size * 1.2;
    // now and then one column falls in gold (in phase 5 it becomes a threshold)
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
    const mw = muonCanvas!.clientWidth;
    const mh = muonCanvas!.clientHeight;
    specks.forEach((s, i) => {
      s.y += s.speed * dt;
      s.x += s.speed * dt * 0.35;
      if (s.y > mh + 20 || s.x > mw + 20) specks[i] = newSpeck(mw, mh);
    });
  }

  setup();
  const still = calm();
  const paint = () => { drawRain(); drawMuons(); };
  document.fonts?.load(`20px "ZZ Glyphs"`).then(paint).catch(paint);
  paint();
  window.addEventListener("resize", () => { setup(); paint(); });
  if (still) return;

  let visible = true;
  let last = performance.now();
  let frame = 0;
  new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); if (visible) kick(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });

  function loop(now: number): void {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    step(dt, now);
    paint();
    frame = requestAnimationFrame(loop);
  }
  function kick(): void {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
  kick();
}
