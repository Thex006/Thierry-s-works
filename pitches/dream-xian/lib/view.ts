/** One camera for both versions. Lengths are plate widths, with the middle of the turntable at 0, 0, 0. */
export const RING = 1.75, EDGE = 2.6, FAR = 5.6, PITCH = (52 * Math.PI) / 180;
const S = Math.sin(PITCH), C = Math.cos(PITCH);
export type View = { w: number; h: number; wide: boolean; plate: number; cx: number; cy: number; f: number };

/** Where the front plate sits in the picture, and how big it is. Its name goes underneath. */
export function view(w: number, h: number): View {
  const wide = w >= 760 && w / h > 1.05, plate = wide ? Math.min(w * 0.34, h * 0.53) : Math.min(w * 0.86, h * 0.45);
  return { w, h, wide, plate, cx: w / 2, cy: h - plate * 0.42 - (wide ? 72 : 78), f: plate * FAR };
}
export type Spot = { x: number; y: number; k: number };
/** A point in the scene to a point on the screen. k is the size there, with 1 at the front plate. */
export function project(v: View, x: number, y: number, z: number): Spot {
  const Y = y - FAR * S, Z = z - RING - FAR * C, deep = -Y * S - Z * C, k = FAR / deep;
  return { x: v.cx + x * v.plate * k, y: v.cy - (Y * C - Z * S) * v.plate * k, k };
}
/** The CSS transform that lays a flat square picture, side px wide and across units wide, on the table and turns it. */
export function lay(v: View, side: number, across: number, turn: number) {
  const s = across / side, c = Math.cos(turn), n = Math.sin(turn), o = -across / 2;
  // World x and z for picture point (p, q), each as [p, q, 1].
  const X = [s * c, s * n, o * c + o * n], Z = [-s * n, s * c, -o * n + o * c];
  const deep = [-Z[0] * C, -Z[1] * C, FAR * S * S - (Z[2] - RING - FAR * C) * C];
  const up = [-Z[0] * S, -Z[1] * S, -FAR * S * C - (Z[2] - RING - FAR * C) * S];
  const m = [0, 1, 2].map((i) => [v.cx * deep[i] + v.f * X[i], v.cy * deep[i] - v.f * up[i], deep[i]]);
  return `matrix3d(${m[0][0]},${m[0][1]},0,${m[0][2]},${m[1][0]},${m[1][1]},0,${m[1][2]},0,0,1,0,${m[2][0]},${m[2][1]},0,${m[2][2]})`;
}
