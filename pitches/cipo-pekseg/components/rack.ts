import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { BreadId } from "@/lib/content";

/** One unit is 10 cm, so every loaf keeps the size it was scanned at. Offsets point into breads.bin: the last two are a light version for far away. */
const TABLE: [BreadId, number, number, number, number, number, number, number, number][] = [["cipo", 1470, 7800, 0, 17640, 23520, 29400, 1260, 45000], ["rozs", 1405, 7800, 47520, 64380, 70000, 75620, 1260, 91220], ["vekni", 826, 4494, 93740, 103652, 106956, 110260, 1260, 119248], ["magvas", 1496, 4494, 121768, 139720, 145704, 151688, 1254, 160676], ["tok", 1010, 5100, 163184, 175304, 179344, 183384, 1260, 193584], ["bagel", 941, 4500, 196104, 207396, 211160, 214924, 1260, 223924], ["bagett", 1058, 4500, 226444, 239140, 243372, 247604, 1254, 256604], ["vizes", 791, 3900, 259112, 268604, 271768, 274932, 1260, 282732], ["taska", 768, 3900, 285252, 294468, 297540, 300612, 1260, 308412], ["mak", 276, 1500, 310932, 314244, 315348, 316452, 1260, 319452], ["croissant", 1031, 5970, 321972, 334344, 338468, 342592, 1260, 354532]];
export const BREADS = TABLE.map((t) => t[0]);
export type Loaf = { near: THREE.BufferGeometry; far: THREE.BufferGeometry };
export function unpack(buf: ArrayBuffer) {
  return Object.fromEntries(TABLE.map(([id, v, i, p, n, u, x, fi, fx]) => {
    const near = new THREE.BufferGeometry(), far = new THREE.BufferGeometry();
    near.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p, v * 3), 3));
    near.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(buf, n, v * 4), 4, true));
    near.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(buf, u, v * 2), 2, true));
    for (const k of ["position", "normal", "uv"]) far.setAttribute(k, near.getAttribute(k));
    near.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, x, i), 1)); far.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, fx, fi), 1));
    for (const g of [near, far]) { g.computeBoundingBox(); g.computeBoundingSphere(); }
    return [id, { near, far }];
  })) as Record<BreadId, Loaf>;
}

export const RACK = { w: 6.5, d: 4.3, top: 16.3 };
export const TRAY = { w: 6, d: 4 };
/** Tray heights from the top down, and what lies on each one: bread, across, deep, size, quarter turn. */
type Row = [BreadId, number, number, number, number];
const LOAD: [number, Row][] = [
  [15.7, ["cipo", 3, 2, 1.72, 0]], [13.4, ["rozs", 3, 1, 1, 1]], [11.35, ["tok", 5, 3, 0.86, 0]], [9.5, ["mak", 5, 4, 0.92, 0]],
  [7.6, ["croissant", 5, 2, 0.94, 1]], [5.7, ["taska", 5, 3, 0.92, 0]], [3.9, ["bagett", 6, 2, 1.18, 1]], [2.1, ["vizes", 4, 4, 0.9, 0]],
];
const SECOND: [number, Row][] = [
  [15.7, ["bagett", 6, 2, 1.15, 1]], [13.4, ["bagel", 4, 3, 1, 0]], [11.35, ["vekni", 4, 3, 0.95, 0]], [9.5, ["vizes", 4, 4, 0.92, 0]],
  [7.6, ["magvas", 6, 5, 1.12, 0]], [5.7, ["cipo", 4, 3, 1.15, 0]], [3.9, ["tok", 5, 3, 0.86, 0]], [2.1, ["mak", 5, 4, 0.92, 0]],
];
export const RACKS: { at: [number, number, number]; turn: number; load: [number, Row][] }[] = [{ at: [0, 0, 0], turn: 0, load: LOAD }, { at: [8.4, 0, -0.7], turn: -0.13, load: SECOND }];

/** The same numbers every time, so the 3D view and its still pictures match. */
export function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

export type Spot = { m: THREE.Matrix4; shade: number; tint: number; size: [number, number] };
/** One batch per tray, so trays outside the picture cost nothing. */
export function loaves(sizes: Record<BreadId, THREE.Vector3>) {
  const r = rng(20001984), all: { id: BreadId; spots: Spot[] }[] = [], q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), base = new THREE.Matrix4();
  for (const k of RACKS) {
    base.makeRotationY(k.turn).setPosition(...k.at);
    for (const [y, [id, nx, nz, size, turn]] of k.load) { const spots: Spot[] = []; all.push({ id, spots }); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const gx = (TRAY.w - 0.5) / nx, gz = (TRAY.d - 0.5) / nz, f = size * (0.96 + r() * 0.08);
      p.set((i - (nx - 1) / 2) * gx + (r() - 0.5) * 0.12, y + 0.045, (j - (nz - 1) / 2) * gz + (r() - 0.5) * 0.12);
      e.set((r() - 0.5) * 0.04, (turn * Math.PI) / 2 + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.3, (r() - 0.5) * 0.04);
      const m = new THREE.Matrix4().compose(p, q.setFromEuler(e), s.set(f, f, f)).premultiply(base), b = sizes[id];
      // Loaves at the back of a full rack get less light than the ones by the edge.
      const open = Math.min(1, 0.62 + 0.38 * ((p.z + TRAY.d / 2) / TRAY.d)) * (y > 15 ? 1 : 0.9 + 0.1 * Math.abs(p.x) / 3);
      spots.push({ m, shade: y > 15 ? 1 : open, tint: r(), size: [b.x * f, b.z * f] });
    } }
  }
  return all;
}

/** A pressed baking sheet: rounded corners, sloped rim, rolled lip. */
export function trayGeo() {
  const N = 9, loops: [number, number][] = [[-0.16, 0], [-0.05, 0.02], [0, 0.07], [0.05, 0.19], [0.075, 0.225], [0.11, 0.235], [0.135, 0.215], [0.14, 0.18], [0.12, 0.16]];
  const pos: number[] = [0, 0, 0], uv: number[] = [0.5, 0.5], idx: number[] = [], per = N * 4;
  for (const [o, y] of loops) {
    const w = TRAY.w / 2 - 0.14 + o, d = TRAY.d / 2 - 0.14 + o, rad = 0.34 + o;
    for (let c = 0; c < 4; c++) for (let i = 0; i < N; i++) {
      const a = (c + i / (N - 1)) * (Math.PI / 2), cx = (c === 0 || c === 3 ? 1 : -1) * (w - rad), cz = (c < 2 ? 1 : -1) * (d - rad), x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
      pos.push(x, y, z); uv.push(x / 6 + 0.5, z / 6 + 0.5);
    }
  }
  for (let i = 0; i < per; i++) idx.push(0, 1 + ((i + 1) % per), 1 + i);
  for (let l = 0; l < loops.length - 1; l++) for (let i = 0; i < per; i++) { const a = 1 + l * per + i, b = 1 + l * per + ((i + 1) % per); idx.push(a, b, a + per, b, b + per, a + per); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Baking paper that never lies quite flat. */
export function paperGeo() {
  const g = new THREE.PlaneGeometry(TRAY.w - 0.42, TRAY.d - 0.42, 30, 20).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), edge = Math.max(0, Math.abs(x) / 2.8 - 0.9) * 0.6 + Math.max(0, Math.abs(z) / 1.8 - 0.88) * 0.5;
    p.setY(i, 0.022 + edge * (0.7 + 0.5 * Math.sin(x * 2.3 + z)) + 0.008 * Math.sin(x * 3.1 + z * 1.7) + 0.006 * Math.sin(z * 5.3 - x * 1.3));
  }
  g.computeVertexNormals();
  return g;
}

/** The welded frame of the rack: four posts, runners for the trays, cross bars. */
export function frameGeo(levels: number[]) {
  const parts: THREE.BufferGeometry[] = [], { w, d, top } = RACK;
  const bar = (x: number, y: number, z: number, a: number, b: number, c: number, r = 0.045) => { const g = new RoundedBoxGeometry(a, b, c, 2, Math.min(r, a / 2.2, b / 2.2, c / 2.2)), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i) + x) * 0.6, (p.getY(i) + p.getZ(i)) * 0.18); parts.push(g.translate(x, y, z)); };
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) bar(x, top / 2 + 0.6, z, 0.26, top - 1.2, 0.26);
  for (const y of [1.3, top]) { for (const z of [-d / 2, d / 2]) if (!(y === top && z > 0)) bar(0, y, z, w - 0.2, 0.24, 0.24); for (const x of [-w / 2, w / 2]) bar(x, y, 0, 0.24, 0.24, d - 0.2); }
  for (const y of levels) for (const s of [-1, 1]) { bar(s * (w / 2 - 0.15), y - 0.02, 0, 0.05, 0.26, d - 0.1, 0.02); bar(s * (w / 2 - 0.27), y - 0.14, 0, 0.26, 0.05, d - 0.1, 0.02); }
  return mergeGeometries(parts)!;
}
export function wheelGeo() {
  const tyre = new THREE.LatheGeometry([[0.2, -0.16], [0.5, -0.16], [0.58, -0.12], [0.62, -0.05], [0.62, 0.05], [0.58, 0.12], [0.5, 0.16], [0.2, 0.16]].map(([x, y]) => new THREE.Vector2(x, y)), 28).rotateZ(Math.PI / 2);
  const fork = [new RoundedBoxGeometry(0.05, 0.75, 0.42, 1, 0.02).translate(-0.24, 0.35, 0.05), new RoundedBoxGeometry(0.05, 0.75, 0.42, 1, 0.02).translate(0.24, 0.35, 0.05), new RoundedBoxGeometry(0.56, 0.06, 0.56, 1, 0.02).translate(0, 0.72, 0.05), new THREE.CylinderGeometry(0.09, 0.09, 0.6, 12).rotateZ(Math.PI / 2)];
  return { tyre, fork: mergeGeometries(fork.map((g) => (g.index ? g.toNonIndexed() : g)))! };
}
