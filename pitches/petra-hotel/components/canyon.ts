import * as THREE from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { smooth } from "@/lib/stage";

export const END = 44; // the carved front stands here
export const TILE = 3.7; // one rock photo covers this many units
const TOP = 15;

/* Value noise, the same on every visit */
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const fbm = (x: number, y: number) => (noise(x, y) - 0.5) + (noise(x * 2.1 + 7, y * 2.1) - 0.5) * 0.5 + (noise(x * 4.3, y * 4.3 + 3) - 0.5) * 0.25;

/** The photographed rock's own height map, so the big blocks stand out in the shape too. */
let relief: { d: Uint8ClampedArray; n: number } | null = null;
export function setRelief(img: CanvasImageSource, n = 128) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0, n, n);
  relief = { d: x.getImageData(0, 0, n, n).data, n };
}
const bump = (u: number, v: number) => {
  if (!relief) return 0;
  const { d, n } = relief, i = Math.floor((u - Math.floor(u)) * n) % n, j = Math.floor((1 - (v - Math.floor(v))) * n) % n;
  return d[(j * n + i) * 4] / 255 - 0.6;
};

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
  w += (noise(h * 0.9 + fbm(s * 0.16 + k, 3) * 2, k) - 0.5) * 0.4 * Math.min(1, h / 1.5); // worn shelves
  w += fbm(s * 0.95 + k, h * 0.5) * 0.36;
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
  out.push({ p: new THREE.Vector3(0.36, 0.12, -END - 1.5), r: 0.4, k: 1.4 }); // inside the doorway
  return out;
})();
const INSIDE = LAMPS.length - 1;

const W = new THREE.Vector3(1.0, 0.6, 0.3);
/** Lantern light, sky light and shade, worked out once for every point on the rock: how much, and from where. */
function light(g: THREE.BufferGeometry, tint: (x: number, y: number, z: number, i: number) => [number, number, number], indoors = false) {
  const pos = g.attributes.position, nor = g.attributes.normal;
  const col = new Float32Array(pos.count * 3), from = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    let e = 0, fx = 0, fy = 0, fz = 0;
    const add = (dx: number, dy: number, dz: number, k: number, soft: number) => {
      const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2), v = (k * (Math.max(0, (dx * nx + dy * ny + dz * nz) / d) * 0.88 + 0.12)) / (d2 + soft);
      e += v; fx += (dx / d) * v; fy += (dy / d) * v; fz += (dz / d) * v;
    };
    LAMPS.forEach((l, n) => {
      if ((n === INSIDE) !== indoors) return;
      const dx = l.p.x - x, dy = l.p.y + 0.42 - y, dz = l.p.z - z;
      if (dx * dx + dy * dy + dz * dz < 90) add(dx, dy, dz, indoors ? 7 : l.k, 0.16);
    });
    // the doorway throws light back down the path
    if (!indoors) add(-x, 1.3 - y, -END + 0.7 - z, 2.6, 2.5);
    e *= 1.2;
    const sky = indoors ? 0 : Math.pow(Math.min(1, Math.max(0, y / TOP)), 1.7) * (0.55 + 0.45 * Math.max(0, ny)) * 0.34 + 0.012;
    const soft = e / (1 + e * 0.34), t = tint(x, y, z, i), k = 1.2 / (e + sky * 2 + 0.02);
    col[i * 3] = (soft * W.x + sky * 0.5) * t[0];
    col[i * 3 + 1] = (soft * W.y + sky * 0.62) * t[1];
    col[i * 3 + 2] = (soft * W.z + sky * 1.0) * t[2];
    from[i * 3] = fx * k; from[i * 3 + 1] = (fy + sky * 1.4) * k; from[i * 3 + 2] = fz * k;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("from", new THREE.BufferAttribute(from, 3));
  return g;
}
const plain = (): [number, number, number] => [1, 1, 1];
/** Slow changes of colour along the cliff: rose, cream, and dark streaks where rain has run down. */
const weather = (a: number, h: number): [number, number, number] => {
  const m = Math.min(1, Math.max(0, 0.5 + fbm(a * 0.16, h * 0.42 + a * 0.05) * 1.5)), wet = 1 - 0.42 * Math.max(0, noise(a * 0.9 + 50, h * 0.1) - 0.52) * 2 * Math.min(1, h / 2);
  return [(1.0 + 0.1 * m) * wet, (0.86 + 0.24 * m) * wet, (0.8 + 0.3 * m) * wet];
};

function grid(nx: number, ny: number, at: (u: number, v: number) => [number, number, number, number, number], flip = false, hole?: (x: number, y: number) => boolean) {
  const p = new Float32Array((nx + 1) * (ny + 1) * 3), t = new Float32Array((nx + 1) * (ny + 1) * 2), idx: number[] = [];
  let k = 0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const [x, y, z, a, b] = at(i / nx, j / ny); p.set([x, y, z], k * 3); t.set([a, b], k * 2); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    if (hole?.(p[a * 3], p[a * 3 + 1])) continue;
    if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(t, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function rock() {
  const S0 = -4, S1 = END + 1;
  const walls = [-1, 1].map((side) => light(grid(330, 84, (u, v) => {
    const s = S0 + (S1 - S0) * u, h = TOP * Math.pow(v, 1.4) - 0.1, a = s / TILE + (side > 0 ? 0.37 : 0), b = h / TILE;
    const c = path(s), [dx, dz] = heading(s), w = Math.max(0.6, halfWidth(s, h, side) - bump(a, b) * 0.34);
    return [c.x - dz * w * side, h, c.z + dx * w * side, a, b];
  }, side > 0), (x, y, z) => weather(-z + side * 40, y)));
  // The cliff the front is cut into: it comes forward around a deep, square niche.
  const back = light(grid(110, 100, (u, v) => {
    const x = (u - 0.5) * 16, y = TOP * v - 0.1, a = x / TILE, b = y / TILE + 0.3;
    const ex = 3.5 + fbm(y * 0.6, 12) * 0.35, ey = 8.75 + fbm(x * 0.7, 31) * 0.4;
    const out = smooth(Math.min(1, Math.max(0, Math.max(Math.abs(x) - ex, y - ey) / 0.3)));
    return [x, y, -END - 0.45 + out * (1.15 + fbm(x * 0.5 + 40, y * 0.4) * 0.8 + bump(a, b) * 0.34) + (1 - out) * fbm(x * 1.4, y * 1.4) * 0.05, a, b];
  }, false, (x, y) => Math.abs(x) < 0.85 && y < 2.75), (x, y) => weather(x + 90, y));
  return mergeGeometries([...walls, back])!;
}

const ground = (x: number, s: number, edge = 0) => fbm(x * 0.8, s * 0.7) * 0.1 + fbm(x * 3, s * 3) * 0.025 + Math.pow(edge, 3) * 0.16;
export const floor = () => light(grid(40, 420, (u, v) => {
  const s = -4 + (END + 4.2) * v, c = path(s), x = c.x + (u - 0.5) * (s > 31 ? 11 : 7.5);
  return [x, ground(x, s, Math.abs(u - 0.5) * 2), -s, x / 1.9, s / 1.9];
}), (x, y, z) => { const m = 0.92 + fbm(x * 0.6, z * 0.6) * 0.3; return [m, m, m]; });

/** Where each lantern throws its pattern on the sand. */
export function pools() {
  return mergeGeometries(LAMPS.slice(0, -1).map((l) => {
    const g = new THREE.PlaneGeometry(3.4, 3.4, 16, 16).rotateX(-Math.PI / 2).rotateY(l.r).translate(l.p.x, 0, l.p.z), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), s = -p.getZ(i), half = s > 31 ? 5.5 : 3.75; p.setY(i, ground(x, s, Math.min(1, Math.abs(x - path(s).x) / half)) + 0.012); }
    return g;
  }))!;
}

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
  // Cut fine enough for time to have worn it, then lit like the rest of the cliff.
  const cut = new TessellateModifier(0.24, 7).modify(mergeGeometries(g)!), p = cut.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const worn = 0.03 + 0.05 * Math.max(0, 1 - v.y / 1.2);
    p.setXYZ(i, v.x + fbm(v.y * 1.9 + v.z * 3, v.x * 1.3 + 9) * worn, v.y + fbm(v.x * 1.7 + v.z * 3, v.y * 1.3 + 21) * worn, v.z + fbm(v.x * 1.6 + 3, v.y * 1.6) * worn * 2);
  }
  cut.deleteAttribute("normal");
  const face = toCreasedNormals(cut, 0.55).scale(0.9, 0.9, 0.9).translate(0, 0, -END);
  return light(face, (x, y) => { const w = weather(x * 0.8 + 15, y); return [w[0] * 0.98, w[1], w[2]]; });
}

/** The small room behind the doorway */
export function chamber() {
  const g = new THREE.BoxGeometry(2.9, 2.9, 2.6, 14, 14, 14).scale(-1, 1, 1).translate(0, 1.42, -END - 1.72), p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    n.setX(i, -n.getX(i)); n.setY(i, -n.getY(i)); n.setZ(i, -n.getZ(i));
    uv[i * 2] = (p.getX(i) + p.getZ(i)) / 1.9; uv[i * 2 + 1] = (p.getY(i) + (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : 0)) / 1.9;
  }
  // leave the side with the doorway open
  const idx = Array.from(g.index!.array), keep: number[] = [];
  for (let i = 0; i < idx.length; i += 3) if (n.getZ(idx[i]) > -0.5) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(keep); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return light(g, plain, true);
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
