import { clamp01, smooth } from "./lock";
export const stage = { p: 0, mx: 0, my: 0 };
export const STEPS = 4;
export function rest(p: number) {
  const t = clamp01(p) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(t));
  const f = t - i;
  return i + f * 0.2 + smooth((f - 0.12) / 0.76) * 0.8;
}
