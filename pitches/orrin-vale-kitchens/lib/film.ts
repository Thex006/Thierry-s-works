export const FRAMES = 241;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export { clamp };

const LOADS = 6, UNPACKS = 4, AHEAD = 14, KEEP = 32;

/** Plays rendered camera frames from scroll. Files are kept compressed, and only the ones the camera is about to reach are unpacked. */
export class Film {
  private files: (Blob | undefined)[] = Array(FRAMES);
  private todo = new Set(Array.from({ length: FRAMES }, (_, i) => i));
  private maps = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private stop = new AbortController();
  private last = "";
  private step = 1;
  private pen?: CanvasRenderingContext2D;
  at = 0;

  constructor(private onFrame: () => void) { for (let i = 0; i < LOADS; i++) void this.load(); }

  /** Every 8th frame first, so the whole flight plays early, then the gaps nearest to the visitor. */
  private async load() {
    while (this.todo.size && !this.stop.signal.aborted) {
      let i = -1, best = Infinity;
      for (const k of this.todo) {
        const cost = Math.abs(k - this.at) + (k % 8 ? FRAMES : 0);
        if (cost < best) { best = cost; i = k; }
      }
      // The gaps wait until the visitor starts to scroll, so a short visit stays a small download. Then all of them load,
      // because a fast scroll that outruns the files would show as jumps.
      if (i % 8 && !this.at && i > 40) { await new Promise((r) => setTimeout(r, 150)); continue; }
      this.todo.delete(i);
      try {
        const r = await fetch(`/flight/${String(i).padStart(3, "0")}.webp`, { signal: this.stop.signal });
        if (r.ok) { this.files[i] = await r.blob(); this.unpack(); }
      } catch { /* a missing frame just means the nearest one is shown */ }
    }
  }

  /** Unpacks the frames the camera reaches next. A fast scroll skips some, so unpacking never falls behind. */
  private unpack() {
    const want: number[] = [];
    for (let n = 0; n <= AHEAD; n++) want.push(this.at + n * this.step);
    for (let n = 1; n <= 4; n++) want.push(this.at - n * Math.sign(this.step));
    for (const i of want) {
      if (this.busy.size >= UNPACKS) return;
      const file = this.files[i];
      if (!file || this.maps.has(i) || this.busy.has(i)) continue;
      this.busy.add(i);
      createImageBitmap(file).then((m) => {
        this.busy.delete(i);
        if (this.stop.signal.aborted) return m.close();
        this.maps.set(i, m);
        while (this.maps.size > KEEP) {
          // Frames still ahead of the camera count as close, however fast it moves.
          const off = (k: number) => (want.includes(k) ? 0 : Math.abs(k - this.at));
          let far = i;
          for (const k of this.maps.keys()) if (off(k) > off(far)) far = k;
          this.maps.get(far)!.close(); this.maps.delete(far);
        }
        this.onFrame();
        this.unpack();
      }).catch(() => { this.busy.delete(i); this.files[i] = undefined; });
    }
  }

  /** Draws a frame. Position 0 is the start of the flight and 1 is the end. Returns true once something is on the canvas. */
  draw(c: HTMLCanvasElement, p: number, focus: number) {
    const f = Math.round(clamp(p) * (FRAMES - 1)), move = f - this.at;
    if (move) { this.at = f; this.step = Math.sign(move) * Math.min(8, Math.abs(move)); }
    this.unpack();
    let best = -1;
    for (const k of this.maps.keys()) if (best < 0 || Math.abs(k - f) < Math.abs(best - f)) best = k;
    if (best < 0) return false;
    const m = this.maps.get(best)!, key = `${best} ${c.width} ${c.height} ${focus.toFixed(4)}`;
    if (key === this.last) return true;
    this.last = key;
    const s = Math.max(c.width / m.width, c.height / m.height), w = c.width / s, h = c.height / s;
    (this.pen ??= c.getContext("2d", { alpha: false })!).drawImage(m, clamp(focus * m.width - w / 2, 0, m.width - w), (m.height - h) / 2, w, h, 0, 0, c.width, c.height);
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
