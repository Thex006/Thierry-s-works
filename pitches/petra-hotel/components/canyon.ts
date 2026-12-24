import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { smooth } from "@/lib/stage";

export const END = 44; // the carved front stands here
export const TILE = 4.6; // one rock texture covers this many units
const TOP = 15;

/* Value noise, the same on every visit */
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const fbm = (x: number, y: number) => (noise(x, y) - 0.5) + (noise(x * 2.1 + 7, y * 2.1) - 0.5) * 0.5 + (noise(x * 4.3, y * 4.3 + 3) - 0.5) * 0.25;

/** Middle of the path. It winds, then straightens in front of the carved face. */
export function path(s: number, out = new THREE.Vector3()) {
  const k = 1 - smooth((s - 30) / 11);
  return out.set((Math.sin(s * 0.21) * 1.7 + Math.sin(s * 0.09) * 1.3) * k, 0, -s);
}
const heading = (s: number) => { const a = path(s - 0.2), b = path(s + 0.2); const x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z); return [x / l, z / l]; };

function halfWidth(s: number, h: number, side: number) {
  const open = smooth((s - 33) / 7);
  const k = side * 31.7;
  let w = 1.75 + 0.3 * Math.sin(s * 0.45 + k) + open * 2.9;
  w += fbm(s * 0.22 + k, h * 0.2) * 2.1 * Math.min(1, 0.35 + h / 5);
  w += 0.45 * Math.sin(h * 0.42 + side * 0.9 + s * 0.13) * Math.min(1, h / 3);
  const hh = h + fbm(s * 0.16 + k, 3) * 1.6;
  w += (noise(hh * 1.7, k) - 0.5) * 0.5 + (noise(hh * 4.6, k + 9) - 0.5) * 0.17; // ledges along the strata
  w += fbm(s * 0.95 + k, h * 0.8) * 0.4 + fbm(s * 3, h * 2.6 + k) * 0.09;
  w += Math.max(0, 0.35 - h) * -0.9; // sand banked against the foot
  return Math.max(h < 3.2 ? 1.02 : 0.62, w);
}

export type Lamp = { p: THREE.Vector3; r: number; k: number };
export const LAMPS: Lamp[] = (() => {
  const out: Lamp[] = [];
  let i = 0;
  for (let s = 2.6; s < 41; s += 1.95 + hash(i, 4) * 0.7, i++) {
    const side = hash(i, 9) < 0.62 ? 1 : -1;
    const c = path(s), [dx, dz] = heading(s), w = halfWidth(s, 0.5, side) - 0.36;
    out.push({ p: new THREE.Vector3(c.x - dz * w * side, 0, c.z + dx * w * side), r: hash(i, 2) * 6, k: 0.85 + hash(i, 6) * 0.35 });
  }
  for (const x of [-2.1, 2.1]) out.push({ p: new THREE.Vector3(x, 0, -END + 1.5), r: x, k: 1.35 });
  return out;
})();

const W = new THREE.Vector3(1.0, 0.5, 0.2);
/** Lantern light, sky light and shade, worked out once for every point on the rock. */
function light(pos: THREE.BufferAttribute, nor: THREE.BufferAttribute) {
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    let e = 0;
    for (const l of LAMPS) {
      const dx = l.p.x - x, dy = 0.42 - y, dz = l.p.z - z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 90) continue;
      const d = Math.sqrt(d2);
      e += (l.k * (Math.max(0, (dx * nx + dy * ny + dz * nz) / d) * 0.88 + 0.12)) / (d2 + 0.16);
    }
    // the doorway throws light back down the path
    const gx = -x, gy = 1.6 - y, gz = -END + 0.6 - z, g2 = gx * gx + gy * gy + gz * gz, gd = Math.sqrt(g2);
    e += (4.2 * (Math.max(0, (gx * nx + gy * ny + gz * nz) / gd) * 0.8 + 0.2)) / (g2 + 2.5);
    e *= 1.28;
    const sky = Math.pow(Math.min(1, Math.max(0, y / TOP)), 2.1) * (0.55 + 0.45 * Math.max(0, ny)) * 0.5;
    const soft = e / (1 + e * 0.3);
    col[i * 3] = soft * W.x + sky * 0.42 + 0.03;
    col[i * 3 + 1] = soft * W.y + sky * 0.5 + 0.018;
    col[i * 3 + 2] = soft * W.z + sky * 1.05 + 0.024;
  }
  return new THREE.BufferAttribute(col, 3);
}

function grid(nx: number, ny: number, at: (u: number, v: number) => [number, number, number, number, number], flip = false) {
  const p = new Float32Array((nx + 1) * (ny + 1) * 3), t = new Float32Array((nx + 1) * (ny + 1) * 2), idx: number[] = [];
  let k = 0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const [x, y, z, a, b] = at(i / nx, j / ny); p.set([x, y, z], k * 3); t.set([a, b], k * 2); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(t, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  g.setAttribute("color", light(g.attributes.position as THREE.BufferAttribute, g.attributes.normal as THREE.BufferAttribute));
  g.deleteAttribute("normal");
  return g;
}

export function rock() {
  const S0 = -4, S1 = END + 1;
  const walls = [-1, 1].map((side) => grid(330, 84, (u, v) => {
    const s = S0 + (S1 - S0) * u, h = TOP * Math.pow(v, 1.4) - 0.1;
    const c = path(s), [dx, dz] = heading(s), w = halfWidth(s, h, side);
    return [c.x - dz * w * side, h, c.z + dx * w * side, s / TILE + (side > 0 ? 0.37 : 0), h / TILE];
  }, side > 0));
  const back = grid(70, 60, (u, v) => {
    const x = (u - 0.5) * 16, y = TOP * v - 0.1;
    const inside = Math.abs(x) < 3.4 && y < 9.6 ? 0.55 : 0;
    return [x, y, -END - 0.35 - inside * 0.4 + fbm(x * 0.5 + 40, y * 0.4) * 0.9 * (inside ? 0.1 : 1) + (noise(y * 3.1, 77) - 0.5) * 0.2, x / TILE, y / TILE + 0.3];
  });
  return mergeGeometries([...walls, back])!;
}

export const floor = () => grid(26, 360, (u, v) => {
  const s = -4 + (END + 5) * v, c = path(s), x = c.x + (u - 0.5) * (s > 31 ? 11 : 7.5);
  return [x, fbm(x * 0.8, s * 0.7) * 0.1 + fbm(x * 3, s * 3) * 0.025 + Math.pow(Math.abs(u - 0.5) * 2, 3) * 0.16, -s, x / 1.7, s / 1.7];
}, false);

const uvWorld = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i) * 0.7) / 1.9; uv[i * 2 + 1] = p.getY(i) / 1.9; }
  n.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return n;
};
const slab = (pts: [number, number][], depth: number, z: number, hole?: [number, number][]) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  return uvWorld(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelOffset: -0.03, bevelSegments: 2 }).translate(0, 0, z));
};
const box = (x0: number, y0: number, x1: number, y1: number, d: number, z: number) => slab([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, z);

/** A tomb front in the Nabataean manner: pilasters, a hollow cornice and two flights of steps. */
export function front() {
  const g: THREE.BufferGeometry[] = [];
  const door: [number, number][] = [[-0.72, -0.1], [0.72, -0.1], [0.72, 2.75], [-0.72, 2.75]];
  g.push(slab([[-3.1, -0.2], [3.1, -0.2], [3.1, 6.2], [-3.1, 6.2]], 0.5, -0.5, door));
  for (const x of [-2.7, 2.7]) {
    g.push(box(x - 0.36, 0, x + 0.36, 5.0, 0.24, 0), box(x - 0.46, -0.1, x + 0.46, 0.32, 0.34, 0));
    g.push(slab([[x - 0.36, 5], [x + 0.36, 5], [x + 0.42, 5.2], [x + 0.62, 5.42], [x + 0.62, 5.56], [x - 0.62, 5.56], [x - 0.62, 5.42], [x - 0.42, 5.2]], 0.36, 0));
  }
  g.push(box(-3.35, 5.56, 3.35, 5.8, 0.34, 0), box(-3.25, 5.8, 3.25, 6.3, 0.2, 0));
  g.push(box(-3.4, 6.3, 3.4, 6.46, 0.4, 0), box(-3.55, 6.46, 3.55, 6.76, 0.56, 0), box(-3.65, 6.76, 3.65, 6.92, 0.66, 0));
  for (const m of [-1, 1]) {
    const st: [number, number][] = [[m * 3.2, 6.9]];
    for (let i = 0; i < 5; i++) { const x = m * (0.35 + i * 0.57), y = 7.3 + i * 0.52; st.push([x, i ? y - 0.52 : 6.9], [x, y]); }
    st.push([m * 3.2, 7.3 + 4 * 0.52]);
    if (m > 0) st.reverse();
    g.push(slab(st, 0.5, -0.25));
  }
  // the doorway's own frame and small gable
  for (const x of [-0.92, 0.92]) g.push(box(x - 0.18, 0, x + 0.18, 2.8, 0.2, 0));
  g.push(box(-1.24, 2.8, 1.24, 3.06, 0.28, 0), slab([[-1.36, 3.06], [1.36, 3.06], [0, 3.86]], 0.24, 0), box(-1.4, 3.02, 1.4, 3.12, 0.34, 0));
  g.push(box(-1.5, -0.2, 1.5, 0.06, 0.9, 0), box(-1.2, 0.05, 1.2, 0.18, 0.55, 0));
  return mergeGeometries(g)!;
}

/** The pierced metal lantern that stands in the hotel's rooms. */
export function lantern() {
  const hex = (r0: number, r1: number, y0: number, y1: number, open = false) => new THREE.CylinderGeometry(r1, r0, y1 - y0, 6, 1, open).translate(0, (y0 + y1) / 2, 0);
  const f: THREE.BufferGeometry[] = [hex(0.2, 0.2, 0.03, 0.06), hex(0.17, 0.15, 0.06, 0.1), hex(0.17, 0.18, 0.1, 0.125), hex(0.175, 0.175, 0.45, 0.475), hex(0.2, 0.185, 0.475, 0.5)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    f.push(new THREE.BoxGeometry(0.018, 0.34, 0.018).rotateY(a).translate(Math.sin(a) * 0.166, 0.29, Math.cos(a) * 0.166));
    f.push(new THREE.SphereGeometry(0.018, 8, 6).translate(Math.sin(a) * 0.18, 0.018, Math.cos(a) * 0.18));
  }
  f.push(new THREE.LatheGeometry([[0.185, 0.5], [0.15, 0.53], [0.135, 0.57], [0.142, 0.61], [0.12, 0.66], [0.07, 0.7], [0.035, 0.725], [0.028, 0.75], [0.04, 0.765], [0.028, 0.785], [0.001, 0.79]].map(([x, y]) => new THREE.Vector2(x, y)), 12));
  f.push(new THREE.TorusGeometry(0.05, 0.008, 6, 20).translate(0, 0.835, 0));
  const frame = mergeGeometries(f.map((g) => { const n = g.toNonIndexed(); n.deleteAttribute("uv"); return n; }))!;
  const glass = hex(0.152, 0.158, 0.125, 0.45, true);
  const uv = glass.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 6);
  return { frame, glass };
}
