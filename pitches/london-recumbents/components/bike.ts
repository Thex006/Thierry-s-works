import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type P3 = [number, number, number];
const V = (p: P3) => new THREE.Vector3(...p);
const clean = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; };
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map(clean))!;

const tube = (pts: P3[], r: number, seg = pts.length * 9, tension = 0.35) => {
  const c = new THREE.CatmullRomCurve3(pts.map(V), false, "catmullrom", tension);
  const caps = [pts[0], pts[pts.length - 1]].map((p) => new THREE.SphereGeometry(r, 10, 8).translate(...p));
  return merge([new THREE.TubeGeometry(c, seg, r, 10), ...caps]);
};
const rod = (a: P3, b: P3, r: number, sides = 10) => {
  const d = V(b).sub(V(a));
  const g = new THREE.CylinderGeometry(r, r, d.length(), sides);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = V(a).add(V(b)).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
};
/** Short cylinder lying along z, like an axle, hub or disc. */
const disc = (x: number, y: number, z: number, r: number, w: number, sides = 32) => new THREE.CylinderGeometry(r, r, w, sides).rotateX(Math.PI / 2).translate(x, y, z);

export type Spec = { front: number; rear: number; tyre: number; long: number; tall: number; back: number; track: number; wheels: "mag" | "disc"; spokes: boolean };
export const SPECS: Record<"mini" | "banana" | "adult", Spec> = {
  mini: { front: 0.9, rear: 0.94, tyre: 0.11, long: 1, tall: 1, back: 1.05, track: 0.92, wheels: "mag", spokes: false },
  banana: { front: 0.95, rear: 0.97, tyre: 0.11, long: 1, tall: 1, back: 1, track: 1, wheels: "mag", spokes: true },
  adult: { front: 0.7, rear: 0.8, tyre: 0.19, long: 1.33, tall: 0.84, back: 0.78, track: 1.12, wheels: "disc", spokes: true },
};

function tyre(R: number, t: number) {
  const g = new THREE.TorusGeometry(R - t, t, 14, 72);
  return g.scale(1, 1, t > 0.15 ? 1.15 : 1);
}
/** Five spoke moulded wheel, as on the real Banana bikes. */
function mag(R: number) {
  const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2, false);
  const r1 = 0.27, r2 = R - 0.1;
  for (let i = 0; i < 5; i++) {
    const mid = (i / 5) * Math.PI * 2 + 0.3;
    const h = new THREE.Path();
    const a1 = 0.27, a2 = 0.5, n = 14;
    const pt = (r: number, a: number, first = false) => { const x = Math.cos(mid + a) * r, y = Math.sin(mid + a) * r; if (first) h.moveTo(x, y); else h.lineTo(x, y); };
    pt(r1 + 0.06, -a1, true);
    for (let k = 0; k <= n; k++) pt(r2 - 0.06 * (Math.abs(k / n - 0.5) * 2) ** 8, -a2 + (a2 * 2 * k) / n);
    for (let k = 0; k <= 6; k++) pt(r1 + 0.05 * (Math.abs(k / 6 - 0.5) * 2) ** 2, a1 - (a1 * 2 * k) / 6);
    s.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.035);
  const lip = new THREE.LatheGeometry([[R - 0.03, -0.1], [R + 0.015, -0.1], [R + 0.015, 0.1], [R - 0.03, 0.1], [R - 0.05, 0.05], [R - 0.05, -0.05], [R - 0.03, -0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 60).rotateX(Math.PI / 2);
  return merge([g, lip]);
}
function plate(R: number) {
  const pts = [[0.1, 0.09], [0.24, 0.09], [0.28, 0.05], [R - 0.14, 0.02], [R - 0.08, 0.08], [R + 0.01, 0.12], [R + 0.01, -0.12], [R - 0.08, -0.08], [0.28, -0.05], [0.1, -0.09]];
  const g: THREE.BufferGeometry[] = [new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56).rotateX(Math.PI / 2)];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const z of [0.055, -0.055]) g.push(new THREE.BoxGeometry(R - 0.42, 0.035, 0.05).translate((R + 0.16) / 2, 0, z).rotateZ(a)); }
  return merge(g);
}
function spoked(R: number) {
  const g: THREE.BufferGeometry[] = [new THREE.LatheGeometry([[R - 0.045, -0.055], [R + 0.01, -0.06], [R + 0.01, 0.06], [R - 0.045, 0.055], [R - 0.07, 0], [R - 0.045, -0.055]].map(([x, y]) => new THREE.Vector2(x, y)), 64).rotateX(Math.PI / 2)];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, b = a + (i % 4 < 2 ? 0.5 : -0.5), z = i % 2 ? 0.1 : -0.1;
    g.push(rod([Math.cos(b) * 0.09, Math.sin(b) * 0.09, z], [Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05), 0], 0.0075, 5));
  }
  g.push(disc(0, 0, 0, 0.07, 0.26, 20));
  return merge(g);
}

/** Builds one trike, traced from the hire fleet photos. The rear axle is at x = 0 and it faces +x. */
export function buildBike(s: Spec) {
  const fx = (x: number) => (x > 0 ? x * s.long : x);
  const P = (x: number, y: number, z: number): P3 => [fx(x), y * s.tall, z];
  const ry = s.rear, fy = s.front;
  const AX = fx(3.12);
  const paint: THREE.BufferGeometry[] = [], black: THREE.BufferGeometry[] = [], metal: THREE.BufferGeometry[] = [], guard: THREE.BufferGeometry[] = [];

  // rear axle, and the two rails that run forward and wrap the front wheel
  paint.push(rod([0, ry, -s.track + 0.12], [0, ry, s.track - 0.12], 0.055));
  for (const z of [-1, 1]) {
    paint.push(tube([[0, ry, 0.42 * z], P(0.7, 0.86, 0.4 * z), P(1.7, 0.84, 0.34 * z), P(2.25, 0.93, 0.24 * z), [AX, fy, 0.22 * z]], 0.05));
    paint.push(rod([0, ry, 0.42 * z], P(0.35, 0.6, 0.36 * z), 0.045));
    paint.push(tube([P(0.35, 0.6, 0.36 * z), P(1.1, 0.56, 0.36 * z), P(1.75, 0.6, 0.3 * z), P(2.0, 0.84, 0.29 * z)], 0.045));
    // back frame and its brace
    paint.push(tube([P(0.28, 0.88, 0.37 * z), P(0.05, 1.7 * s.back, 0.37 * z), P(-0.28, 2.6 * s.back, 0.36 * z), P(-0.55, 3.25 * s.back, 0.3 * z), P(-0.64, 3.45 * s.back, 0.14 * z), P(-0.65, 3.48 * s.back, 0)], 0.055, 44));
    paint.push(tube([[0, ry, 0.36 * z], P(-0.3, 1.45 * s.back, 0.36 * z), P(-0.36, 2.1 * s.back, 0.36 * z), P(-0.22, 2.42 * s.back, 0.36 * z)], 0.042));
    // arm rail over the rear wheel
    const arc: P3[] = []; const rr = s.rear + 0.3;
    for (let k = 0; k <= 12; k++) { const a = 2.5 - (k / 12) * 2.5; arc.push([Math.cos(a) * rr + 0.14, ry + Math.sin(a) * rr, 0.6 * z]); }
    paint.push(tube(arc, 0.022, 60), rod(arc[9], P(0.7, 0.86, 0.4 * z), 0.02, 6), rod(arc[2], P(-0.34, 1.75 * s.back, 0.36 * z), 0.02, 6));
    // hand grips
    paint.push(rod(P(1.42, 0.66, 0.4 * z), P(1.62, 1.02, 0.5 * z), 0.04));
    black.push(tube([P(1.6, 0.99, 0.5 * z), P(1.78, 1.24, 0.52 * z), P(1.96, 1.5, 0.52 * z)], 0.068, 16));
  }
  paint.push(rod(P(-0.3, 1.45 * s.back, -0.36), P(-0.3, 1.45 * s.back, 0.36), 0.035), rod(P(1.75, 0.6, -0.3), P(1.75, 0.6, 0.3), 0.045));

  // front hoop, wheel arch and pedal bumper
  const bx = AX + 1.02, by = fy + 0.62;
  for (const z of [-1, 1]) {
    paint.push(tube([P(2.05, 0.92, 0.27 * z), [AX - 0.92, fy + 0.62, 0.2 * z], [AX - 0.5, fy + 1.12, 0.17 * z], [AX, fy + 1.28, 0.16 * z], [AX + 0.3, fy + 1.27, 0.16 * z]], 0.024, 40));
    paint.push(rod([AX - 0.2, fy + 1.25, 0.165 * z], [AX - 0.08, fy, 0.22 * z], 0.024, 8));
    paint.push(tube([[AX + 0.2, fy + 1.27, 0.16 * z], [AX + 0.8, fy + 1.2, 0.17 * z], [AX + 1.3, fy + 1.08, 0.17 * z], [AX + 1.58, fy + 0.8, 0.17 * z], [AX + 1.55, fy + 0.46, 0.17 * z], [AX + 1.2, fy + 0.22, 0.17 * z]], 0.045, 44));
  }
  // chain guard: a flat plate rounded at both ends
  const gs = new THREE.Shape();
  const ang = Math.atan2(by - fy, bx - AX), r0 = 0.27, r1 = 0.36;
  gs.absarc(AX, fy, r0, ang + Math.PI / 2, ang - Math.PI / 2 + Math.PI * 2, false);
  gs.absarc(bx, by, r1, ang - Math.PI / 2, ang + Math.PI / 2, false);
  gs.closePath();
  guard.push(new THREE.ExtrudeGeometry(gs, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, 0.27));
  black.push(disc(bx, by, 0.4, 0.17, 0.05), disc(AX, fy, 0.38, 0.06, 0.06, 16));
  paint.push(rod([AX, fy, -0.22], [bx, by, -0.17], 0.04), disc(bx, by, 0.05, 0.075, 0.5, 20));

  // slung seat: one curved sheet from the shoulders to the thighs
  const line = new THREE.CatmullRomCurve3([P(-0.42, 2.95 * s.back, 0), P(-0.14, 2.2 * s.back, 0), P(0.12, 1.5 * s.back, 0), P(0.42, 1.02, 0), P(0.95, 0.88, 0), P(1.5, 0.96, 0), P(1.9, 1.06, 0)].map(V));
  const N = 40, M = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let side = 0; side < 2; side++) for (let i = 0; i <= N; i++) {
    const c = line.getPoint(i / N), hw = i / N > 0.8 ? 0.33 - (i / N - 0.8) * 0.7 : 0.33;
    for (let j = 0; j <= M; j++) {
      const w = (j / M) * 2 - 1;
      pos.push(c.x, c.y - (1 - w * w) * 0.05 - side * 0.03, w * hw);
      uv.push(i / 2.2, j / 2.2);
    }
  }
  const row = M + 1, half = (N + 1) * row;
  for (let side = 0; side < 2; side++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = side * half + i * row + j;
    if (side) idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); else idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
  }
  const seat = new THREE.BufferGeometry();
  seat.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  seat.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  seat.setIndex(idx); seat.computeVertexNormals();

  // cranks
  const cr = 0.46;
  const crank = merge([rod([0, 0, 0.45], [cr, 0, 0.47], 0.035), rod([0, 0, -0.32], [-cr, 0, -0.34], 0.035), disc(0, 0, 0.06, 0.04, 0.82, 12)]);
  const pedal = new THREE.BoxGeometry(0.24, 0.09, 0.28);
  for (const [x, z] of [[-1, 0], [1, 0]] as const) metal.push(disc(0, ry, x * (s.track + 0.14) + z, 0.045, 0.04, 6));

  const Rr = s.rear - s.tyre * 1.75, Rf = s.front - s.tyre * 1.75;
  const bolts: THREE.BufferGeometry[] = [disc(0, 0, 0, 0.17, 0.2, 28), disc(0, 0, 0, 0.09, 0.3, 24)];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (const z of [0.11, -0.11]) bolts.push(disc(Math.cos(a) * 0.125, Math.sin(a) * 0.125, z, 0.02, 0.03, 6)); }
  return {
    axle: AX, bx, by, cr,
    paint: merge(paint), guard: merge(guard), black: merge(black), metal: merge(metal), seat, crank, pedal,
    rearTyre: tyre(s.rear, s.tyre), rearRim: s.wheels === "mag" ? mag(Rr) : plate(Rr), hub: merge(bolts),
    frontTyre: tyre(s.front, s.tyre * 0.95), frontRim: s.spokes ? spoked(Rf) : mag(Rf),
  };
}
