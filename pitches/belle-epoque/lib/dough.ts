import type * as THREE from "three";

/* The strip of dough, seen from the side: where every row of it lies, how it leans and how thick it is there.
   It lies on the table in the middle, and one flap at each end is folded over it, like a letter. Centimetres. */
export const ROWS = 84;
const THIN = 1.2, THICK = 3.6, HALF = 7, LEFT = 15.3, RIGHT = 17.4, ALL = LEFT + 2 * HALF + RIGHT, SHORT = 17;
const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Line = THREE.Vector4[];

/** One flap, from the fold outwards: it bends round `r` until it stands at `angle`, then hangs a little under its own weight. */
function flap(angle: number, r: number, length: number, at: number[]) {
  const arc = angle * r, out: [number, number, number][] = []; let x = 0, y = 0, s = 0;
  for (const to of at) { for (; s < to - 1e-6; ) { const d = Math.min(0.1, to - s), u = s + d / 2, a = u < arc ? u / r : angle - 1.3 * Math.sin(angle) * Math.cos(angle) * ((u - arc) / length) ** 1.3; x += Math.cos(a) * d; y = Math.max(0, y + Math.sin(a) * d); s += d; } const u = s; out.push([x, y, u < arc ? u / r : angle - 1.3 * Math.sin(angle) * Math.cos(angle) * ((u - arc) / length) ** 1.3]); }
  return out;
}
/** Rows on a flap stand closer together where it bends. */
const spread = (n: number, length: number, tight: number) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n; return t < 0.5 ? tight * 2 * t : tight + (length - tight) * (2 * t - 1); });
const L = spread(26, LEFT, 2.6), R = spread(30, RIGHT, 4.6), MID = ROWS - L.length - R.length;

/** The three-part fold. 0: closed, half way: flat, then the pin rolls it back to a thick block, which is the next closed fold. Gives the pin's place. */
export function fold(line: Line, f: number) {
  const lift = part(f, 0.9, 1);
  if (f < 0.5) {
    const a = flap(Math.PI * (1 - part(f, 0, 0.27)), THIN, RIGHT, R), b = flap(Math.PI * (1 - part(f, 0.21, 0.47)), THIN / 2, LEFT, L);
    for (let i = 0; i < L.length; i++) { const q = b[L.length - 1 - i]; line[i].set(-HALF - q[0], THIN / 2 + q[1], -q[2], THIN); }
    for (let i = 0; i < MID; i++) line[L.length + i].set(mix(-HALF, HALF, i / (MID - 1)), THIN / 2, 0, THIN);
    for (let i = 0; i < R.length; i++) line[L.length + MID + i].set(HALF + a[i][0], THIN / 2 + a[i][1], a[i][2], THIN);
    if (f < 0.44) return null;
  } else {
    const g = part(f, 0.52, 0.96), from = -HALF - LEFT, pin = mix(HALF + RIGHT + 1, from - 1, g), shift = 14.1 * g, k = SHORT / ALL;
    for (let i = 0; i < ROWS; i++) { const s = from + (ALL * i) / (ROWS - 1), w = part(s - pin, -0.4, 4.5), over = Math.max(0, s - Math.max(from, pin)), x = s - over + over * k + shift, t = mix(THIN, THICK, w); line[i].set(x, t / 2, 0, t); }
  }
  const g = part(f, 0.52, 0.96), s = mix(HALF + RIGHT + 1, -HALF - LEFT - 1, g), x = s + 14.1 * g, down = part(f, 0.44, 0.52);
  return { x: x - 4 * lift, y: THIN * 0.96 + 34 * (1 - down) + 34 * lift, a: -x / 2.7 };
}

/** The very first step: one slab of butter in a folded sheet. 0: the dough, its one flap opening. 1: the butter, lifted out. */
export function straight(line: Line, what: 0 | 1, gone: number, open: number, mush: number) {
  if (what) { for (let i = 0; i < ROWS; i++) line[i].set(mix(-7.7, 6.6, i / (ROWS - 1)), 1.8 + 30 * gone * gone, 0, 1.18); return null; }
  const at = spread(ROWS - 24, RIGHT, 4.6), a = flap(Math.PI * (1 - open), THIN, RIGHT, at), t = THIN * (1 - 0.35 * mush);
  for (let i = 0; i < 24; i++) line[i].set(mix(-8.2, HALF, i / 23), t / 2, 0, t);
  for (let i = 0; i < at.length; i++) line[24 + i].set(HALF + a[i][0], t / 2 + a[i][1], a[i][2], t);
  return null;
}
