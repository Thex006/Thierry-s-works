import * as THREE from "three";
import { V3, mix, rnd } from "./reel";

/* 783 painted nails, as many as the coloured gels in the shop. They lie as a flower and they make the wings of a butterfly. A nail lies along its own z, base at 0, and faces up. */
export const COUNT = 783, SIDE = 391, LONG = 2.35, WIDE = 1.12, ROUND = 15.4;
const M4 = THREE.Matrix4, V = (x: number, y: number, z: number) => new V3(x, y, z);

export function nail() {
  const nu = 10, nv = 16, P: number[] = [], U: number[] = [], I: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const t = j / nv, s = i / nu * 2 - 1, back = Math.sqrt(1 - Math.max(0, 1 - t / 0.16) ** 2), tip = t < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2.3)), w = WIDE / 2 * (0.86 + 0.14 * Math.min(1, t * 2.4)) * Math.max(0.03, Math.min(0.55 + 0.45 * back, 1) * tip), a = s * 0.98 * Math.min(1, w / 0.4);
    P.push(w * Math.sin(a) / Math.sin(0.98), 0.44 * (Math.cos(a) - 1) * 0.92 + 0.20 * Math.sin(Math.PI * Math.min(1, t * 0.95)), t * LONG); U.push(i / nu, t);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.instanceCount = COUNT; return g;
}

/** Colour from lightness, strength and hue (OKLCH), as light. */
export function paint(L: number, C: number, h: number): [number, number, number] {
  const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3, q = (x: number) => Math.min(1, Math.max(0.002, x));
  return [q(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), q(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), q(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
}

/** Lying at `at`, pointing to `to`, its tip lifted by `lift`. */
const lay = (x: number, y: number, z: number, a: number, lift: number, scale: number) => {
  const d = V(Math.cos(a), 0, Math.sin(a)), Z = d.clone().multiplyScalar(Math.cos(lift)).setY(Math.sin(lift)), X = V(0, 1, 0).cross(d).normalize(), Y = Z.clone().cross(X).normalize();
  return new M4().makeBasis(X.multiplyScalar(scale), Y.multiplyScalar(scale), Z.multiplyScalar(scale)).setPosition(x, y, z);
};

/** The flower: a sunflower's own order. Number 0 lies on top, still without colour. */
export function flower() {
  const at: THREE.Matrix4[] = [], col = new Float32Array(COUNT * 3), far = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    if (!i) { at.push(lay(0, 4.02, -1.32, Math.PI / 2, 0.02, 1.2)); col.set([0.50, 0.29, 0.21]); continue; }
    const r = 0.55 * Math.sqrt(i + 1.4), a = i * 2.399963, k = r / ROUND, dome = Math.pow(1 - k, 0.9), lift = mix(0.24, 0.66, dome) + (rnd(i, 1) - 0.5) * 0.08, in_ = r - 1.1;
    at.push(lay(Math.cos(a) * in_, 0.12 + 3.1 * dome, Math.sin(a) * in_, a + (rnd(i, 2) - 0.5) * 0.12, lift, mix(0.8, 1, Math.min(1, k * 1.6)))); far[i] = r;
    const h = a % (2 * Math.PI) + 0.5, L = mix(0.34, 0.86, Math.pow(k, 0.85)) + (rnd(i, 3) - 0.5) * 0.10, C = (0.10 + 0.13 * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.86))) * mix(0.9, 1.12, rnd(i, 4)); col.set(paint(L, C, h), i * 3);
  }
  return { at, col, far };
}

type P2 = [number, number];
const FORE: P2[] = [[0.3, 0.2], [0.9, 1.9], [4.5, 5.6], [8.6, 9.0], [11.8, 10.9], [13.5, 10.9], [14.2, 9.5], [13.9, 7.2], [12.9, 4.6], [11.6, 2.0], [10.2, 0.4], [6, -0.3], [2, -0.6]];
const HIND: P2[] = [[0.3, 0.5], [3, 0.9], [7.4, 0.9], [9.9, 0.2], [11.0, -1.8], [11.0, -4.6], [9.8, -7.4], [7.9, -9.6], [5.9, -10.3], [4.0, -9.4], [2.3, -6.8], [0.9, -3.4]];
const inside = (p: P2[], x: number, y: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const near = (p: P2[], x: number, y: number) => { let d = 99; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ax = p[j][0], ay = p[j][1], bx = p[i][0] - ax, by = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by))); d = Math.min(d, Math.hypot(x - ax - bx * t, y - ay - by * t)); } return d; };

/** What colour a wing has there: a peacock butterfly that has seen the whole shelf. */
function wing(fore: boolean, x: number, y: number, n: number): [number, number, number] {
  const edge = near(fore ? FORE : HIND, x, y), out = Math.hypot(x, y), j = (rnd(n, 5) - 0.5) * 0.09, eye = fore ? Math.hypot(x - 10.4, y - 7.6) : Math.hypot(x - 7.4, y + 4.6), margin = (fore ? x + y * 0.5 > 10.5 : out > 7.5) && edge < 1.25;
  if (eye < 0.72) return paint(0.16, 0.05, 4.7); if (eye < 1.42) return paint(0.55 + j, 0.21, 4.55); if (eye < 2.1) return paint(0.80 + j, 0.13, 3.5); if (eye < 2.75) return fore ? paint(0.88 + j, 0.16, 1.7) : paint(0.20, 0.06, 4.9);
  if (margin) return edge > 0.55 && rnd(n, 6) > 0.62 ? paint(0.93, 0.03, 4) : paint(0.17 + j * 0.5, 0.05, 4.8);
  const k = Math.min(1, out / (fore ? 15 : 11));
  return fore ? paint(mix(0.40, 0.72, k) + j, 0.21, mix(-0.25, 1.15, Math.pow(k, 0.8))) : paint(mix(0.78, 0.46, k) + j, mix(0.15, 0.22, k), mix(3.2, 5.6, Math.pow(k, 1.1)));
}

/** The right wing, then the same again on the left. `side` is 1 or -1, `out` how far from the body. */
export function wings() {
  const make = (gap: number) => {
    const L: { x: number; y: number; a: number; r: number; fore: boolean }[] = [];
    for (const [poly, fore, ox, oy] of [[HIND, false, 0.4, 0.8], [FORE, true, 0.3, -0.4]] as [P2[], boolean, number, number][]) for (let row = 1; row * gap * 1.12 < 19; row++) { const r = row * gap * 1.12, da = gap / r; for (let a = (row % 2 ? 0.5 : 0) * da - Math.PI; a < Math.PI; a += da) { const x = ox + r * Math.cos(a), y = oy + r * Math.sin(a); if (inside(poly, x, y)) L.push({ x, y, a, r, fore }); } }
    return L;
  };
  let gap = 0.9, L = make(gap); while (L.length < SIDE) L = make(gap -= 0.002);
  const order = L.map((_, i) => i).sort((a, b) => L[a].r - L[b].r), drop = new Set(order.slice(0, L.length - SIDE)); L = L.filter((_, i) => !drop.has(i));
  const at: THREE.Matrix4[] = [lay(0, 0.30, 0.6, Math.PI / 2, -0.04, 0.95)], col = new Float32Array(COUNT * 3), side = new Float32Array(COUNT), out = new Float32Array(COUNT); col.set(paint(0.45, 0.22, 4.6));
  for (const s of [1, -1]) L.forEach((q, i) => {
    const n = 1 + (s > 0 ? 0 : SIDE) + i, dir = s > 0 ? q.a : Math.PI - q.a, scale = 0.86, bx = q.x - Math.cos(q.a) * LONG * scale * 0.86, by = q.y - Math.sin(q.a) * LONG * scale * 0.86;
    at[n] = lay(bx * s, (q.fore ? 0.16 : 0) - q.r * 0.006 + 0.02 * rnd(i, 8), by, dir, 0.10 + 0.04 * rnd(i, 9), scale); col.set(wing(q.fore, q.x, q.y, i), n * 3); side[n] = s; out[n] = q.x;
  });
  return { at, col, side, out };
}
