/** The parts of the body you can press on the bear. Left and right are the bear's own. */
export type Spot = { p: [number, number, number]; turn: number };
export const parts: { id: string; name: string; spot?: Spot }[] = [
  { id: "jful", name: "jobb füle", spot: { p: [-1, 1.1, 0.84], turn: 1.2 } },
  { id: "bful", name: "bal füle", spot: { p: [0.05, 1.52, 0.65], turn: -0.7 } },
  { id: "szem", name: "szeme", spot: { p: [-0.68, 1.3, 1], turn: 0.55 } },
  { id: "orr", name: "orra", spot: { p: [-0.25, 1.12, 1.22], turn: 0.12 } },
  { id: "jkar", name: "jobb karja", spot: { p: [-1.02, -0.35, 1.05], turn: 1.15 } },
  { id: "bkar", name: "bal karja", spot: { p: [0.76, 0.55, 0.73], turn: 0.15 } },
  { id: "has", name: "hasa", spot: { p: [-0.02, 0.1, 1.05], turn: 0.35 } },
  { id: "jlab", name: "jobb lába", spot: { p: [-0.12, -1.3, 0.8], turn: 0.2 } },
  { id: "blab", name: "bal lába", spot: { p: [0.82, -1.2, 0.74], turn: -0.5 } },
  { id: "haj", name: "haja" },
  { id: "hang", name: "hangja" },
  { id: "ruha", name: "ruhája" },
];
export type Hurts = readonly string[];
export const nearest = (x: number, y: number, z: number) => {
  let best = parts[0], d = Infinity;
  for (const k of parts) if (k.spot) { const [a, b, c] = k.spot.p, e = (a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2 * 0.4; if (e < d) { d = e; best = k; } }
  return best;
};

/** Camera: always the same distance, so the 3D view and the 2D picture match. */
export const DIST = 13, TILT = 0.4, AIM = [0, -0.06, 0.35] as const;
export type Frame = { u: number; x: number; y: number };
/** Where the bear lies in a box of w by h pixels. u is pixels for one unit, the bear is 3.7 units long. */
export function fit(w: number, h: number): Frame {
  if (w > 860 || w > h * 1.05) return { u: Math.min(h * 0.232, w * 0.135), x: w * (w > 860 ? 0.7 : 0.72), y: h * 0.5 };
  const u = Math.min(w * 0.31, h * 0.135);
  return { u, x: w * 0.5, y: h - u * 2.02 };
}
