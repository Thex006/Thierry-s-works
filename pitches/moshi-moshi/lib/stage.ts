/** Written by the page, read inside the drawing loop. */
export const stage = { at: 0, p: 0, mx: 0, my: 0, belt: 0, run: 0 };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
export const STEPS = 4;
/** Scroll position with a short rest at every section. */
export function rest(p: number) {
  const t = clamp01(p) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(t));
  const f = t - i;
  return i + f * 0.2 + smooth((f - 0.12) / 0.76) * 0.8;
}

/** Moves everything on by one frame. Scrolling slides the page and pushes the belt along, which also drifts by itself. */
export function step(at: number, dt: number, drift: boolean) {
  const d = Math.min(dt, 0.1);
  stage.at = at;
  stage.p += (rest(at) / STEPS - stage.p) * (drift ? 1 - Math.exp(-d * 9) : 1);
  if (drift) stage.belt -= d * 0.42;
  stage.run = stage.belt - stage.p * STEPS * 3.1;
}
