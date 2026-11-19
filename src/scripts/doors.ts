// The doors that open to something the seeker does rather than something they type: keeping still,
// facing a direction with a phone, holding a note, or coming at night. Each calls `open` once.
// None of these send anything anywhere; the microphone and the compass are read on the device only.

/** Opens after `seconds` without scrolling, clicking, tapping or typing. Moving the mouse is allowed. */
export function stillness(seconds: number, el: HTMLElement, open: () => void): () => void {
  let start = performance.now();
  let raf = 0;
  const reset = () => { start = performance.now(); };
  const events = ["scroll", "wheel", "keydown", "pointerdown", "touchstart", "input"] as const;
  for (const e of events) window.addEventListener(e, reset, { passive: true, capture: true });
  document.addEventListener("visibilitychange", reset);
  const tick = () => {
    const share = Math.min(1, (performance.now() - start) / (seconds * 1000));
    el.style.setProperty("--still", share.toFixed(3));
    if (share >= 1) { stop(); open(); return; }
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    for (const e of events) window.removeEventListener(e, reset, { capture: true });
    document.removeEventListener("visibilitychange", reset);
  };
  raf = requestAnimationFrame(tick);
  return stop;
}

type Orientation = DeviceOrientationEvent & { webkitCompassHeading?: number };
type Asking = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/** True on a device that is likely to hold a compass (a phone or tablet). */
export const hasCompass = () => "DeviceOrientationEvent" in window && matchMedia("(pointer: coarse)").matches;

/** Listens to the compass; opens once the phone faces `bearing` (within 15 degrees) for a second and a half. */
export async function compass(bearing: number, say: (text: string) => void, open: () => void): Promise<void> {
  const asking = DeviceOrientationEvent as Asking;
  if (asking.requestPermission && (await asking.requestPermission().catch(() => "denied")) !== "granted") {
    say("The compass stays closed without your permission.");
    return;
  }
  let since = 0;
  let seen = false;
  const absolute = "ondeviceorientationabsolute" in window;
  const kind = absolute ? "deviceorientationabsolute" : "deviceorientation";
  const on = (e: Event) => {
    const o = e as Orientation;
    const heading = o.webkitCompassHeading ?? (absolute || o.absolute ? (360 - (o.alpha ?? 0)) % 360 : null);
    if (heading == null || (o.alpha == null && o.webkitCompassHeading == null)) return;
    seen = true;
    const off = Math.abs(((heading - bearing + 540) % 360) - 180);
    say(`You face ${Math.round(heading)}°.`);
    if (off <= 15) {
      since ||= performance.now();
      if (performance.now() - since > 1500) { window.removeEventListener(kind, on); open(); }
    } else since = 0;
  };
  window.addEventListener(kind, on);
  setTimeout(() => { if (!seen) say("This device does not share a compass heading."); }, 2500);
}

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** The pitch of a frame of sound in hertz, or null if there is no clear note (autocorrelation). */
function pitch(buf: Float32Array, rate: number): number | null {
  let rms = 0;
  for (const v of buf) rms += v * v;
  if (Math.sqrt(rms / buf.length) < 0.015) return null; // too quiet
  const size = buf.length;
  const c = new Float32Array(size);
  for (let lag = 0; lag < size; lag++) {
    let sum = 0;
    for (let i = 0; i < size - lag; i++) sum += buf[i] * buf[i + lag];
    c[lag] = sum;
  }
  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++; // past the first fall
  let best = -1, at = -1;
  for (let i = d; i < size; i++) if (c[i] > best) { best = c[i]; at = i; }
  if (at <= 0 || best < c[0] * 0.5) return null; // no steady repeat
  const [a, b, g] = [c[at - 1] ?? best, best, c[at + 1] ?? best];
  const shift = (a - g) / (2 * (a - 2 * b + g) || 1); // a finer peak between samples
  return rate / (at + shift);
}

/** Listens for a held note (any octave); opens once `note` is held for about a second. */
export async function voice(note: string, say: (text: string) => void, open: () => void): Promise<void> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch {
    say("The granite cannot hear you without the microphone.");
    return;
  }
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  let held = 0;
  const end = performance.now() + 45_000;
  const stop = () => { stream.getTracks().forEach((t) => t.stop()); void ctx.close(); };
  say("Listening. Hum or sing one steady note.");
  const tick = () => {
    analyser.getFloatTimeDomainData(buf);
    const f = pitch(buf, ctx.sampleRate);
    if (f && f > 60 && f < 1500) {
      const heard = NOTES[(Math.round(69 + 12 * Math.log2(f / 440)) % 12 + 12) % 12];
      say(`The granite hears ${heard}.`);
      held = heard === note ? held + 1 : 0;
      if (held > 40) { stop(); open(); return; } // about two-thirds of a second of frames
    } else held = Math.max(0, held - 2);
    if (performance.now() > end) { stop(); say("The granite fell quiet. Try again when you are ready."); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** True between `from` and `to` o'clock by the visitor's own clock (the hours may wrap midnight). */
export function isNight(from: number, to: number, now = new Date()): boolean {
  const h = now.getHours();
  return from > to ? h >= from || h < to : h >= from && h < to;
}
