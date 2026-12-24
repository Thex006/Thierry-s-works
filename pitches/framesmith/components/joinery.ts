import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Profile } from "@/lib/content";

/** One unit is 10 cm. Every rail runs along x, with the picture below it and the wall behind. */

/** How far one repeat of the wood texture covers. */
const GRAIN = 5.2;

/**
 * One length of moulding. `a` and `b` say how each end is cut: 1 is a 45 degree mitre, 0 is square.
 * Square ends get a face, so a sample shows the shape of the wood.
 */
export function rail(profile: Profile, len: number, a = 1, b = 1, shift = 0) {
  const p: number[] = [], n: number[] = [], u: number[] = [], idx: number[] = [], N = profile.length;
  const dir = profile.map(([x, z], i) => { const [X, Z] = profile[(i + 1) % N], l = Math.hypot(X - x, Z - z) || 1; return { nx: -(Z - z) / l, nz: (X - x) / l, l }; });
  let run = 0;
  for (let i = 0; i < N; i++) {
    const [x0, z0] = profile[i], [x1, z1] = profile[(i + 1) % N], d = dir[i], before = dir[(i + N - 1) % N], after = dir[(i + 1) % N];
    const blend = (o: typeof d) => (o.nx * d.nx + o.nz * d.nz > 0.72 ? [o.nx + d.nx, o.nz + d.nz] : [d.nx, d.nz]).map((v, _, s) => v / Math.hypot(s[0], s[1]));
    const s = blend(before), e = blend(after), k = p.length / 3;
    for (const [x, z, m, v] of [[x0, z0, s, run], [x1, z1, e, run + d.l]] as [number, number, number[], number][]) for (const [side, cut] of [[-1, a], [1, b]]) {
      const at = side * (len / 2 + x * cut);
      p.push(at, x, z); n.push(0, m[0], m[1]); u.push(v / GRAIN + shift, at / GRAIN + shift * 1.7);
    }
    idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    run += d.l;
  }
  const shape = profile.map(([x, z]) => new THREE.Vector2(x, z)), tris = THREE.ShapeUtils.triangulateShape(shape, []);
  for (const [side, cut] of [[-1, a], [1, b]]) if (!cut) {
    const k = p.length / 3;
    for (const [x, z] of profile) { p.push((side * len) / 2, x, z); n.push(side, 0, 0); u.push(x / GRAIN + shift, z / GRAIN); }
    for (const [i, j, l] of tris) { if (side > 0) idx.push(k + i, k + j, k + l); else idx.push(k + i, k + l, k + j); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx);
  return outward(g);
}
/** The profile is listed one way round for every shape, so check one face and flip them all if needed. */
function outward(g: THREE.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal, ix = g.index!, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Vector3();
  for (let i = 0; i < ix.count; i += 3) {
    const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
    A.fromBufferAttribute(p, a); B.fromBufferAttribute(p, b).sub(A); C.fromBufferAttribute(p, c).sub(A); M.fromBufferAttribute(n, a);
    if (B.cross(C).dot(M) < 0) { ix.setX(i, b); ix.setX(i + 1, a); }
  }
  return g;
}

/** Four rails joined around an opening of w by h, all turned so the picture sits in the middle. */
export function moulding(profile: Profile, w: number, h: number) {
  const g: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) { const across = i % 2 === 0; g.push(rail(profile, across ? w : h, 1, 1, i * 0.37).translate(0, (across ? h : w) / 2, 0).rotateZ((i * Math.PI) / 2)); }
  return mergeGeometries(g)!;
}
/** Hairline shadow where the mitred ends meet. */
export function joints(profile: Profile, w: number, h: number) {
  const g: THREE.BufferGeometry[] = [];
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const pts = profile.filter(([, z], i) => z > 0.15 && i < profile.length - 2), pos: number[] = [], idx: number[] = [], t = 0.0035;
    pts.forEach(([x, z], i) => { const X = sx * (w / 2 + x), Y = sy * (h / 2 + x); pos.push(X - t * sx, Y + t * sy, z + 0.0015, X + t * sx, Y - t * sy, z + 0.0015); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); g.push(b);
  }
  return mergeGeometries(g)!;
}
/** A chevron corner sample, point up, with square sawn ends. */
export function sample(profile: Profile, arm: number) {
  const top = rail(profile, arm, 0, 1, 0.21).translate(-arm / 2, 0, 0), side = rail(profile, arm, 1, 0, 0.63).translate(arm / 2, 0, 0).rotateZ(-Math.PI / 2);
  return mergeGeometries([top, side])!.rotateZ(Math.PI / 4);
}
/** Mount board: a front face with a window cut out of it, and the bevel that shows its white core. */
export function mount(W: number, H: number, w: number, h: number) {
  const s = new THREE.Shape([new THREE.Vector2(-W / 2, -H / 2), new THREE.Vector2(W / 2, -H / 2), new THREE.Vector2(W / 2, H / 2), new THREE.Vector2(-W / 2, H / 2)]);
  const b = 0.028, o = [[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2]];
  s.holes.push(new THREE.Path(o.map(([x, y]) => new THREE.Vector2(x + Math.sign(x) * b, y + Math.sign(y) * b))));
  const board = new THREE.ShapeGeometry(s), pos: number[] = [], idx: number[] = [];
  o.forEach(([x, y], i) => { const [X, Y] = o[(i + 1) % 4], k = i * 4; pos.push(x, y, -b, X, Y, -b, x + Math.sign(x) * b, y + Math.sign(y) * b, 0, X + Math.sign(X) * b, Y + Math.sign(Y) * b, 0); idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); });
  const bevel = new THREE.BufferGeometry(); bevel.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); bevel.setIndex(idx); bevel.computeVertexNormals();
  return { board, bevel };
}
/** The window the sun comes through: a dark wall with six panes cut out. Only its shadow is seen. */
export function sash() {
  const s = new THREE.Shape([new THREE.Vector2(-60, -40), new THREE.Vector2(60, -40), new THREE.Vector2(60, 40), new THREE.Vector2(-60, 40)]);
  for (const at of [0, 16.6]) for (let x = 0; x < 2; x++) for (let y = 0; y < 3; y++) { const l = at - 2.2 + x * 2.3, b = -3.1 + y * 2.15; s.holes.push(new THREE.Path([new THREE.Vector2(l, b), new THREE.Vector2(l, b + 2), new THREE.Vector2(l + 2.12, b + 2), new THREE.Vector2(l + 2.12, b)])); }
  return new THREE.ShapeGeometry(s);
}
