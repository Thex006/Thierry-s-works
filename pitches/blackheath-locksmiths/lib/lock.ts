/** One pin tumbler model drives both the 3D lock and the 2D drawing. Units: barrel radius = 1. */
export const PINS = [-1.6, -0.8, 0, 0.8, 1.6];
export const BITS = [-0.1, 0.12, -0.2, 0.05, -0.15];
export const LEN = BITS.map((b) => 1 - b);
export const DRIVER = 0.55;
export const TOP = 2.35;
export const REST = -0.35;
export const EDGE = 0.3;
export const TIP = 2.3;
export const OUT = -5.4;

/** Height of the key's cut edge at x, for a fully inserted key. */
export function edge(x: number) {
  if (x > TIP) return -9;
  let y = EDGE;
  PINS.forEach((p, i) => { y = Math.min(y, BITS[i] + Math.max(0, Math.abs(x - p) - 0.09) * 1.3); });
  if (x > 1.9) y = Math.min(y, EDGE - (x - 1.9) * 1.9);
  return y;
}
/** Bottom of key pin i when the key is `d` away from fully home. */
export const pinY = (i: number, d: number) => Math.max(REST, edge(PINS[i] - d));
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
