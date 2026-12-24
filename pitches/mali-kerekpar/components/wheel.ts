import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** One unit is 10 cm. The axle runs along z and the brake side looks towards +z. */
export const TYRE = 3.72, RIM = 2.82, DISC = 0.8, DISC_Z = 0.44;
export const LEAN = Math.PI / 2 - 0.3; // how the fork leans
export const CAL = 0.52; // angle of the caliper on the disc

const P = (x: number, y: number) => new THREE.Vector2(x, y);
/** Turns the faces outwards when the points were listed the other way round. */
const outward = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, ix = g.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let vol = 0;
  for (let i = 0; i < ix.count; i += 3) vol += a.fromBufferAttribute(p, ix.getX(i)).dot(b.fromBufferAttribute(p, ix.getX(i + 1)).cross(c.fromBufferAttribute(p, ix.getX(i + 2))));
  if (vol >= 0) return g;
  for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, t); }
  const n = g.attributes.normal; if (n) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
};
/** Turned round the z axis. */
const turn = (pts: THREE.Vector2[], seg = 128) => outward(new THREE.LatheGeometry(pts, seg).rotateX(Math.PI / 2));
const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z);

export function tyre() {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) { const a = -2.35 + (i / 28) * 4.7; pts.push(P(3.2 + Math.cos(a) * 0.46, Math.sin(a) * 0.52)); }
  return turn(pts.reverse());
}
/** Where every tread block sits: nine low rows, every other one shifted, smaller towards the shoulder. */
export function blocks() {
  const out: THREE.Matrix4[] = [], N = 78;
  const rows: [number, number, number, number, number][] = [[0, 0, 0.125, 0.15, 0.085]];
  for (const k of [1, -1]) rows.push([k * 0.135, 0.5, 0.1, 0.12, 0.085], [k * 0.255, 0, 0.1, 0.15, 0.085], [k * 0.365, 0.5, 0.1, 0.11, 0.085], [k * 0.452, 0, 0.1, 0.16, 0.08]);
  for (const [z, shift, w, d, h] of rows) for (let i = 0; i < N; i++) {
    const a = ((i + shift) / N) * Math.PI * 2, tilt = Math.asin(THREE.MathUtils.clamp(z / 0.52, -1, 1));
    const m = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(3.2 + Math.cos(tilt) * 0.46 + h * 0.3, 0, z)).multiply(new THREE.Matrix4().makeRotationY(-tilt)).multiply(new THREE.Matrix4().makeScale(h, d, w));
    out.push(m);
  }
  return out;
}
/** One tread block with moulded, softened edges. x points away from the axle. */
export function block() {
  const s = new THREE.Shape(), k = 0.38, c = 0.16;
  s.moveTo(-k + c, -k); s.lineTo(k - c, -k); s.quadraticCurveTo(k, -k, k, -k + c); s.lineTo(k, k - c); s.quadraticCurveTo(k, k, k - c, k); s.lineTo(-k + c, k); s.quadraticCurveTo(-k, k, -k, k - c); s.lineTo(-k, -k + c); s.quadraticCurveTo(-k, -k, -k + c, -k);
  return new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
}
export const rim = () => turn([P(2.9, 0.4), P(2.93, 0.38), P(2.93, 0.33), P(2.8, 0.31), P(2.72, 0.2), P(2.66, 0.0), P(2.72, -0.2), P(2.8, -0.31), P(2.93, -0.33), P(2.93, -0.38), P(2.9, -0.4), P(2.78, -0.4), P(2.62, -0.28), P(2.54, -0.1), P(2.54, 0.1), P(2.62, 0.28), P(2.78, 0.4), P(2.9, 0.4)], 160);
/** Oval windows in the rim: the bright rim strip behind, and the machined edge around each one. */
export function dots() {
  const g: THREE.BufferGeometry[] = [], e: THREE.BufferGeometry[] = [];
  for (const side of [1, -1]) for (let i = 0; i < 32; i++) {
    const at = new THREE.Matrix4().makeRotationZ(((i + 0.5) / 32) * Math.PI * 2 + Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 2.573, side * 0.19)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 + (side > 0 ? -0.418 : 0.418)));
    g.push(new THREE.CircleGeometry(0.1, 28).scale(1.4, 0.78, 1).applyMatrix4(at));
    e.push(new THREE.TorusGeometry(0.102, 0.006, 5, 22).scale(1.4, 0.78, 1).applyMatrix4(at));
  }
  return { strip: mergeGeometries(g)!, edge: mergeGeometries(e)! };
}
export function spokes() {
  const g: THREE.BufferGeometry[] = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1, pull = i % 4 < 2 ? 1 : -1, a = (i / 32) * Math.PI * 2, b = a + pull * 1.12;
    const A = new THREE.Vector3(Math.cos(b) * 0.27, Math.sin(b) * 0.27, side * 0.31), B = new THREE.Vector3(Math.cos(a) * 2.56, Math.sin(a) * 2.56, side * 0.06);
    const d = B.clone().sub(A), L = d.length(); q.setFromUnitVectors(up, d.clone().normalize());
    g.push(new THREE.CylinderGeometry(0.0105, 0.0105, L, 8, 1, true).applyQuaternion(q).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2));
    const n = B.clone().addScaledVector(d.normalize(), -0.07); g.push(new THREE.CylinderGeometry(0.02, 0.02, 0.13, 10).applyQuaternion(q).translate(n.x, n.y, n.z));
  }
  return mergeGeometries(g.map((x) => { x.deleteAttribute("uv"); return x; }))!;
}
export const hub = () => turn([P(0.0, 0.62), P(0.13, 0.62), P(0.15, 0.6), P(0.15, 0.4), P(0.2, 0.38), P(0.31, 0.35), P(0.33, 0.33), P(0.33, 0.29), P(0.3, 0.27), P(0.15, 0.2), P(0.12, 0.1), P(0.12, -0.1), P(0.15, -0.2), P(0.3, -0.27), P(0.33, -0.29), P(0.33, -0.33), P(0.3, -0.35), P(0.15, -0.4), P(0.15, -0.6), P(0.13, -0.62), P(0, -0.62)], 48);

/** Brake disc, 160 mm: a drilled steel track carried by twelve thin curved arms. */
export function disc() {
  const pol = (a: number, r: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
  const n = 288, wave = (a: number) => Math.cos(a * 24) * 0.005, band = new THREE.Shape(), inner = new THREE.Path();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, o = pol(a, DISC + wave(a)), q = pol(-a, DISC - 0.15 + wave(a)); if (i) { band.lineTo(...o); inner.lineTo(...q); } else { band.moveTo(...o); inner.moveTo(...q); } }
  band.holes.push(inner);
  for (let k = 0; k < 32; k++) for (let j = 0; j < 3; j++) { const h = new THREE.Path(); h.absarc(...pol((k / 32) * Math.PI * 2 + j * 0.05, DISC - 0.112 + j * 0.037), j === 1 ? 0.0165 : 0.0125, 0, Math.PI * 2, true); band.holes.push(h); }
  const parts: THREE.Shape[] = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, lean = k % 2 ? 0.3 : 0.52, w = 0.0125, l: [number, number][] = [], r: [number, number][] = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, R = 0.225 + t * 0.44, x = a + lean * t * t * 0.7 + lean * 0.3 * t, g = w * (1 + 1.1 * (1 - t) ** 5 + 0.6 * t ** 8) / R; l.push(pol(x + g, R)); r.unshift(pol(x - g, R)); }
    const s = new THREE.Shape(); [...r, ...l.reverse()].reverse().forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q))); parts.push(s);
  }
  const ring = new THREE.Shape(); ring.absarc(0, 0, 0.25, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, 0.15, 0, Math.PI * 2, true); ring.holes.push(h); parts.push(ring);
  const o = (depth: number, seg: number) => ({ depth, bevelEnabled: true, bevelSize: 0.0025, bevelOffset: -0.0025, bevelThickness: 0.0025, bevelSegments: 1, curveSegments: seg });
  return mergeGeometries([new THREE.ExtrudeGeometry(band, o(0.013, 14)).translate(0, 0, -0.0065), ...parts.map((x) => new THREE.ExtrudeGeometry(x, o(0.011, 40)).translate(0, 0, -0.0055))])!;
}
/** Splined ring that locks the disc on the hub. */
export function lock() {
  const s = new THREE.Shape(), n = 120;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 0.2 + (Math.cos(a * 20) > 0 ? 0.014 : 0); if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); }
  const h = new THREE.Path(); h.absarc(0, 0, 0.13, 0, Math.PI * 2, true); s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
}

/** One fork leg, swept from the drop out up over the tyre and into the steerer. u runs around it, v along it. */
export function blade(side: number) {
  const N = 90, M = 40, L = 4.62, p: number[] = [], u: number[] = [], idx: number[] = [], sm = (x: number) => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const line = (s: number) => new THREE.Vector3(-0.1 * Math.sin(s * Math.PI * 0.85), 0.24 + s * L - 0.12 * sm((s - 0.86) / 0.14), side * (0.8 - 0.74 * sm((s - 0.8) / 0.24)));
  const X = new THREE.Vector3(), Z = new THREE.Vector3(), T = new THREE.Vector3();
  for (let j = 0; j <= N; j++) {
    const s = j / N, c = line(s); T.copy(line(Math.min(1, s + 0.004))).sub(line(Math.max(0, s - 0.004))).normalize();
    Z.set(0, 0, side).addScaledVector(T, -T.z * side).normalize(); X.crossVectors(T, Z).multiplyScalar(side).normalize();
    const cap = Math.sqrt(1 - (1 - THREE.MathUtils.clamp(s / 0.03, 0, 1)) ** 2), a = (0.12 + 0.13 * sm(s * 1.35)) * cap, b = (0.075 + 0.08 * sm(s * 1.35)) * cap;
    for (let i = 0; i <= M; i++) {
      const f = (i / M) * Math.PI * 2, x = Math.cos(f) * a, z = Math.sin(f) * b;
      p.push(c.x + X.x * x + Z.x * z, c.y + X.y * x + Z.y * z, c.z + X.z * x + Z.z * z); u.push(i / M, s);
    }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, b = a + M + 1; if (side < 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); outward(g); g.computeVertexNormals();
  const nm = g.attributes.normal; // close the shading seam where the sweep starts and ends
  for (let j = 0; j <= N; j++) { const a = j * (M + 1), b = a + M; X.fromBufferAttribute(nm, a).add(Z.fromBufferAttribute(nm, b)).normalize(); nm.setXYZ(a, X.x, X.y, X.z); nm.setXYZ(b, X.x, X.y, X.z); }
  return g.rotateZ(LEAN - Math.PI / 2);
}
const lean = (g: THREE.BufferGeometry) => g.rotateZ(LEAN - Math.PI / 2);
const upright = (pts: THREE.Vector2[], seg = 64) => turn(pts, seg).rotateX(-Math.PI / 2);
/** Painted collar under the headset, the headset cup and the frame's head tube. */
export const crown = () => lean(upright([P(0, 4.56), P(0.2, 4.56), P(0.235, 4.62), P(0.235, 4.86), P(0.2, 4.9), P(0, 4.9)]));
export const cup = () => lean(upright([P(0, 4.9), P(0.27, 4.9), P(0.285, 4.92), P(0.285, 4.98), P(0.27, 5.0), P(0.255, 5.01), P(0.255, 5.04), P(0.275, 5.05), P(0.275, 5.12), P(0, 5.12)]));
export const steerer = () => lean(upright([P(0, 5.12), P(0.255, 5.12), P(0.265, 5.14), P(0.265, 7.6), P(0, 7.6)]));
/** Drop out plate, lock nut, and the quick release: a lever on the brake side, a nut on the other. */
export function dropout(side: number) {
  const s = new THREE.Shape(); s.moveTo(-0.115, 0.62); s.quadraticCurveTo(-0.12, 0.3, -0.165, 0.06); s.absarc(0, 0, 0.175, Math.PI * 0.89, Math.PI * 2.11, false); s.quadraticCurveTo(0.12, 0.3, 0.09, 0.62); s.closePath();
  const plate = lean(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelOffset: -0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 32 })).translate(0, 0, side > 0 ? 0.775 : -0.825);
  const nut = turn([P(0, 0.0), P(0.15, 0), P(0.15, 0.02), P(0.125, 0.03), P(0.12, 0.09), P(0.105, 0.105), P(0.035, 0.105), P(0.03, 0.095), P(0, 0.095)], 48); if (side < 0) nut.rotateX(Math.PI);
  return { plate, nut: put(nut, 0, 0, side * 0.84) };
}
/** Quick release lever, lying up along the leg. */
export function lever() {
  const N = 40, M = 20, p: number[] = [], idx: number[] = [], C = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, -0.1, 0.985), new THREE.Vector3(0.05, 0.06, 1.0), new THREE.Vector3(0.12, 0.3, 1.03), new THREE.Vector3(0.21, 0.58, 1.045), new THREE.Vector3(0.27, 0.78, 1.01)]);
  const T = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3();
  for (let j = 0; j <= N; j++) {
    const t = j / N, c = C.getPoint(t); C.getTangent(t, T); Z.set(0, 0, 1).addScaledVector(T, -T.z).normalize(); X.crossVectors(T, Z);
    const e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 9)), w = (0.075 - 0.035 * Math.sin(Math.min(1, t * 2.2) * Math.PI) + 0.012 * t) * e, h = 0.026 * e;
    for (let i = 0; i <= M; i++) { const f = (i / M) * Math.PI * 2, x = Math.cos(f) * w, z = Math.sign(Math.sin(f)) * Math.abs(Math.sin(f)) ** 0.7 * h; p.push(c.x + X.x * x + Z.x * z, c.y + X.y * x + Z.y * z, c.z + X.z * x + Z.z * z); }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); outward(g); g.computeVertexNormals();
  const cam = new THREE.CylinderGeometry(0.075, 0.075, 0.17, 32).rotateZ(Math.PI / 2).translate(0.02, 0, 0.965); cam.deleteAttribute("uv");
  return mergeGeometries([g, cam])!;
}
/* The caliper is drawn in its own frame: x along the disc, y away from the axle, z across. */
const shell = () => { const s = new THREE.Shape(); s.moveTo(-0.36, -0.13); s.quadraticCurveTo(-0.34, -0.2, -0.25, -0.2); s.quadraticCurveTo(0, -0.125, 0.25, -0.2); s.quadraticCurveTo(0.34, -0.2, 0.36, -0.13); s.lineTo(0.385, 0.03); s.quadraticCurveTo(0.385, 0.12, 0.3, 0.14); s.quadraticCurveTo(0.21, 0.16, 0.18, 0.21); s.quadraticCurveTo(0.16, 0.245, 0.11, 0.245); s.lineTo(-0.11, 0.245); s.quadraticCurveTo(-0.16, 0.245, -0.18, 0.21); s.quadraticCurveTo(-0.21, 0.16, -0.3, 0.14); s.quadraticCurveTo(-0.385, 0.12, -0.385, 0.03); s.closePath(); return s; };
export function half(side: number) {
  const s = shell(), w = new THREE.Path(); w.moveTo(-0.1, 0.135); w.lineTo(-0.1, 0.2); w.lineTo(0.1, 0.2); w.lineTo(0.1, 0.135); w.closePath(); s.holes.push(w);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.112, bevelEnabled: true, bevelSize: 0.034, bevelOffset: -0.034, bevelThickness: 0.034, bevelSegments: 6, curveSegments: 18 });
  g.translate(0, 0, 0.057); if (side < 0) g.rotateY(Math.PI);
  return g;
}
/** Piston cap on the outside of each half: a raised collar, and a screwed cap with two pin holes. */
export function boss(side: number) {
  const place = (g: THREE.BufferGeometry) => { if (side < 0) g.rotateX(Math.PI); return g.translate(0, -0.035, side * 0.2); };
  const collar = turn([P(0.165, -0.03), P(0.158, 0.012), P(0.146, 0.026), P(0.132, 0.028), P(0.128, 0.022), P(0.128, -0.03), P(0.165, -0.03)], 64);
  const c = new THREE.Shape(); c.absarc(0, 0, 0.122, 0, Math.PI * 2, false); for (const x of [-0.07, 0.07]) { const h = new THREE.Path(); h.absarc(x, 0, 0.014, 0, Math.PI * 2, true); c.holes.push(h); }
  return { collar: place(collar), cap: place(new THREE.ExtrudeGeometry(c, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelOffset: -0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 48 }).translate(0, 0, -0.018)) };
}
export function pad() {
  const s = new THREE.Shape(); s.moveTo(-0.15, -0.15); s.quadraticCurveTo(0, -0.1, 0.15, -0.15); s.lineTo(0.16, 0.06); s.lineTo(-0.16, 0.06); s.closePath();
  const b = new THREE.Shape(); b.moveTo(-0.17, -0.165); b.quadraticCurveTo(0, -0.115, 0.17, -0.165); b.lineTo(0.18, 0.08); b.lineTo(0.05, 0.1); b.lineTo(0.045, 0.23); b.lineTo(-0.045, 0.23); b.lineTo(-0.05, 0.1); b.lineTo(-0.18, 0.08); b.closePath();
  const h = new THREE.Path(); h.absarc(0, 0.185, 0.018, 0, Math.PI * 2, true); b.holes.push(h);
  return { lining: new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), plate: new THREE.ExtrudeGeometry(b, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }).translate(0, 0, 0.038) };
}
export const piston = () => turn([P(0.0, 0.0), P(0.06, 0), P(0.065, 0.012), P(0.08, 0.012), P(0.095, 0), P(0.1, 0.006), P(0.1, 0.11), P(0, 0.11)], 48);
export const seal = () => new THREE.TorusGeometry(0.104, 0.011, 12, 48);
export function bolt() {
  const head = new THREE.Shape(); head.absarc(0, 0, 0.042, 0, Math.PI * 2, false); const hex = new THREE.Path(); for (let i = 0; i <= 6; i++) { const a = -(i / 6) * Math.PI * 2; if (i) hex.lineTo(Math.cos(a) * 0.023, Math.sin(a) * 0.023); else hex.moveTo(0.023, 0); } head.holes.push(hex);
  return mergeGeometries([new THREE.ExtrudeGeometry(head, { depth: 0.045, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 20 }), new THREE.CircleGeometry(0.03, 16).translate(0, 0, 0.008), new THREE.CylinderGeometry(0.024, 0.024, 0.4, 16).rotateX(Math.PI / 2).translate(0, 0, -0.2)].map((g) => (g.index ? g.toNonIndexed() : g)))!;
}
export function hose() {
  const c = (a: number, r: number) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
  const e = c(CAL, 0.98), d = new THREE.Vector3(Math.cos(LEAN), Math.sin(LEAN), 0), back = new THREE.Vector3(Math.sin(LEAN), -Math.cos(LEAN), 0);
  const on = (s: number, k: number, z: number) => d.clone().multiplyScalar(s).addScaledVector(back, k).setZ(z);
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e.clone().setZ(0.62), e.clone().add(new THREE.Vector3(0.12, 0.28, 0)).setZ(0.72), on(1.9, 0.42, 0.92), on(2.6, 0.31, 0.94), on(3.6, 0.32, 0.92), on(4.6, 0.46, 0.7), on(5.6, 0.5, 0.45), on(7, 0.5, 0.3)]), 90, 0.028, 10);
}
/** Compression nut and rubber sleeve where the hose enters the brake. */
export function sleeve() {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.05, 0.28, 0.06).normalize()), at = (g: THREE.BufferGeometry, y: number) => g.translate(0, y, 0).applyQuaternion(q).translate(Math.cos(CAL) * 0.95, Math.sin(CAL) * 0.95, 0.6);
  return { nut: at(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 6), 0.02), boot: at(new THREE.CylinderGeometry(0.03, 0.043, 0.2, 20), 0.15) };
}
