import * as THREE from "three";
import { V3, along, between, lin, mix, part, rnd, studio, val, type Film, type Kit } from "./reel";
import { linear, now, watch } from "./shade";

/* The film: colour runs into a tin of white paint and is stirred, an old wall is built up again layer by layer, a small truck comes through the gate of a Budapest courtyard and the walls take the visitor's colour. One unit is a centimetre. */
export const BACK = "#23211e";
export const SAY = [[0, 0.03], [0.105, 0.245], [0.345, 0.455], [0.585, 0.655], [0.745, 0.835], [0.925, 1]];
export const WARM = [0, 0.12, 0.26, 0.33, 0.4, 0.48, 0.54, 0.62, 0.7, 0.8, 0.9, 1];
const WALL = 0.295, YARD = 0.672;
export const tell: ((hero: HTMLElement, p: number) => void) | undefined = undefined;
const M4 = THREE.Matrix4, M = () => new M4(), move = (x: number, y: number, z: number) => M().makeTranslation(x, y, z), turn = (x: number, y: number, z: number, o: THREE.EulerOrder = "YXZ") => M().makeRotationFromEuler(new THREE.Euler(x, y, z, o)), size = (x: number, y = x, z = x) => M().makeScale(x, y, z);

/** What a surface must be so that it comes out of the film as exactly the colour that was picked (the picture curve in glsl.ts, turned round). */
const undo = (y: number) => { y = Math.min(0.93, y); const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y; return Math.min(1.1, (-b + Math.sqrt(b * b + 0.56 * a * y)) / (2 * a)); };

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat, tex } = S, uShade = val(new V3()), uWall = val(new V3());
  const paint = () => { const [r, g, b] = linear(now()).map(undo); uShade.value.set(r, g, b); const l = linear(now()); uWall.value.set(l[0], l[1], l[2]).multiplyScalar(0.95).lerp(uShade.value, 0.3); }; paint(); watch(paint);

  /* ---------- the tin under the machine */
  const A = S.place("shop", { yaw: 120, gain: 0.8, sun: [-0.62, 0.74, 0.24], sunC: [1.5, 1.32, 1.1], fogK: 0 }); A.behind("soft", 0.42);
  A.thing("bench_top", { gain: 0.8, code: { spot: "a *= vec3(0.92, 0.86, 0.80);" } });
  A.thing("tin", { gain: 0.9 }); const head = A.thing("head", { gain: 0.8 }); for (const n of ["bristle", "ferrule", "handle2"]) A.thing(n);
  for (let i = 0; i < 5; i++) A.thing(`tub${i}`, { uniforms: { uShade }, code: { head: "uniform vec3 uShade;", spot: "float an = atan(vO.x - 0.0, vO.z);" } });
  A.thing("label", { uniforms: { uShade }, code: { head: "uniform vec3 uShade;", spot: "vec2 w_ = vU; a = mix(vec3(0.82, 0.81, 0.77), uShade, step(0.34, w_.y)); a = mix(a, vec3(0.03), step(abs(w_.y - 0.17), 0.022) * step(abs(w_.x - 0.5), 0.13)); a = mix(a, vec3(0.03), step(abs(w_.y - 0.25), 0.012) * step(abs(w_.x - 0.5), 0.09));" } });
  /* A swirl: where the three streams land the colour spreads, then the stirring winds it up until all of it is one colour. */
  const uStir = val(0), uRun = val(1), STREAM = "vec2 at_(int i) { float a = 0.5 + float(i) * 2.0944; return vec2(cos(a), sin(a)) * 6.9; } vec3 tone(int i) { return i == 0 ? uShade * uShade * 0.62 + uShade * 0.10 : i == 1 ? uShade * vec3(1.25, 0.62, 0.42) : uShade * vec3(0.52, 0.72, 1.15); }";
  A.thing("paint", { uniforms: { uShade, uStir, uRun }, gain: 1, code: { head: `uniform vec3 uShade; uniform float uStir, uRun; ${STREAM}`, spot: `vec2 w_ = vO.xz; float rd = length(w_), go = uStir, sp = max(0.0, go - 0.16) * 13.0 * (1.0 - 0.055 * rd) + 0.3 * sin(uTime * 0.17) * smoothstep(0.2, 0.5, go), cs = cos(sp), sn = sin(sp); vec2 q_ = mat2(cs, -sn, sn, cs) * w_;
    q_ += (vec2(fbm(q_ * 0.20 + 3.0), fbm(q_ * 0.20 + 41.0)) - 0.5) * (2.0 + 9.0 * smoothstep(0.0, 0.5, go)); q_ += (vec2(fbm(q_ * 0.55 + 7.0), fbm(q_ * 0.55 + 13.0)) - 0.5) * 3.0 * go;
    vec3 white = vec3(0.86, 0.85, 0.82), col = white; float hb = 0.0, cover = 0.0;
    for (int i = 0; i < 3; i++) { float d = length(q_ - at_(i)), wide = 1.5 + 6.4 * smoothstep(0.0, 0.55, go), e = smoothstep(wide, wide - 0.35 - 1.2 * go, d), ring = sin(d * 5.2 - uTime * 2.2) * smoothstep(3.2, 0.6, length(w_ - at_(i))) * uRun; e = max(e, uRun * smoothstep(1.9, 1.3, length(w_ - at_(i)) + (noise(w_ * 1.3) - 0.5) * 0.5)); float vein = smoothstep(0.35, 0.65, noise(q_ * 1.1 + float(i) * 9.0)); col = mix(col, mix(tone(i), uShade, vein * smoothstep(0.1, 0.5, go)), e); hb += e * 0.10 * (1.0 - go) + ring * 0.05; cover = max(cover, e); }
    float done_ = smoothstep(0.55, 1.0, go); a = mix(col, uShade * (0.92 + 0.16 * fbm(q_ * 0.4)), done_);
    hb += (noise(q_ * 0.22) - 0.5) * 0.24 * smoothstep(0.12, 0.4, go) + smoothstep(11.4, 12.4, rd) * 0.25; n = normalize(mix(n, bulge(n, vP, hb, 1.0), 0.6)); r = 0.19; l *= mix(0.55, 1.0, smoothstep(12.3, 9.6, rd)); l = mix(l, vec3(dot(l, vec3(0.33))), 0.3);` } });
  const run = A.put(new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 14, 24, true).translate(0, 0.5, 0), mat("varying vec3 vP, vN; varying float vI; void main() { float y = position.y, h = 17.0 + y * 14.6, w = mix(0.30, 0.17, smoothstep(0.75, 0.0, y)) + 0.55 * exp(-y * 26.0) + 0.02 * sin(y * 30.0 + uTime * 9.0 + float(gl_InstanceID)); vec3 o = instanceMatrix[3].xyz; vP = vec3(o.x + position.x * w + 0.05 * sin(y * 7.0 + uTime * 3.0), h, o.z + position.z * w); vN = normalize(vec3(position.x, 0.0, position.z)); vI = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    `varying vec3 vP, vN; varying float vI; uniform vec3 uShade, uSun_, uSunC_; ${STREAM} void main() { vec3 v = normalize(uEye - vP), n = normalize(vN), a = tone(int(vI + 0.5)); float nv = max(dot(n, v), 0.0); vec3 c = a * (0.55 + 1.1 * max(0.0, dot(n, uSun_))) + vec3(1.0, 0.95, 0.9) * (shine(n, v, uSun_, 0.22) * 1.2 + fresnel(nv, 0.04) * 0.35); gl_FragColor = show(c); }`, { uShade, uSun_: A.u.uSun, uSunC_: A.u.uSunC }), 3)) as THREE.InstancedMesh;
  for (let i = 0; i < 3; i++) { const a = 0.5 + i * 2.0944; run.setMatrixAt(i, move(Math.cos(a) * 6.9, 0, Math.sin(a) * 6.9)); }
  /* a fan of colour cards, the visitor's colour in the middle */
  const FAN = 23, fan = Array.from({ length: FAN }, (_, i) => move(33, 0.35 + i * 0.085, 20).multiply(turn(0, 0.95 - i * 0.092, 0)).multiply(move(0, 0, -12)));
  A.thing("card", { copies: fan, uniforms: { uShade }, code: { head: "uniform vec3 uShade; vec3 hue(float h) { return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }", spot: `float row = floor((8.4 - vO.z) / 2.75), t_ = vI / 23.0; vec3 full = mix(vec3(0.5), hue(0.12 - t_ * 0.95), 0.72); full *= full; vec3 one_ = mix(full * 0.32, mix(full, vec3(0.82), 0.72), clamp(row / 5.0, 0.0, 1.0)); if (abs(vI - 11.0) < 0.5) one_ = mix(uShade * 0.6, mix(uShade, vec3(0.85), 0.6), clamp(row / 5.0, 0.0, 1.0)); a = mix(vec3(0.84), one_, step(0.10, fract((8.4 - vO.z) / 2.75)) * step(abs(vO.x), 2.15) * step(row, 5.5)); l = soft(vec3(0.0, 1.0, 0.0)) * 0.9 + uSunC * 0.55; l *= mix(0.45, 1.0, smoothstep(-2.3, -1.2, vO.x));` } });

  /* ---------- the wall: x runs along it, y up, layers lie on it in z */
  const B = S.place("shop", { yaw: 20, gain: 0.75, sun: [-0.66, 0.52, 0.42], sunC: [1.75, 1.55, 1.28], fogK: 0 });
  const uE = val(new THREE.Vector4()), uP = val(new V3()), uT = val(new THREE.Vector4());
  const pics = { tOld: val(tex("old")), tOldN: val(tex("old_n")), tCo: val(tex("coarse")), tCoN: val(tex("coarse_n")), tSm: val(tex("smooth")), tSmN: val(tex("smooth_n")) };
  B.thing("wall", { uniforms: { ...pics, uE, uP, uT, uShade }, code: { bend: "q.y = (q.y - 140.0) * 2.4 + 140.0; vO = q; vU.y = (q.y + 60.0) / 400.0;", head: "uniform sampler2D tOld, tOldN, tCo, tCoN, tSm, tSmN; uniform vec4 uE, uT; uniform vec3 uP, uShade;", spot: `
    vec2 w_ = vO.xy; float x = w_.x, big = (fbm(vec2(w_.y * 0.05, 3.0)) - 0.5), fine_ = (noise(w_ * 0.42) - 0.5) + (noise(w_ * 0.9) - 0.5) * 0.25;
    float dO = uE.x + big * 46.0 + (fbm(w_ * 0.07 + 5.0) - 0.5) * 34.0 + fine_ * 4.0 - x, dC = uE.y + (fbm(vec2(w_.y * 0.05, 11.0)) - 0.5) * 20.0 + fine_ * 5.0 - x, dM = uE.z + (fbm(vec2(w_.y * 0.03, 21.0)) - 0.5) * 7.0 - x, dG = uE.w + (fbm(vec2(w_.y * 0.05, 31.0)) - 0.5) * 16.0 + (noise(vec2(w_.y * 0.5, 2.0)) - 0.5) * 3.0 - x;
    float st = floor(x / 24.0), up_ = (x / 24.0 - st), inn = uP.x - st, dP = max((inn - 1.0) * 24.0 + (noise(vec2(w_.y * 0.9, 8.0)) - 0.5) * 1.6 + 24.0 - up_ * 24.0, step(0.0, inn) * step(inn, 0.999) > 0.5 ? uP.y - w_.y + (noise(vec2(x * 1.4, 4.0)) - 0.5) * 3.0 : -99.0); dP = min(dP, uP.z - w_.y);
    vec2 qo = vec2(x, -w_.y) / 230.0; float kO = step(dO, 0.0), kC = step(0.0, dC), kM = step(0.0, dM), kG = step(0.0, dG), kP = step(0.0, dP); float h_ = 0.0; vec3 mm = m;
    a *= vec3(0.80, 0.68, 0.62); r = 0.95;
    if (kO > 0.5) { a = texture2D(tOld, qo).rgb; a *= a * vec3(0.95, 0.9, 0.84); mm = texture2D(tOldN, qo).rgb; h_ = 2.4 * smoothstep(0.0, -1.2, dO); }
    if (kC > 0.5) { a = texture2D(tCo, qo * 1.6).rgb; a *= a * vec3(1.0, 0.97, 0.92); mm = texture2D(tCoN, qo * 1.6).rgb; float wet = smoothstep(60.0, 0.0, dC); a *= 1.0 - 0.42 * wet; r = mix(0.95, 0.5, wet); h_ = 1.6 * smoothstep(0.0, 1.0, dC) + (noise(w_ * vec2(0.9, 0.9)) * 0.10 + noise(w_ * 3.0) * 0.05); a *= 0.86 + 0.28 * noise(w_ * 5.0); }
    if (kM > 0.5) { vec2 gr = abs(fract(w_ / 1.9 + (vec2(noise(w_ * 0.09), noise(w_ * 0.09 + 9.0)) - 0.5) * 0.8) - 0.5) * 1.9, fw = fwidth(w_); float th = max(smoothstep(0.17 + fw.x, 0.17 - fw.x * 0.5, gr.x), smoothstep(0.17 + fw.y, 0.17 - fw.y * 0.5, gr.y)), sunk = smoothstep(0.44, 0.66, fbm(w_ * 0.055 + 2.0) + 0.04), rag_ = smoothstep(0.0, 1.6, dM); vec3 ad = vec3(0.40, 0.39, 0.37) * (0.86 + 0.24 * noise(w_ * 1.7)); a = mix(ad, vec3(0.16, 0.34, 0.62), th * mix(0.9, 0.35, sunk) * rag_); if (dM < 1.6) a = mix(a, vec3(0.16, 0.34, 0.62), th * 0.9); mm = vec3(0.5, 0.5, 1.0); r = 0.7; h_ = 1.75 + fbm(w_ * vec2(0.10, 0.16)) * 0.12; }
    if (kG > 0.5) { a = vec3(0.80, 0.79, 0.76) * (0.95 + 0.08 * fbm(w_ * vec2(0.02, 0.2))); mm = mix(vec3(0.5, 0.5, 1.0), texture2D(tSmN, qo * 3.0).rgb, 0.5); float wet = smoothstep(46.0, 0.0, dG), arc = fbm(vec2(length(w_ - vec2(x - 40.0, 60.0)) * 0.35, x * 0.02)); a *= 1.0 - 0.13 * wet; r = mix(0.85, 0.32, wet); h_ = 1.8 + 0.2 * smoothstep(0.0, 0.8, dG) + 0.12 * smoothstep(2.4, 0.4, dG) + (arc - 0.5) * 0.14 * (0.3 + wet); }
    if (kP > 0.5) { float wet = smoothstep(90.0, 0.0, uP.x * 24.0 - x); a = uShade * (0.96 + 0.08 * noise(vec2(x * 0.6, w_.y * 0.03))); mm = mix(vec3(0.5, 0.5, 1.0), texture2D(tSmN, qo * 4.0).rgb, 0.8); r = mix(0.80, 0.24, wet); h_ = 2.05 + 0.02 * noise(w_ * 2.2) + 0.05 * smoothstep(1.0, 0.0, min(up_, 1.0 - up_) * 24.0) * wet; }
    n = bulge(bump(g, vP, vec2(x, w_.y) / 100.0, mm.xy * 2.0 - 1.0, 1.0), vP, h_, 1.0);
    l = soft(n) * 0.95 + uSunC * max(0.0, dot(n, uSun)) * 1.15; float un = kO < 0.5 && kC < 0.5 ? 1.0 : 0.0; l *= 1.0 - un * 0.75 * smoothstep(-6.0, 0.0, dC) - 0.30 * step(kM, 0.5) * kC * smoothstep(-3.0, 0.0, dM) - 0.18 * kM * step(kG, 0.5) * smoothstep(-1.6, 0.0, dG); l *= mix(1.0, 0.72, un * smoothstep(3.4, 0.0, dO));
    vec2 to_ = w_ - uT.xy - vec2(uT.w * 0.7, -uT.w * 0.55); float ca = cos(uT.z), sa = sin(uT.z); to_ = vec2(ca * to_.x + sa * to_.y, -sa * to_.x + ca * to_.y); vec2 hf = abs(uT.w) > 8.0 ? vec2(13.0, 5.0) : vec2(24.0, 7.0); float sh = smoothstep(3.0 + uT.w * 0.5, -2.0, length(max(abs(to_) - hf, 0.0))); l *= 1.0 - 0.62 * sh;`, last: "c *= 0.9;" } });
  const LIT = "l = soft(n) * 0.95 + uSunC * max(0.0, dot(n, uSun)) * 1.3;", tool = (n: string, spot = "") => B.thing(n, { code: { spot: LIT + spot, head: "uniform vec3 uShade;" }, uniforms: { uShade } });
  const flat = [tool("float_b", "r = 0.26 + 0.2 * noise(vO.xy * vec2(0.3, 3.0));"), tool("float_g", "a *= 0.75 + 0.5 * noise(vec2(vO.x * 0.4, vO.z * 5.0 + vO.y * 5.0));")], roll = [tool("nap", "a = uShade * 0.95; float f_ = noise(vec2(atan(vO.x, vO.z) * 9.0, vO.y * 3.2)); n = bulge(n, vP, f_ * 0.28, 1.0); a *= 0.72 + 0.4 * f_; r = 0.42;"), tool("wire"), tool("grip")];
  const LUMPS = 16, lumps = [0, 1, 2].map((k) => ({ k, mesh: B.thing(`lump${k}`, { copies: Array.from({ length: LUMPS }, () => size(0)), code: { spot: `${LIT} a *= 0.7 + 0.6 * noise(vO.xz * 9.0 + vI); if (abs(m_n(vN)) > 0.0) a *= 1.0;`.replace("if (abs(m_n(vN)) > 0.0) a *= 1.0;", "") } }) as unknown as THREE.InstancedMesh, at: Array.from({ length: LUMPS }, (_, i) => ({ x: rnd(i, k * 7 + 1) * 640, y: 20 + rnd(i, k * 7 + 2) * 250, s: 3 + 9 * rnd(i, k * 7 + 3) ** 2, a: rnd(i, k * 7 + 4) * 6, b: rnd(i, k * 7 + 5) - 0.5 })) }));
  const dust = B.swarm(70, "float t_ = fract(r.x + s * 0.22); p = vec3(uEdge + (r.y - 0.5) * 70.0, 250.0 * r.z - t_ * 60.0, 6.0 + 30.0 * r.w); z = (4.0 + 14.0 * t_) * uBig; b = smoothstep(0.0, 0.2, t_) * smoothstep(1.0, 0.4, t_);", "w = smoothstep(1.0, 0.0, length(q)) * b * 0.16; c = vec3(0.80, 0.70, 0.58) * 0.8;", { uniforms: { uEdge: val(0), uBig: val(0) } }), dustU = (dust.material as THREE.ShaderMaterial).uniforms;

  /* ---------- the courtyard */
  const C = S.place("sky", { yaw: 200, gain: 1, sun: [0.50, 0.71, 0.49], sunC: [2.0, 1.8, 1.45], fogK: 0 }); C.behind("sharp", 0.55);
  /* the shady side is lifted a little, as an eye or a camera would do it */
  const yard = (n: string, k: Parameters<typeof C.thing>[1] = {}) => C.thing(n, { ...k, gain: (k.gain ?? 1) * 1.3, code: { ...k.code, spot: `l = pow(max(l, vec3(0.0)), vec3(0.64)); ${k.code?.spot ?? ""}` } });
  const uUp = val(0), wave = { uShade: uWall, uUp, tSm: val(tex("smooth")), tSmN: val(tex("smooth_n")) }, WAVE = "uniform vec3 uShade; uniform float uUp; uniform sampler2D tSm, tSmN; float wash(vec3 p) { vec2 e = vec2(p.x + p.z, p.y); return smoothstep(-2.5, 2.5, uUp + (fbm(e * 0.012) - 0.5) * 190.0 + (noise(e * 0.09) - 0.5) * 22.0 + sin(floor(e.x / 24.0) * 12.9) * 16.0 - p.y); }";
  const near_ = "float up_ = wash(vP), rim = up_ * (1.0 - up_) * 4.0; vec3 glow_ = mix(vec3(1.0), 0.62 + uShade * 0.75, smoothstep(-200.0, 300.0, uUp - vP.y) * 0.8) * mix(1.0, 1.18, up_);";
  for (const n of ["w_far", "w_left", "w_right", "w_near"]) yard(n, { uniforms: wave, gain: 1, code: { head: WAVE, spot: `${near_} a *= vec3(0.80, 0.77, 0.74); vec2 qs = vec2(vP.x + vP.z, -vP.y) / 90.0; vec3 nw = uShade * (0.93 + 0.10 * fbm(qs * 1.4)) * (1.0 - 0.18 * smoothstep(70.0, 0.0, vP.y) * noise(qs * 5.0)); n = normalize(mix(n, bump(g, vP, qs, texture2D(tSmN, qs).rg * 2.0 - 1.0, 0.12), up_)); a = mix(a, nw, up_); r = mix(r, mix(0.85, 0.35, rim), up_); l *= glow_;` } });
    yard("stucco", { uniforms: wave, code: { head: WAVE, spot: `${near_} vec3 old_ = a * vec3(0.44, 0.40, 0.35) * (0.7 + 0.6 * fbm(vP.xy * 0.03 + vP.z * 0.02)); a = mix(old_, vec3(0.80, 0.77, 0.70), up_); l *= glow_;` } });
  yard("slabs", { uniforms: wave, code: { head: WAVE, spot: `${near_} a = mix(a * 0.55, a * 0.9 + 0.12, up_); l *= glow_;` } });
  yard("timber", { uniforms: wave, code: { head: WAVE, spot: `${near_} vec3 dull = vec3(0.10, 0.075, 0.055) * (0.6 + 0.8 * noise(vP.xy * vec2(0.4, 0.05) + vP.z)); a = mix(dull, vec3(0.115, 0.042, 0.016) * (0.8 + 0.4 * noise(vP.xy * vec2(0.6, 0.03))), up_); r = mix(0.8, 0.34, up_); l *= glow_;` } });
  yard("panes", { uniforms: wave, code: { spot: "n = normalize(n + (vec3(hash(floor(vP.xy * 0.02 + vP.z * 0.02)), hash(floor(vP.zy * 0.02) + 4.0), 0.5) - 0.5) * 0.05);", last: "c += mirror(reflect(-v, n), 0.12) * vec3(0.10, 0.12, 0.14) * (0.5 + 0.5 * smoothstep(0.0, 700.0, vP.y));" } }); yard("iron"); yard("tunnel", { gain: 0.8 }); yard("yard", { uniforms: wave, gain: 0.95, code: { head: WAVE, spot: "l *= mix(vec3(1.0), 0.72 + uShade * 0.55, smoothstep(0.0, 900.0, uUp) * step(vP.z, 560.0) * 0.6);" } });
  yard("street", { code: { last: "c = k.rgb * k.rgb * 2.4;" } }); yard("ladder");
  for (const t of kit.list.things) if (t.name.startsWith("plant")) yard(t.name, { both: true, code: { spot: "a *= 0.9;" } });
  /* the truck and what it brings */
  const uIn = val(1), TR = { head: "uniform float uIn; uniform vec3 uShade;", LIGHT: "l *= uIn;" }, truck = kit.list.things.filter((t) => /^(t_|bag|pail)/.test(t.name)).map((t) => ({ name: t.name, home: M().fromArray(t.home!), mesh: yard(t.name, { uniforms: { uIn, uShade }, gain: 1.05, both: t.name === "t_trim" || t.name === "t_glass", code: { head: TR.head, spot: `${t.name === "t_cab" ? "a = mix(vec3(0.70, 0.68, 0.63), uShade, 0.0); a *= 0.94 + 0.08 * noise(vO.xy * 0.2); r = 0.34;" : t.name === "t_lamp" ? "a = vec3(0.9); " : t.name.startsWith("pail") ? "a = mix(vec3(0.80, 0.80, 0.77), uShade, step(9.0, vO.y) * step(vO.y, 21.0) * step(length(vO.xz), 14.6)); a = mix(a, uShade, step(29.6, vO.y) * step(length(vO.xz), 7.5));" : ""} ${TR.LIGHT}`, last: t.name === "t_lamp" ? "c += vec3(1.0, 0.92, 0.75) * 1.4;" : "" } }) }));
  const under = [C.blot(250, 560, 0.97), ...[0, 1, 2, 3].map(() => C.blot(74, 120, 0.97))];

  const CAM_A = [[0, -15, 47, 50, -1.5, 15, 0, 31], [0.03, -15, 47, 50, -1.5, 15, 0, 31], [0.11, -26, 27, 22, 0, 18, 0, 38], [0.17, -4, 25.5, 24, 1, 17, -2, 40], [0.225, 9, 40, 14, 0.5, 17, 0, 36], [0.262, 2, 45, 3, 0, 17, 0, 34], [0.30, 0, 24, 0.6, 0, 17, 0, 34]];
  const CAM_B = [[0.285, 120, 130, 128, 135, 126, 0, 42], [0.33, 128, 136, 150, 150, 128, 0, 42], [0.375, 330, 128, 132, 335, 124, 0, 42], [0.42, 330, 122, 118, 322, 124, 0, 42], [0.465, 245, 120, 96, 240, 124, 0, 42], [0.52, 190, 132, 142, 200, 128, 0, 42], [0.565, 130, 134, 168, 158, 126, 0, 42], [0.615, 330, 140, 420, 322, 128, 0, 38], [0.68, 336, 142, 400, 326, 130, 0, 38]];
  const CAM_C = [[0.655, 40, 128, 470, 0, 150, -400, 44], [0.72, 62, 118, 440, -6, 138, -300, 44], [0.785, 128, 134, 420, -20, 120, -60, 46], [0.85, -120, 420, 470, 30, 330, -300, 56], [0.905, -196, 830, 476, 40, 420, -260, 60], [0.95, -186, 900, 482, 56, 330, -190, 58], [1, -176, 930, 486, 60, 310, -180, 57]];
  const no = size(0), t4 = M();

  return {
    scenes: [A.scene, B.scene, C.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      const s = uShade.value, sr = [s.x, s.y, s.z].map((v) => Math.pow(Math.min(1, v), 1 / 2.2)) as [number, number, number];
      gl.clear(); S.cuts([[WALL, 0.012, 0.018, ...sr], [YARD, 0.013, 0.016, ...sr]], p);
      if (p < WALL) {
        S.one.uExpo.value = 0.9; uStir.value = mix(0.16, 1, part(p, 0.07, 0.275)) + 0.02 * Math.sin(time * 0.3) * (1 - part(p, 0.05, 0.12)); uRun.value = 1 - part(p, 0.18, 0.2); run.visible = p < 0.2; head.matrix.makeTranslation(0, 60 * part(p, 0.185, 0.225), 0);
        S.film(CAM_A, p, w, h, { sx: mx, sy: my, sway: mix(4, 1, part(p, 0.03, 0.25)), time, aside: 0.42 * (1 - part(p, 0.03, 0.09)) + 0.30 * between(p, 0.105, 0.235, 0.03), drop: 0.36 * (1 - part(p, 0.03, 0.09)) - 0.30 * between(p, 0.105, 0.235, 0.03), wide: 1.55, near: 1, far: 900 }); gl.render(A.scene, S.eye);
      } else if (p < YARD) {
        S.one.uExpo.value = 0.95; const go = (a: number, b: number, end: number) => mix(-120, end, lin(p, a, b));
        const brick = go(0.306, 0.374, 560), coarse = go(0.345, 0.424, 440), net = go(0.41, 0.462, 322), skim = go(0.45, 0.512, 214), rolls = lin(p, 0.505, 0.572) * 4.999, st = Math.floor(rolls), f = rolls - st;
        uE.value.set(brick, coarse, net, skim); const from = p > 0.504 ? 1 : 0, y = f < 0.5 ? mix(-10, 262, f * 2) : mix(262, 60, (f - 0.5) * 2); uP.value.set(from ? st + (rolls >= 4.998 ? 1 : 0) : -9, f < 0.5 ? y : 900, 900);
        const a = [0.345, 0.424, 0.45, 0.512], wet = p < 0.437, on = (wet ? between(p, a[0], a[1], 0.006) : between(p, a[2] + 0.004, a[3], 0.006)), ex = wet ? coarse : skim, sw = (wet ? lin(p, a[0], a[1]) : lin(p, a[2], a[3])) * 5 * Math.PI, tx = ex - 9, ty = 128 + Math.sin(sw) * 44, tz = Math.PI / 2 - 0.35 + Math.cos(sw) * 0.3, rolling = between(p, 0.505, 0.568, 0.006);
        for (const m of flat) { m.visible = on > 0.02; m.matrix.copy(move(tx, ty, 2.6 + 26 * (1 - on))).multiply(turn(0, 0, tz)).multiply(turn(-0.10, 0, 0)); }
        for (const m of roll) { m.visible = rolling > 0.02; m.matrix.copy(move(st * 24 + 12, y, 6.2 + 40 * (1 - rolling))).multiply(turn(0.95, 0, 0)).multiply(turn(0, 0, Math.PI / 2)); }
        if (rolling > 0.02) uT.value.set(st * 24 + 12, y, 0, 9 + 30 * (1 - rolling)); else uT.value.set(tx, ty, tz, on > 0.02 ? 1.5 + 14 * (1 - on) : 999);
        for (const { mesh, at, k } of lumps) { at.forEach((o, i) => { const t = (brick - o.x + 12) / 46; if (t < 0 || t > 1.9) { mesh.setMatrixAt(i, no); return; } const e = Math.max(0, t - 0.25 - 0.3 * rnd(i, k + 40)); t4.copy(move(o.x + 26 * e * o.b, o.y - 230 * e * e, 2 + 22 * e)).multiply(turn(e * 5 * o.b, e * 3 * o.b, o.a + e * 4 * o.b)).multiply(size(o.s * lin(t, 0, 0.12), o.s, o.s)); mesh.setMatrixAt(i, t4); }); mesh.instanceMatrix.needsUpdate = true; }
        dust.uGo.value = time; dustU.uEdge.value = brick; dustU.uBig.value = between(p, 0.315, 0.37, 0.01); dust.visible = p < 0.39;
        S.film(CAM_B, p, w, h, { sx: mx, sy: my, sway: 7, time, aside: 0.26 * between(p, 0.345, 0.45, 0.02) + 0.1 * between(p, 0.585, 0.655, 0.02), drop: -0.24 * between(p, 0.345, 0.45, 0.02) - 0.2 * between(p, 0.585, 0.655, 0.02), wide: p > 0.575 ? 1.9 : 1.5, near: 4, far: 1400 }); gl.render(B.scene, S.eye);
      } else {
        S.one.uExpo.value = mix(1, 0.92, part(p, 0.8, 0.92)); const drive = part(p, 0.672, 0.785), z = mix(-1010, 70, drive); uUp.value = mix(-160, 1700, Math.pow(lin(p, 0.79, 0.93), 1.25));
        uIn.value = mix(0.5, 1, lin(z, -620, -380)); const shake = Math.sin(z * 0.11) * 0.5 * (1 - part(p, 0.76, 0.785)); for (const t of truck) t.mesh.matrix.copy(move(0, /tyre|hub/.test(t.name) ? 0 : shake, z - 70)).multiply(t.home); under.forEach((b, i) => b.matrix.makeTranslation(i ? (i % 2 ? 63 : -63) : 0, 0.8 + i * 0.05, z - (i ? (i < 3 ? 3 : 210) : 102)));
        S.film(CAM_C, p, w, h, { sx: mx, sy: my, sway: 12, time, aside: 0.24 * between(p, 0.75, 0.83, 0.02) + 0.30 * part(p, 0.9, 0.935), drop: -0.22 * between(p, 0.75, 0.83, 0.02) + 0.30 * part(p, 0.9, 0.935), wide: 1.45, near: 6, far: 6000 }); gl.render(C.scene, S.eye);
      }
    },
  };
}
