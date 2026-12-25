import * as THREE from "three";
import { AIR } from "./glsl";
import { along, between, lin, mix, part, studio, val, type Film, type Kit, type Look } from "./reel";

/* The film: a jacket with a tear that shows its bright lining. The needle closes the tear, a zip is ridden like a railway,
   a trouser leg is cut to length, the jacket is whole again, and the label inside says where. One unit is a centimetre. */
export const BACK = "#1c1a20";
export const SAY = [[0, 0.03], [0.075, 0.13], [0.342, 0.397], [0.43, 0.535], [0.615, 0.755], [0.93, 1]];
export const WARM = [0, 0.1, 0.16, 0.25, 0.38, 0.45, 0.52, 0.6, 0.7, 0.82, 0.95];
const TEAR = 0.145, ZIP = 0.405, TABLE = 0.555, WHOLE = 0.77, LABEL = 0.875, N = 11;
export const tell = (hero: HTMLElement, p: number) => { const n = hero.querySelector("[data-stitch]"), s = String(Math.round(lin(p, 0.175, 0.325) * N)); if (n && n.textContent !== s) n.textContent = s; n?.parentElement?.toggleAttribute("data-on", p > 0.165 && p < 0.328); };

const INK = [0.58, 0.008, 0.22];
/** Soft light from the room and the lamp, for things that move. */
const LIT = "l = soft(n) * 0.62 + uSunC * max(0.0, dot(n, uSun)) * 0.42;";
const FUZZ = "c += a * l * pow(1.0 - nv, 2.5) * 0.35;";
const SILK = "a = mix(a, vec3(dot(a, vec3(0.33))), 1.0); a = uTint * (0.22 + 7.5 * a.r);", SHEEN = "c += uTint * mirror(reflect(-v, n), 0.36) * (0.06 + 0.32 * pow(1.0 - nv, 2.0)) * open_ + vec3(1.0, 0.55, 0.72) * uSunC * shine(n, v, uSun, 0.45) * 0.07 * open_;";
/* The torn cloth: two halves that lie apart, the lips a little up, closed again up to uSew. */
const RIP = `uniform float uOpen, uSew, uSide; float o_(float x) { return uOpen * smoothstep(uSew - 0.15, uSew + 1.1, x) * sqrt(max(0.0, 1.0 - x * x / 6.76)); }
  vec3 dis(vec3 p, float sd) { float a = abs(p.z), o = o_(p.x), wavy = 0.85 + 0.3 * sin(p.x * 3.1 + sd) * sin(p.x * 7.3); p.z += sd * o * 0.62 * wavy * exp(-a * 0.75); p.y += o * 0.34 * wavy * exp(-a * 2.4) + 0.20 * sin(p.x * 0.55 + 1.0) * cos(p.z * 0.6 + 0.4) + 0.05 * sin(p.x * 1.7 - p.z * 1.1) - 0.05 * uOpen * exp(-a * 6.0) * (1.0 - o) * smoothstep(3.0, 2.3, abs(p.x)); return p; }`;

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat } = S, M4 = THREE.Matrix4, V = THREE.Vector3;
  const yarn = [S.tex("yarn"), S.tex("yarn_n")]; for (const t of yarn) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  type Place = ReturnType<typeof S.place>;
  /** A thread through four points, thick enough to see its twist. */
  const thread = (P: Place, r = 0.036) => {
    const u = { a: val(new V()), b: val(new V()), c: val(new V()), d: val(new V()), uR: val(r), uInk: val(new V(...INK)) };
    const m = P.put(new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 90, 7), mat(`uniform vec3 a, b, c, d; uniform float uR; varying vec3 vP, vN; varying vec2 vU; vec3 at(float t) { float s = 1.0 - t; return s * s * s * a + 3.0 * s * s * t * b + 3.0 * s * t * t * c + t * t * t * d; } void main() { float t = uv.x, w = uv.y * 6.28319; vec3 p = at(t), k = normalize(at(t + 0.004) - at(t - 0.004)), x = normalize(cross(k, vec3(0.31, 0.9, 0.17))), y = cross(k, x); vN = x * cos(w) + y * sin(w); vP = p + vN * uR; vU = vec2(t * length(d - a) * 1.4, uv.y); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      `varying vec3 vP, vN; varying vec2 vU; uniform vec3 uInk; ${AIR} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.0) n = -n; float tw = sin((vU.x * 9.0 + vU.y) * 6.28319); vec3 l = soft(n) * 0.65 + uSunC * max(0.0, dot(n, uSun)) * 0.4; gl_FragColor = show(uInk * (1.0 + 0.45 * tw) * l + uInk * pow(1.0 - max(0.0, dot(n, v)), 2.0) * 0.4 * l); }`, { ...P.u, ...u }, { side: THREE.DoubleSide })), 4);
    return Object.assign(m, { u, way: (a: number[], b: number[], c: number[], d: number[]) => { u.a.value.set(a[0], a[1], a[2]); u.b.value.set(b[0], b[1], b[2]); u.c.value.set(c[0], c[1], c[2]); u.d.value.set(d[0], d[1], d[2]); } });
  };
  const steel = (tint: number[], rough: number, spot = ""): Look => ({ tint, rough, metal: 1, code: { spot: `${LIT} ${spot}`, last: "c = pow(max(c, 0.0), vec3(1.25)) * 1.15; c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))) * uTint / max(uTint.g, 0.1), c, 0.35); c += uSunC * shine(n, v, uSun, max(r, 0.14)) * a * 0.8;" } });
  const DIMPLES = "vec3 o3 = vO - vec3(17.5, 0.03, 414.5); float up = o3.y * 5.6, row = floor(up), th = (atan(o3.z, o3.x) / 6.28319 + 0.5 * mod(row, 2.0) / 30.0) * 30.0; vec2 k_ = vec2(fract(th) - 0.5, fract(up) - 0.5); float in_ = step(2.5, up) * step(up, 11.0), pit = in_ * smoothstep(0.40, 0.12, length(k_)), top = smoothstep(2.0, 2.05, o3.y); vec2 g_ = fract(o3.xz * 5.6) - 0.5; pit = mix(pit, smoothstep(0.38, 0.12, length(g_)), top); n = bulge(n, vP, -pit * 0.055, 1.0); a *= 1.0 - 0.45 * pit; a *= 0.8 + 0.3 * fbm(vec2(th * 0.4, o3.y * 3.0)); r += 0.12 * fbm(o3.xy * 6.0);";
  const button = { tint: [0.030, 0.020, 0.016], rough: 0.2, code: { spot: "vec2 k_ = vO.xy - uMid; float ho = 9.0; for (int i = 0; i < 4; i++) ho = min(ho, length(k_ - 0.20 * vec2(i < 2 ? -1.0 : 1.0, i % 2 == 0 ? -1.0 : 1.0))); float x_ = max(abs(k_.x) - 0.27, min(abs(k_.y - 0.20), abs(k_.y + 0.20)) - 0.075); a += vec3(0.10, 0.06, 0.035) * smoothstep(0.45, 0.8, fbm(vO.xy * vec2(1.2, 3.0))); a = mix(a, vec3(0.0), smoothstep(0.13, 0.09, ho)); a = mix(a, vec3(0.58, 0.008, 0.22) * (0.7 + 0.5 * sin(k_.x * 60.0 + k_.y * 30.0)), smoothstep(0.03, 0.0, x_)); r = mix(r, 0.8, smoothstep(0.03, 0.0, x_));", head: "uniform vec2 uMid;" } };

  /* ---------- 1 and 5. the jacket on its form ---------- */
  const A = S.place("room", { yaw: 150, gain: 0.8, sun: [-0.55, 0.62, 0.72], sunC: [2.4, 2.2, 2.0] }), torn = val(1), dim = val(1);
  A.put(new THREE.Mesh(S.quad, mat("varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }", `varying vec2 vQ; uniform mat4 uRay; uniform float uDim; ${AIR} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c = mix(soft(d), air(d, 4.0), 0.8); gl_FragColor = show(c * uDim * vec3(1.0, 0.94, 0.98)); }`, { ...A.u, uRay: S.ray, uDim: dim }, { depthWrite: false })), 9);
  const WOOL = "a = mix(vec3(dot(a, vec3(0.33))), a, 0.35); a = a * a * vec3(2.3, 2.3, 2.6) + a * vec3(0.10, 0.10, 0.13); r = 0.95;", G = 0.36;
  const HOLE = `${WOOL} vec2 k_ = vec2(5.0, 2.6), e_ = vO.xy - vec2(8.3, -4.4); float s_ = dot(e_, k_) / dot(k_, k_), t_ = dot(e_, normalize(vec2(-k_.y, k_.x))), wig = (noise(vec2(s_ * 9.0, 1.0)) - 0.5) * 0.35 + (noise(vec2(s_ * 60.0, t_ * 3.0)) - 0.5) * 0.22, g_ = uTorn * 0.95 * sqrt(max(0.0, 1.0 - pow(2.0 * s_ - 1.0, 2.0))), d_ = abs(t_ + wig * 0.5) - g_; if (uTorn > 0.001) { float hair = smoothstep(0.80, 0.95, noise(vec2(s_ * 95.0 + t_ * 2.0, t_ * 0.9))) * smoothstep(-0.55, 0.0, d_); float in_ = smoothstep(0.05, -0.05, d_) * step(0.0, s_) * step(s_, 1.0); float up = smoothstep(g_ + 0.1, g_ - 1.0, t_); a += 0.16 * smoothstep(0.16, 0.0, d_) * (1.0 - in_) * step(0.0, s_) * step(s_, 1.0) * (0.4 + hair); a = mix(a, mix(vec3(0.58, 0.008, 0.22) * (0.16 + 0.95 * up) * (0.75 + 0.5 * noise(vO.xy * vec2(2.4, 5.0))), vec3(0.35), hair), in_); }`;
  for (const t of kit.list.things.filter((t) => /^(body|lapel|collar|flap|jet|sleeve|stand|welt)/.test(t.name))) A.thing(t.name, { gain: G, both: /sleeve|stand/.test(t.name), uniforms: { uTorn: torn }, code: { head: "uniform float uTorn;", spot: t.name === "bodyR" ? HOLE : WOOL, last: FUZZ } });
  A.thing("square", { gain: G * 1.2, both: true, tint: INK, code: { spot: SILK, last: SHEEN } }); A.thing("form", { gain: G * 1.1, code: { spot: "a = dot(a, vec3(0.33)) * vec3(0.92, 0.80, 0.64);" } }); A.thing("knob", { gain: G });
  for (const n of ["but0", "but1"]) { const b = kit.list.things.find((t) => t.name === n)!; void b; A.thing(n, { ...button, gain: G * 1.4, uniforms: { uMid: val(new THREE.Vector2(n === "but0" ? -0.1 : 0.2, n === "but0" ? -9.2 : -19)) } }); }
  const pin = A.thing("needle", steel([0.85, 0.85, 0.87], 0.14)), loose = thread(A, 0.05);

  /* ---------- 2. the tear ---------- */
  const B = S.place("room", { yaw: 150, gain: 0.85, sun: [-0.62, 0.66, -0.42], sunC: [2.7, 2.45, 2.2] }), open = val(1), sew = val(-3), count = val(0), hide = val(0), one = new M4();
  B.behind("c = soft(d) * 0.10;");
  const T = (n: string, sd: number, l: Look = {}) => { const m = B.thing(n, { both: true, ...l, uniforms: { uOpen: open, uSew: sew, uSide: val(sd), uCount: count, uHide: hide } }); m.matrix.copy(one); return m; };
  const BEND = "{ vec3 o = q; float e = 0.03; q = dis(o, uSide); vec3 dx = dis(o + vec3(e, 0.0, 0.0), uSide) - q, dz = (dis(o + vec3(0.0, 0.0, e * uSide), uSide) - q) * uSide; m = normalize(cross(dz, dx)); }";
  const CLOTH = `${LIT} a = vec3(dot(a, vec3(0.33))); a = a * a * vec3(1.75, 1.78, 2.05) + a * vec3(0.10, 0.10, 0.13); float hush = smoothstep(0.55, 0.0, abs(vO.z)); a += 0.12 * smoothstep(0.08, 0.0, abs(vO.z)) * o_(vO.x); l *= 1.0 - 0.30 * smoothstep(0.35, 0.0, abs(vO.z)) * (1.0 - o_(vO.x)) * uOpen * smoothstep(3.0, 2.3, abs(vO.x)); r = 0.95;`;
  T("pA", 1, { code: { vert: RIP, head: RIP, bend: BEND, spot: CLOTH, last: FUZZ } }); T("pB", -1, { code: { vert: RIP, head: RIP, bend: BEND, spot: CLOTH, last: FUZZ } });
  for (const [n, sd] of [["hA", 1], ["hB", -1]] as const) T(n, sd, { tint: [0.34, 0.34, 0.37], code: { vert: RIP, bend: "{ float o = o_(q.x); vec3 r0 = dis(vec3(q.x, 0.0, 0.0), uSide); q = r0 + vec3(0.0, q.y, q.z) * smoothstep(0.0, 0.35, o); }", spot: `${LIT} a *= 0.6 + 0.9 * hash(floor(vO.xx * 9.0));` } });
  T("under", 0, { tint: INK, code: { vert: RIP, head: RIP, spot: `n = bulge(n, vP, 0.16 * sin(vP.x * 0.9 + vP.z * 0.7) + 0.10 * sin(vP.x * 2.1 - vP.z), 1.0); ${LIT} ${SILK} float g_ = o_(vP.x) * 0.62; l *= 0.22 + 1.6 * smoothstep(0.15, -0.30, abs(vP.z - 0.12) - g_);`, last: SHEEN } });
  T("stitch", 0, { tint: INK, code: { vert: RIP + "uniform float uHide; varying float vS;", head: "uniform float uCount, uHide; varying float vS;", bend: "{ vS = floor((q.x + 2.44) / 0.46); float w = clamp(q.z / 0.3, -1.0, 1.0) * 0.5 + 0.5; q.y *= 1.0 - uHide * 0.95; q = mix(dis(q, -1.0), dis(q, 1.0), w) + vec3(0.0, 0.02, 0.0); }", spot: `float f_ = uCount - vS; if (uHide > 0.97 || (0.41 - vO.z) / 0.82 > f_ * 1.02) discard; ${LIT} a *= 1.0 + 0.45 * sin((vO.x + vO.z * 1.1) * 46.0 + vU.y * 6.28); a = mix(a, vec3(0.07, 0.07, 0.08), min(1.0, uHide * 1.6));` } });
  const needle = B.thing("needle", steel([0.86, 0.86, 0.88], 0.13)), tail = thread(B); needle.matrix.copy(one);

  /* ---------- 3. riding the zip ---------- */
  const C = S.place("room", { yaw: 20, gain: 0.55, sun: [0.55, 0.62, -0.5], sunC: [2.3, 2.0, 1.7], fog: [0.022, 0.013, 0.02], fogK: 0.012 }), at = val(0);
  C.behind("c = mix(soft(d), air(d, 5.0), 0.5) * 0.10 * vec3(1.0, 0.75, 0.85) + vec3(0.02, 0.012, 0.018);");
  const WAY = "uniform float uAt; float off_(float z) { float d = max(0.0, uAt - z - 0.2); return 0.012 + 6.5 * (1.0 - exp(-pow(d / 15.0, 1.45))); }";
  const K = 340, cop: THREE.Matrix4[] = []; for (let s = 0; s < 2; s++) for (let i = 0; i < K; i++) cop.push(new M4().makeRotationY(s * Math.PI).setPosition(0, 0, 18 - (i + s * 0.5) * 0.40));
  C.thing("tooth", { ...steel([0.80, 0.56, 0.24], 0.27, "a *= 0.72 + 0.45 * hash(vec2(vI, 3.0)); r += 0.16 * hash(vec2(vI, 8.0)) + 0.1 * fbm(vO.xz * 9.0 + vI); a = mix(a, a * vec3(0.45, 0.35, 0.3), smoothstep(0.45, 0.75, fbm(vO.xz * 5.0 + vI * 1.7)) * 0.7);"), copies: cop, uniforms: { uAt: at }, code: { ...steel([0.80, 0.56, 0.24], 0.27, "a *= 0.72 + 0.45 * hash(vec2(vI, 3.0)); r += 0.16 * hash(vec2(vI, 8.0)); a = mix(a, a * vec3(0.45, 0.35, 0.3), smoothstep(0.45, 0.75, fbm(vO.xz * 5.0 + vI * 1.7)) * 0.7);").code, vert: WAY, bend: `{ float z0 = modelMatrix[3][2], k = (off_(z0 + 0.2) - off_(z0 - 0.2)) / 0.4 * (gl_InstanceID < ${K} ? 1.0 : -1.0), c0 = inversesqrt(1.0 + k * k), s0 = k * c0; mat2 R = mat2(c0, -s0, s0, c0); q.xz = R * q.xz; m.xz = R * m.xz; q.x += off_(z0); }` } });
  const JEAN = `${LIT} vec2 e_ = vec2(abs(vO.x), vO.z); { float g_ = dot(a, vec3(0.33)); a = vec3(0.055, 0.085, 0.19) * (0.25 + 5.5 * g_ * g_ + 1.6 * g_); } float band = smoothstep(0.98, 0.70, e_.x); a = mix(a, vec3(0.045, 0.05, 0.075) * (0.7 + 0.6 * step(0.5, fract(e_.y * 9.0 + e_.x * 9.0))), band); l *= mix(1.0, 0.45, smoothstep(0.75, 1.0, e_.x) * smoothstep(1.5, 1.05, e_.x)); for (int i = 0; i < 2; i++) { float x = e_.x - 1.55 - float(i) * 0.75, d = max(abs(x) - 0.045, abs(fract(e_.y * 2.6 + float(i) * 0.3) - 0.5) / 2.6 - 0.145); float on = smoothstep(0.02, -0.02, d); a = mix(a, vec3(0.62, 0.24, 0.03) * (0.8 + 0.5 * sin(e_.y * 70.0 + x * 40.0)), on); l *= 1.0 - 0.45 * smoothstep(0.10, 0.02, d) * (1.0 - on); n = normalize(n + vec3(x * 6.0 * on, 0.0, 0.0)); }`;
  for (const [n, s] of [["tpR", 1], ["tpL", -1]] as const) C.thing(n, { both: true, uniforms: { uAt: at }, code: { vert: WAY, bend: `q.x += ${s}.0 * off_(q.z);`, spot: JEAN, last: FUZZ } }).matrix.copy(one);
  C.thing("deep", { tint: INK, code: { spot: `n = bulge(n, vP, 0.35 * sin(vP.x * 0.8 + vP.z * 0.25) + 0.2 * sin(vP.x * 1.7 - vP.z * 0.5), 1.0); ${LIT} ${SILK} l *= 0.42;`, last: SHEEN } }).matrix.copy(one);
  const BRASS = steel([0.74, 0.50, 0.21], 0.24, "r += 0.14 * fbm(vO.xz * 7.0); a *= 0.8 + 0.3 * fbm(vO.xz * 3.0 + 4.0);"), slider = C.thing("slider", BRASS), pull = C.thing("pull", BRASS);

  /* ---------- 4. the cutting table. everything lies at z = 400 ---------- */
  const D = S.place("room", { yaw: 150, gain: 0.8, sun: [-0.5, 0.75, -0.35], sunC: [2.6, 2.4, 2.1] }), line = val(0), hem = val(0), cutz = val(20), GD = 0.42;
  D.behind("c = mix(soft(d), air(d, 4.0), 0.7) * 0.55;"); D.thing("table", { gain: GD, code: { spot: "r = 0.42 + 0.3 * r;" } });
  const LINE = "uniform float uLine, uHem; float dust(float x, float z, float w) { return smoothstep(w, w * 0.25, abs(x + (noise(vec2(z * 1.3, x)) - 0.5) * 0.10)) * smoothstep(0.22, 0.62, noise(vec2(x * 34.0, z * 26.0)) * 0.7 + noise(vec2(x * 90.0, z * 80.0)) * 0.4); }";
  const TROUSER = `${WOOL} { float z_ = vP.z - 400.0, on = step(-z_, mix(-12.0, 13.0, uLine)); a = mix(a, vec3(0.86, 0.85, 0.82), dust(vP.x - 0.0, z_, 0.22) * on); a = mix(a, vec3(0.86, 0.85, 0.82), 0.85 * dust(vP.x + 4.6, z_, 0.15) * on); float n_ = floor(z_ / 0.9), f_ = fract(z_ / 0.9), d_ = max(abs(vP.x + 4.0 + (f_ - 0.5) * 0.35) - 0.075, abs(f_ - 0.5) * 0.9 - 0.30); float s_ = smoothstep(0.03, -0.02, d_) * step(-z_, mix(-12.5, 13.0, uHem)); a = mix(a, vec3(0.58, 0.008, 0.22) * (1.0 + 0.4 * sin(f_ * 40.0)), s_); l *= 1.0 - 0.35 * smoothstep(0.14, 0.02, d_) * (1.0 - s_) * step(-z_, mix(-12.5, 13.0, uHem)); }`;
  for (const n of ["leg1", "leg2"]) D.thing(n, { gain: GD, uniforms: { uLine: line, uHem: hem }, code: { head: LINE, spot: n === "leg1" ? TROUSER : WOOL, last: FUZZ } });
  const off = D.thing("offcut", { gain: GD, uniforms: { uLine: line, uHem: val(0) }, code: { head: LINE, spot: TROUSER, last: FUZZ } }), offAt = off.matrix.clone(), dark = D.blot(17, 30, 0.75);
  D.thing("measuring_tape_01", { gain: GD }); D.thing("thimbleT", { gain: GD * 1.3, ...steel([0.80, 0.80, 0.82], 0.20), code: { spot: DIMPLES, last: "c = pow(max(c, 0.0), vec3(1.2)) * 1.1; c += uSunC * shine(n, v, uSun, 0.2) * a * 0.7;" } });
  for (const i of [0, 1]) { D.thing(`spoolT${i}`, { gain: GD }); D.thing(`cottonT${i}`, { gain: GD * 1.2, tint: i ? [0.30, 0.30, 0.33] : INK, code: { spot: "a *= 0.85 + 0.3 * noise(vec2(atan(vO.z, vO.x) * 3.0, vO.y * 40.0));", last: "c += uTint * uSunC * shine(n, v, uSun, 0.5) * 0.12 * open_;" } }); }
  const TOP = steel([0.78, 0.78, 0.80], 0.20, "float ln = noise(vec2(vO.x * 1.2, vO.z * 60.0)); r += 0.16 * ln; a *= 0.75 + 0.35 * ln;"), BLACK: Look = { tint: [0.014, 0.014, 0.016], rough: 0.28, code: { spot: LIT } };
  const cut = { top: [D.thing("top", TOP), D.thing("top_h", BLACK)], low: [D.thing("low", TOP), D.thing("low_h", BLACK)], screw: D.thing("screw", TOP) };

  /* ---------- 6. the label, at z = 700 ---------- */
  const E = S.place("room", { yaw: 150, gain: 0.8, sun: [-0.55, 0.7, -0.3], sunC: [2.4, 2.2, 2.0] }); E.behind();
  E.thing("lining", { gain: 0.27, tint: INK, code: { spot: SILK, last: SHEEN } });
  E.thing("tag", { gain: 0.34, tint: [1, 1, 1], uniforms: { tPic: val(S.tex("label", "no")) }, code: { head: "uniform sampler2D tPic;", spot: "vec2 u_ = vec2(vU.x, 1.0 - vU.y), w_ = vU * vec2(200.0, 230.0), f_ = fract(w_) - 0.5; float ink = smoothstep(0.35, 0.65, texture2D(tPic, vec2(u_.x + (hash(floor(w_.yy)) - 0.5) * 0.0012, u_.y)).r), wv = mix(cos(f_.y * 6.28), cos(f_.x * 6.28), step(0.5, fract(floor(w_.x) * 0.5 + floor(w_.y) * 0.5) * 2.0)); a = mix(vec3(0.80, 0.78, 0.76), vec3(0.045, 0.04, 0.055), ink) * (0.86 + 0.14 * wv); n = bulge(n, vP, ink * 0.02 + wv * 0.004, 1.0); r = mix(0.38, 0.6, ink); vec2 c_ = abs(vU - 0.5) * vec2(10.0, 5.0) - vec2(4.55, 2.05); float x_ = min(abs(c_.x - c_.y), abs(c_.x + c_.y)) - 0.05; if (max(abs(c_.x), abs(c_.y)) < 0.22 && x_ < 0.0) { a = vec3(0.58, 0.008, 0.22); }", last: "c += uSunC * shine(n, v, uSun, 0.4) * 0.10 * open_;" } });

  const H = new M4(), Q = new M4(), basis = new M4().makeBasis(new V(0, 0, -1), new V(1, 0, 0), new V(0, -1, 0));
  return {
    scenes: [A.scene, B.scene, C.scene, D.scene, E.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, sx, sy) {
      const base = { sx, sy, time }; gl.clear(); S.cuts([[TEAR, 0.012, 0.014, 0.10, 0.02, 0.05], [ZIP, 0.014, 0.018, 0.10, 0.09, 0.11], [TABLE, 0.016, 0.02, 0.62, 0.05, 0.30], [WHOLE, 0.016, 0.02, 0.10, 0.09, 0.11], [LABEL, 0.016, 0.02, 0.62, 0.05, 0.30]], p); S.one.uExpo.value = 1;
      if (p < TEAR || (p >= WHOLE && p < LABEL)) {
        const back = p >= WHOLE; torn.value = back ? 0 : 1; dim.value = back ? 0.34 : 0.30;
        S.film(back ? [[WHOLE, -4, 2, 44, 4, -2, 0, 30], [0.82, 6, 6, 74, 0, 0, 0, 32], [LABEL, 10, 8, 92, 0, 0, 0, 32]] : [[0, -7, 5, 78, 2.5, 1.5, 6, 32], [0.03, -7, 5, 78, 2.5, 1.5, 6, 32], [0.09, 4, 0, 42, 8.5, -1.5, 10, 30], [TEAR, 10.4, -3.0, 24, 10.6, -3.1, 10, 26]], p, w, h, { ...base, sway: back ? 2 : 2.4 * (1 - part(p, 0.05, 0.12)), aside: back ? 0 : 0.36 * (1 - part(p, 0.03, 0.09)) + 0.26 * between(p, 0.08, 0.13, 0.02), wide: 1.8, near: 1, far: 500 });
        pin.visible = loose.visible = !back; pin.matrix.makeRotationZ(-1.02).premultiply(Q.makeRotationX(0.10)).setPosition(-8.0, 8.6, 13.9);
        { const s = Math.sin(time * 0.7) * 0.4; loose.way([-6.0, 9.85, 13.9], [-3.4, 11.5, 15.2], [-4.6 + s, 2, 15.0], [-5.6 + s * 1.6, -5, 14.4]); } gl.render(A.scene, S.eye);
      } else if (p < ZIP) {
        S.film([[TEAR, 0, 11, 6, 0, 0, 0.1, 34], [0.175, 0.2, 7.2, 5.6, 0, 0, 0, 36], [0.23, -5.0, 3.9, 5.0, -0.2, 0.1, 0, 36], [0.29, -4.0, 2.8, 4.6, 0.9, 0.1, 0, 36], [0.325, 1.0, 4.6, 6.0, 0.4, 0, 0, 34], [0.36, 0.4, 7.4, 5.0, 0, 0, 0, 34], [ZIP, 0, 9.4, 4.0, 0, 0, 0, 34]], p, w, h, { ...base, sway: 0.35, aside: 0.30 * between(p, 0.335, 0.395, 0.015), wide: 1.6, near: 0.1, far: 80 });
        const n = lin(p, 0.175, 0.325) * N, i = Math.min(N - 1, Math.floor(n)), f = n >= N ? 1 : n - i, x = -2.45 + i * 0.46, go = part(f, 0, 0.5), back = part(f, 0.5, 1), arc = Math.sin(back * Math.PI);
        count.value = n >= N ? N + 1 : i + part(f, 0.55, 0.95); hide.value = part(p, 0.332, 0.352); open.value = 1 - part(p, 0.312, 0.338); sew.value = p < 0.175 ? -4 : x - 0.75 + 0.46 * back;
        const gone = part(p, 0.318, 0.34), z = f < 0.5 ? mix(-3.5, 3.4, go) : mix(3.4, -3.5, back), cx = x + 0.06 + back * 0.44, cy = 0.22 + arc * 2.0 + gone * 6 + 1.6 * (1 - part(p, 0.155, 0.178)), tilt = -Math.PI / 2 + arc * 0.5;
        needle.matrix.makeRotationX(tilt).premultiply(Q.makeRotationY(0.12 + back * 0.1)).setPosition(cx, cy, z); const ey = new V(0, 2.3, 0).applyMatrix4(needle.matrix);
        const through = f > 0.40 && f < 1, hx = through ? x + 0.03 : x - 0.1, hz = through ? 0.42 : -0.42, far = Math.abs(ey.z - hz), sag = 0.4 + 0.5 * far; tail.visible = needle.visible = p < 0.345;
        tail.way([hx, 0.16, hz], [hx - sag * 0.5, 0.35 + arc * 0.7, hz + (through ? 1 : -1) * sag * 0.6], [ey.x - 0.5 * sag, Math.max(0.3, ey.y * 0.7), ey.z + (through ? 0.3 : -0.8)], [ey.x, ey.y, ey.z]); gl.render(B.scene, S.eye);
      } else if (p < TABLE) {
        const g = lin(p, ZIP, TABLE), zs = 6 - 74 * (g * g * (1.6 - 0.6 * g)), bump = Math.sin(zs * 7) * 0.012; at.value = zs;
        S.film([[ZIP, 2.4, 1.9, 5.4, 0, 0.2, -1, 40], [0.45, 1.5, 2.6, 6.4, 0, 0, -4, 44], [0.50, -1.4, 2.2, 5.8, 0, 0.1, -6, 46], [TABLE, -0.2, 3.2, 5.2, 0, 0.2, -9, 52]].map((k) => [k[0], k[1], k[2] + bump, k[3] + zs, k[4], k[5], k[6] + zs, k[7]]), p, w, h, { ...base, sway: 0.4, aside: 0.24 * between(p, 0.43, 0.535, 0.02), wide: 1.5, near: 0.1, far: 160 });
        slider.matrix.makeTranslation(0, bump, zs); pull.matrix.makeRotationX(0.30 + Math.sin(zs * 0.9) * 0.10 + bump * 3).setPosition(0, 0.66 + bump, zs + 0.25); gl.render(C.scene, S.eye);
      } else if (p < WHOLE) {
        S.film([[TABLE, 15.4, 3.0, 420.5, 17.5, 1.2, 414.5, 34], [0.60, 12, 5.5, 424, 14, 1.5, 412, 36], [0.645, 16, 21, 431, 2, 0, 402, 36], [0.70, 20, 15, 424, 0, 1, 399, 34], [0.735, 3, 17, 422, -3.5, 0, 401, 32], [WHOLE, -2, 13, 415, -4, 0, 401, 32]], p, w, h, { ...base, sway: 1, aside: 0.26 * between(p, 0.63, 0.755, 0.02), wide: 1.7, near: 0.5, far: 400 });
        const c = lin(p, 0.655, 0.705), n = c * 4, s = Math.floor(n), f = n - s, z = mix(13.5, -11.5, Math.min(1, (s + part(f, 0.35, 1)) / 4)), wide = 0.42 * (c >= 1 ? 1 : 1 - part(f, 0.15, 0.95)), out = part(p, 0.70, 0.73), here = part(p, 0.635, 0.658), away = here * (1 - part(p, 0.706, 0.73));
        line.value = part(p, 0.585, 0.635); hem.value = part(p, 0.722, 0.752); cutz.value = z;
        H.copy(offAt).premultiply(Q.makeTranslation(0, 0, -400)).premultiply(Q.makeRotationY(-0.05 * c - 0.35 * out)).premultiply(Q.makeTranslation(0.25 * c + 9 * out, 1.0 * Math.sin(out * Math.PI) - 0.0, 400 + 4 * out)); off.matrix.copy(H); dark.matrix.makeRotationY(-0.05 * c - 0.35 * out).setPosition(4 + 0.25 * c + 9 * out, 0.03, 400.5 + 4 * out);
        const lift = 0.16 + (1 - away) * 0.3, stand = Q.clone().makeTranslation(0.05, 1.7 + (1 - away) * 16, 400 + z + 11 + (1 - away) * 34).multiply(basis);
        for (const m of cut.top) m.matrix.copy(stand).multiply(Q.makeRotationY(-lift + wide)); for (const m of cut.low) m.matrix.copy(stand).multiply(Q.makeRotationY(-lift)); cut.screw.matrix.copy(stand).multiply(Q.makeTranslation(0, 0.25, 0)); for (const m of [...cut.top, ...cut.low, cut.screw]) m.visible = away > 0.001;
        gl.render(D.scene, S.eye);
      } else { S.film([[LABEL, -9, 10, 712, -2, 0, 700, 36], [0.95, -1.5, 19, 712.5, 0, 0, 700, 30], [1, 0, 20, 712, 0, 0, 700, 30]], p, w, h, { ...base, sway: 1.4, aside: 0.40 * part(p, 0.91, 0.965), wide: 1.7, near: 0.5, far: 200 }); gl.render(E.scene, S.eye); }
    },
  };
}

