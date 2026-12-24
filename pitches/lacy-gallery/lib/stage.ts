/** Written by the DOM scroll loop, read inside the WebGL frame loop. */
export const stage = { p: 0, mx: 0, my: 0 };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (x: number) => x * x * (3 - 2 * x);
/** hero, four stops, shopfront */
export const STEPS = 5;
/** Scroll position with a short rest at every stop. */
export function rest(p: number) {
  const t = clamp01(p) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(t));
  const f = t - i;
  return i + f * 0.25 + smooth(clamp01((f - 0.12) / 0.76)) * 0.75;
}
