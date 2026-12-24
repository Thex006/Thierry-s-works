/** Written by the DOM scroll loop, read inside the WebGL frame loop. */
export const stage = { p: 0, mx: 0, my: 0 };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
export const STEPS = 4;
/** Scroll position with a short rest at every stop. */
export function rest(p: number) {
  const t = clamp01(p) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(t));
  const f = t - i;
  return i + f * 0.2 + smooth((f - 0.12) / 0.76) * 0.8;
}
/** How far the visitor has turned each piece, in radians. */
export const turn = [0, 0, 0, 0];
