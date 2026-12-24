export const FRAMES = 61;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export { clamp };

/** Plays rendered camera frames from scroll. Files are kept compressed, and only the ones near the current frame are unpacked. */
export class Film {
  private files: (Blob | undefined)[] = Array(FRAMES);
  private maps = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private stop = new AbortController();
  private last = -1;
  at = 0;

  constructor(private onFrame: () => void) { void this.load(); }

  private async load() {
    const all = Array.from({ length: FRAMES }, (_, i) => i);
    const order = [...all.filter((i) => i % 10 === 0), ...all.filter((i) => i % 5 === 0 && i % 10), ...all.filter((i) => i % 5)];
    const next = async (): Promise<void> => {
      const i = order.shift();
      if (i === undefined || this.stop.signal.aborted) return;
      try {
        const r = await fetch(`/film/${String(i).padStart(3, "0")}.webp`, { signal: this.stop.signal });
        if (r.ok) { this.files[i] = await r.blob(); this.unpack(); }
      } catch { /* a missing frame just means the nearest one is shown */ }
      return next();
    };
    await Promise.all([next(), next(), next(), next()]);
  }

  /** Unpacks the frames closest to where the visitor is. */
  private unpack() {
    for (const k of this.maps.keys()) if (Math.abs(k - this.at) > 12) { this.maps.get(k)!.close(); this.maps.delete(k); }
    const near = this.files.map((_, i) => i).filter((i) => this.files[i] && !this.maps.has(i) && !this.busy.has(i) && Math.abs(i - this.at) <= 9).sort((a, b) => Math.abs(a - this.at) - Math.abs(b - this.at));
    for (const i of near.slice(0, Math.max(0, 3 - this.busy.size))) {
      this.busy.add(i);
      createImageBitmap(this.files[i]!).then((m) => {
        this.busy.delete(i);
        if (this.stop.signal.aborted) return m.close();
        this.maps.set(i, m);
        this.last = -1;
        this.onFrame();
        this.unpack();
      }).catch(() => { this.busy.delete(i); this.files[i] = undefined; });
    }
  }

  /** Draws a frame. Position 0 is the start of the flight and 1 is the end. Returns true once something is on the canvas. */
  draw(c: HTMLCanvasElement, p: number, focus: number) {
    const f = Math.round(clamp(p) * (FRAMES - 1));
    if (f !== this.at) { this.at = f; this.unpack(); }
    let best = -1;
    for (const k of this.maps.keys()) if (best < 0 || Math.abs(k - f) < Math.abs(best - f)) best = k;
    if (best < 0) return false;
    const m = this.maps.get(best)!, key = best * 1e6 + c.width + c.height / 1e4;
    if (key === this.last) return true;
    this.last = key;
    const s = Math.max(c.width / m.width, c.height / m.height), w = c.width / s, h = c.height / s;
    c.getContext("2d", { alpha: false })!.drawImage(m, clamp(focus * m.width - w / 2, 0, m.width - w), (m.height - h) / 2, w, h, 0, 0, c.width, c.height);
    return true;
  }

  close() { this.stop.abort(); for (const m of this.maps.values()) m.close(); this.maps.clear(); }
}

/** Calls onSlow when the page keeps missing frames while the visitor is looking at it. */
export function watchPace(onSlow: () => void) {
  let last = 0, t = 0, n = 0, bad = 0, wait = 1.5;
  return (now: number) => {
    const dt = (now - last) / 1000; last = now;
    if (!document.hasFocus() || dt > 1) { wait = 1; t = n = bad = 0; return; }
    if (wait > 0) { wait -= dt; return; }
    t += dt; n++;
    if (t < 0.8) return;
    bad = n / t < 22 ? bad + 1 : 0;
    t = n = 0;
    if (bad >= 3) onSlow();
  };
}
