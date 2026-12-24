import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const R = 1.6;
const SPONGE = 0.125, CREAM = 0.105;
export const LAYERS = 13;
export const H = 7 * SPONGE + 6 * CREAM + 0.06;
/** The slice that comes out: one tenth of the cake */
export const HALF = Math.PI / 10;
export const DIR = 0.92; // direction of the slice, radians from +x towards +z
export const at = (a: number, r: number, y = 0) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);

const geo = (p: number[], u: number[], i: number[]) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); g.computeVertexNormals();
  return g;
};
/** The two flat faces a knife leaves. dir +1 looks towards larger angles. */
function cut(a: number, y0: number, y1: number, dir: number) {
  const n = 6, p: number[] = [], u: number[] = [], i: number[] = [];
  for (let k = 0; k <= n; k++) for (const y of [y0, y1]) { const r = (k / n) * R, q = at(a, r, y); p.push(q.x, q.y, q.z); u.push(dir > 0 ? 0.5 - (r / R) * 0.5 : 0.5 + (r / R) * 0.5, y / H); }
  for (let k = 0; k < n; k++) { const b = k * 2; if (dir < 0) i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); else i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  return geo(p, u, i);
}
function side(a0: number, a1: number, y0: number, y1: number, r = R) {
  const n = Math.max(4, Math.ceil((a1 - a0) * 26)), p: number[] = [], u: number[] = [], i: number[] = [];
  for (let k = 0; k <= n; k++) for (const y of [y0, y1]) { const a = a0 + ((a1 - a0) * k) / n, q = at(a, r, y); p.push(q.x, q.y, q.z); u.push((a * R) / 1.9, y / 1.9); }
  for (let k = 0; k < n; k++) { const b = k * 2; i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  return geo(p, u, i);
}
function cap(a0: number, a1: number, y: number, up: boolean) {
  const n = Math.max(4, Math.ceil((a1 - a0) * 26)), p = [0, y, 0], u = [0, 0], i: number[] = [];
  for (let k = 0; k <= n; k++) { const q = at(a0 + ((a1 - a0) * k) / n, R, y); p.push(q.x, q.y, q.z); u.push(q.x / 1.4, q.z / 1.4); }
  for (let k = 1; k <= n; k++) if (up) i.push(0, k + 1, k); else i.push(0, k, k + 1);
  return geo(p, u, i);
}

/** The cake with one slice missing. */
export function body() {
  const a0 = DIR + HALF, a1 = DIR - HALF + Math.PI * 2;
  return { cuts: mergeGeometries([cut(a0, 0, H, -1), cut(a1, 0, H, 1)])!, side: side(a0, a1, 0, H), top: cap(a0, a1, H, true) };
}
/** One layer of the slice: 0 is the bottom sponge, 12 the top sponge. */
export function layer(i: number) {
  let y0 = 0;
  for (let k = 0; k < i; k++) y0 += k % 2 ? CREAM : SPONGE;
  const y1 = i === LAYERS - 1 ? H : y0 + (i % 2 ? CREAM : SPONGE);
  const a0 = DIR - HALF, a1 = DIR + HALF;
  return { y0, y1, cream: i % 2 === 1, cuts: mergeGeometries([cut(a0, y0, y1, -1), cut(a1, y0, y1, 1)])!, side: side(a0, a1, y0, y1), caps: mergeGeometries([cap(a0, a1, y1, true), cap(a0, a1, y0, false)])! };
}

/** Piped star: eight ridges that twist as they rise to a point. */
export function rosette() {
  const nu = 72, nv = 26, p: number[] = [], u: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, a = (i / nu) * Math.PI * 2;
    const step = 0.5 + 0.5 * Math.cos(v * Math.PI * 2 * 2.6 + 0.5);
    const r = 0.25 * Math.pow(1 - v, 0.62) * (1 + 0.1 * step) * (1 + 0.15 * Math.cos(8 * a + v * 6.5) * (1 - v * 0.6));
    p.push(Math.cos(a) * r, v * 0.33, Math.sin(a) * r); u.push(i / nu, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return geo(p, u, idx);
}

/** A thin wedge of sponge with poured caramel on top, pointing along +x. */
export function wedge() {
  const h = 0.24, r0 = 0.16, r1 = 1.52;
  const s = new THREE.Shape();
  s.moveTo(r0, 0.02); s.lineTo(r1 * Math.cos(h), -r1 * Math.sin(h)); s.absarc(0, 0, r1, -h, h, false); s.lineTo(r0, -0.02); s.closePath();
  const base = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2);
  const top = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, 0.066, 0);
  for (const [g, k] of [[base, 1.1], [top, 0.75]] as const) { const q = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) * k, (q.getZ(i) + q.getY(i) * 1.5) * k); }
  return { base, top };
}
export const plate = () => new THREE.LatheGeometry([[0, 0.02], [3.05, 0.02], [3.25, 0.05], [3.42, 0.13], [3.47, 0.15], [3.48, 0.12], [3.3, 0.0], [3.0, -0.05], [2.2, -0.07], [2.1, -0.13], [0, -0.13]].map(([x, y]) => new THREE.Vector2(x, y)), 96);

/** A dessert fork, 16 cm long, lying along x with its tines curling up. */
export function fork() {
  const s = new THREE.Shape(), L = 2.3;
  s.moveTo(0, 0.075); s.bezierCurveTo(0.5, 0.1, 0.9, 0.035, 1.3, 0.04); s.bezierCurveTo(1.45, 0.045, 1.48, 0.15, 1.68, 0.15); s.lineTo(L - 0.02, 0.135); s.lineTo(L, 0.12);
  s.lineTo(L - 0.02, 0.1); s.lineTo(1.78, 0.095); s.quadraticCurveTo(1.72, 0.07, 1.78, 0.045); s.lineTo(L - 0.02, 0.035); s.lineTo(L, 0.0); s.lineTo(L - 0.02, -0.035); s.lineTo(1.78, -0.045); s.quadraticCurveTo(1.72, -0.07, 1.78, -0.095); s.lineTo(L - 0.02, -0.1);
  s.lineTo(L, -0.12); s.lineTo(L - 0.02, -0.135); s.lineTo(1.68, -0.15); s.bezierCurveTo(1.48, -0.15, 1.45, -0.045, 1.3, -0.04); s.bezierCurveTo(0.9, -0.035, 0.5, -0.1, 0, -0.075); s.quadraticCurveTo(-0.07, 0, 0, 0.075);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 16, steps: 1 }).rotateX(-Math.PI / 2);
  const q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setY(i, q.getY(i) + 0.05 + 0.13 * Math.exp(-((x - 1.35) ** 2) / 0.1) + Math.max(0, x - 1.8) ** 2 * 0.35); }
  g.computeVertexNormals();
  return g;
}

/** The table cloth: flat under the plate, with the soft waves of ironed linen around it. */
export function cloth() {
  const g = new THREE.PlaneGeometry(34, 22, 130, 90).rotateX(-Math.PI / 2).translate(0, 0, 3.2), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = q.getZ(i), far = THREE.MathUtils.smoothstep(Math.hypot(x, z), 3.4, 6);
    const wave = Math.sin(x * 0.9 + Math.sin(z * 0.6) * 1.2) * 0.06 + Math.sin(z * 1.3 - x * 0.35 + 2) * 0.05 + Math.sin(x * 2.1 + z * 0.8) * 0.022;
    const fold = 0.13 * Math.exp(-(((x + 5.4) / 0.3) ** 2)) + 0.13 * Math.exp(-(((x - 5.6) / 0.3) ** 2)) + 0.12 * Math.exp(-(((z + 4.9) / 0.3) ** 2));
    q.setY(i, far * (wave + fold));
  }
  g.computeVertexNormals();
  return g;
}
