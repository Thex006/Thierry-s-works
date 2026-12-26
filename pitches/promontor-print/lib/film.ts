import * as THREE from "three";
import { AIR, BUMP } from "./glsl";
import { ITEMS, printed } from "./name";
import { PLAIN, V3, between, lin, mix, part, studio, val, type Film, type Kit } from "./reel";

/* The film: printed things in a white room, lit by a red, a green and a blue lamp, so that their shadows are cyan, magenta and yellow.
   The camera falls into a picture until it is only dots, goes through its four inks, follows the paper through the press,
   sees a metal plate printed, and comes back to the things, which carry the visitor's name. One unit is a centimetre. */
export const BACK = "#f4f4f5";
export const SAY = [[0, 0.03], [0.085, 0.205], [0.32, 0.5], [0.61, 0.755], [0.87, 1]];
export const WARM = [0, 0.1, 0.18, 0.3, 0.45, 0.58, 0.7, 0.8, 1];
const PRESS = 0.255, FLAT = 0.55, BACKTO = 0.785, INKS = [0.325, 0.38, 0.435, 0.49];
export const tell = (hero: HTMLElement, p: number) => { const n = String(p > PRESS - 0.01 && p < FLAT ? INKS.filter((k) => p > k).length : -1); if (hero.dataset.inks !== n) hero.dataset.inks = n; };

const LIT = "l = soft(n) * 0.75 + uSunC * max(0.0, dot(n, uSun)) * 0.42;";
/* the screen: four inks, each in rows of dots at its own angle. order: yellow, magenta, cyan, black */
const HALF = `uniform sampler2D tFruit; const float PITCH = 0.17; const vec3 INK[4] = vec3[4](vec3(1.0, 0.91, 0.0), vec3(0.90, 0.02, 0.47), vec3(0.0, 0.62, 0.89), vec3(0.09, 0.08, 0.085));
  vec4 plates(vec2 u) { vec3 s = 1.0 - texture2D(tFruit, u).rgb; float k = smoothstep(0.22, 1.0, min(s.r, min(s.g, s.b))) * 0.92; vec3 c = clamp((s - k) / (1.0 - k + 0.001), 0.0, 1.0); return vec4(c.b, c.g, c.r, k); }
  float dots(vec2 q, float cov, int i, float pitch) { float a = i == 0 ? 0.0 : i == 1 ? 1.309 : i == 2 ? 0.2618 : 0.7854; vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * q / pitch; float fw = length(fwidth(r)) * 0.7, s = (cos(r.x * 6.28319) + cos(r.y * 6.28319)) * 0.25 + 0.5, e = max(0.015, fw * 1.5); return mix(smoothstep(-e, e, s - (1.0 - cov) + 0.02) * step(0.02, cov), cov, smoothstep(0.22, 0.55, fw)); }
  float ink(vec4 p, int i) { return i == 0 ? p.x : i == 1 ? p.y : i == 2 ? p.z : p.w; }`;

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat } = S, M4 = THREE.Matrix4, fruit = S.tex("fruit", "no"), one = new M4();
  const print = Object.fromEntries(ITEMS.map((i) => { const t = new THREE.CanvasTexture(null as unknown as HTMLCanvasElement), p = printed(i, kit.pic.get("fruit")!, () => { t.needsUpdate = true; }); t.image = p.c; t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; S.all.push(t); return [i.id, val(t)]; }));

  /* ---------- 1 and 5. things in a white room ---------- */
  const A = S.place("studio", { yaw: 30, gain: 0.75, sun: [0.79, 0.75, 0.62], sunC: [1.5, 1.5, 1.5] }), G = 0.66, EVEN = "vec3(1.17, 1.0, 0.89)";
  A.behind("c = vec3(0.86);"); A.thing("room", { gain: G, code: { last: "c = a * l; c *= mix(vec3(1.0), pow(c / max(c.r, max(c.g, c.b)), vec3(1.4)), 0.9); c = mix(c, vec3(0.86), smoothstep(30.0, 62.0, vP.y));" } }); A.thing("board", { gain: G }); A.thing("sheet", { gain: G, code: { last: `c = a * l * ${EVEN} * (0.985 + 0.03 * noise(vP.xy * 9.0));` } });
  A.thing("sign", { gain: G }); A.thing("bottle", { gain: G, code: { last: "c += mirror(reflect(-v, n), 0.03) * fresnel(nv, 0.05) * 1.2;" } }); A.thing("foil", { gain: G }); A.thing("mug", { gain: G }); A.thing("cards", { gain: G });
  for (const [n, id] of [["signF", "sign"], ["label", "label"], ["mugF", "mug"], ["cardA", "card"], ["cardB", "card"]]) A.thing(n, { gain: G, uniforms: { tPrint: print[id] }, o: { polygonOffset: true, polygonOffsetFactor: -1 }, code: { head: "uniform sampler2D tPrint;", spot: `a = texture2D(tPrint, vec2(vU.x, 1.0 - vU.y)).rgb; a *= a * ${EVEN};` } });
  const spread = val(0), multiply: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor };
  const films = [0, 1, 2, 3].map((i) => A.put(new THREE.Mesh(new THREE.PlaneGeometry(44, 37), mat(PLAIN, `varying vec3 vP; varying vec2 vU; uniform float uSpread; ${HALF} void main() { vec2 q = (vU - 0.5) * vec2(44.0, 37.0); vec4 p = plates(vec2(vU.x, 1.0 - vU.y)); float cov = ink(p, ${i}), d = dots(q, cov, ${i}, PITCH); vec3 t = mix(vec3(1.0), INK[${i}], d); float edge = d * (1.0 - d) * 4.0 * uSpread; t *= 1.0 - 0.10 * edge; t = mix(vec3(1.0), t, smoothstep(0.05, 0.6, distance(uEye, vP)) * (1.0 - uFade)); gl_FragColor = vec4(t, 1.0); }`, { tFruit: val(fruit), uSpread: spread }, multiply)), 10 + i));

  /* ---------- 2. the press: four inks, one after the other ---------- */
  const B = S.place("studio", { yaw: 200, gain: 0.85, sun: [-0.35, 0.85, 0.5], sunC: [1.9, 1.9, 1.95], fog: [0.80, 0.80, 0.82], fogK: 0.0016 }), go = val(0), STEP = 62, AT = [0, 1, 2, 3].map((i) => i * STEP);
  B.behind("c = mix(vec3(0.42, 0.43, 0.46), vec3(0.95), smoothstep(-0.5, 0.25, d.y));");
  const turn = (m: THREE.Object3D, x: number, y: number, a: number) => m.matrix.makeRotationX(Math.PI / 2).multiply(new M4().makeRotationY(a)).setPosition(x, y, 0);
  const LAMPS = "c += uSunC * shine(n, v, uSun, max(r, 0.12)) * 0.12;", SHADE = "l *= mix(0.45, 1.0, smoothstep(-0.9, 0.5, n.y)); ";
  const units = AT.map((x, i) => {
    const col = ["vec3(1.0, 0.80, 0.0)", "vec3(0.72, 0.0, 0.17)", "vec3(0.0, 0.34, 0.76)", "vec3(0.012, 0.011, 0.013)"][i], end = "float side = smoothstep(29.1, 29.0, abs(vO.y)); ";
    const skin = B.thing("blanket", { code: { head: HALF, spot: `${LIT} ${SHADE} ${end} float al = atan(vO.z, vO.x) / 6.28319 + 0.5; vec2 u = vec2(al * 1.115 - 0.057, vO.y / 52.0 + 0.5); float in_ = step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0), cov = ink(plates(u), ${i}); a = mix(vec3(0.30), mix(vec3(0.22, 0.27, 0.30), ${col}, cov * in_ * 0.96), side); r = mix(0.35, 0.22, side);`, last: LAMPS }, uniforms: { tFruit: val(fruit) } });
    const low = B.thing("blanket", { code: { spot: `${LIT} ${SHADE} a = vec3(0.42, 0.43, 0.45); r = 0.25;`, last: LAMPS } });
    const wet = B.thing("ink", { code: { spot: `${LIT} ${end} float t_ = atan(vO.z, vO.x), st = noise(vec2(t_ * 30.0, vO.y * 2.2)) * 0.6 + noise(vec2(t_ * 70.0, vO.y * 9.0)) * 0.4; a = mix(vec3(0.35), ${col}, side); n = normalize(n + vec3(0.0, 0.0, (st - 0.5) * 0.10)); r = 0.12;`, last: "c += mirror(reflect(-v, n), 0.1) * 0.05; " + LAMPS } });
    const f = B.thing("frame", { code: { spot: `${LIT} a *= 0.62; r = 0.22;`, last: "c += mirror(reflect(-v, n), 0.2) * fresnel(nv, 0.18) * 0.7; " + LAMPS } }); f.matrix.makeTranslation(x, 0, 0); return { x, skin, low, wet };
  });
  const web = new THREE.PlaneGeometry(560, 58).rotateX(-Math.PI / 2).translate(130, 0, 0);
  B.put(new THREE.Mesh(web, mat(PLAIN, `varying vec3 vP; uniform float uGo; uniform sampler2D tLit; ${AIR}${BUMP}${HALF} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; float s = (vP.x - uGo) / 69.115, u = fract(s) * 1.115 - 0.057; vec2 t = vec2(u, vP.z / 52.0 + 0.5); float in_ = step(0.0, t.x) * step(t.x, 1.0) * step(0.0, t.y) * step(t.y, 1.0); vec4 p = plates(clamp(t, 0.0, 1.0)); vec2 q = vec2(vP.x - uGo, vP.z); vec3 c = vec3(0.90); float w_ = 0.0;
    for (int i = 0; i < 4; i++) { float x = vP.x - float(i) * ${STEP}.0, on = smoothstep(-0.3, 0.3, x); float d = dots(q, ink(p, i), i, 0.30) * in_ * on; vec3 k = INK[i]; c *= mix(vec3(1.0), k * k, d); w_ = max(w_, d * exp(-max(x, 0.0) * 0.05) * on); }
    float m = (abs(abs(vP.z) - 27.4) < 0.35 && abs(u + 0.028) < 0.012) ? 1.0 : 0.0; float bar = floor(fract(s) * 1.0 * 60.0); if (abs(vP.z - 27.4) < 0.55 && u > 0.0 && u < 1.0) { float j = mod(bar, 4.0); for (int i = 0; i < 4; i++) if (int(j) == i) { float on = step(float(i) * ${STEP}.0, vP.x); c = mix(vec3(0.90), INK[i] * INK[i], on); } }
    float sh = 1.0; for (int i = 0; i < 4; i++) { float x = vP.x - float(i) * ${STEP}.0; sh *= 1.0 - 0.72 * exp(-abs(x) * 0.11) - 0.18 * smoothstep(22.0, 10.0, abs(x - 8.0)); } vec3 n = bulge(vec3(0.0, 1.0, 0.0), vP, 0.12 * sin(vP.x * 0.11 + uTime * 2.0) + 0.05 * sin(vP.z * 0.2 + vP.x * 0.05), 1.0); vec3 l = (soft(n) * 0.75 + uSunC * max(0.0, dot(n, uSun)) * 0.36) * sh; c *= l; c += mirror(reflect(-v, n), 0.2) * fresnel(max(0.0, dot(n, v)), 0.05) * w_ * sh * 0.7; gl_FragColor = show(fog(c, far)); }`, { ...B.u, uGo: go, tFruit: val(fruit) }, { side: THREE.DoubleSide })), 4);

  /* ---------- 3. a plate, printed straight on the metal ---------- */
  const D = S.place("studio", { yaw: 120, gain: 0.7, sun: [-0.5, 0.8, 0.3], sunC: [1.5, 1.5, 1.6], fog: [0.05, 0.052, 0.06], fogK: 0.003 }), pass = val(new V3());
  D.behind("c = vec3(0.05, 0.052, 0.06) + soft(d) * 0.05;");
  const UV = "vec3 uvl(vec3 p) { vec3 a = p - vec3(uPass.x, 2.0, uPass.y - 6.5), b = p - vec3(uPass.x, 2.0, uPass.y + 6.5); return vec3(0.20, 0.045, 1.0) * (exp(-dot(a, a) * 0.035) + exp(-dot(b, b) * 0.035)) * uPass.z; }";
  D.put(new THREE.Mesh(new THREE.PlaneGeometry(400, 300).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP; uniform vec3 uPass; ${AIR}${BUMP}${UV} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec2 g = fract(vP.xz / 2.6) - 0.5; float hole = smoothstep(0.17, 0.12, length(g)), fw = length(fwidth(vP.xz)) / 2.6; hole = mix(hole, 0.06, smoothstep(0.2, 0.6, fw)); vec2 s = abs(vP.xz) - vec2(31.0, 15.5); float ao = 1.0 - 0.75 * exp(-max(0.0, max(s.x, s.y)) * 0.9); vec2 h = abs(vP.xz - uPass.xy) - vec2(7.5, 4.5); ao *= 1.0 - 0.6 * exp(-max(0.0, max(h.x, h.y)) * 0.35); vec3 a = vec3(0.075, 0.078, 0.086) * (0.8 + 0.4 * fbm(vP.xz * 0.3)); a = mix(a, vec3(0.004), hole); vec3 c = a * (soft(vec3(0, 1, 0)) + uSunC * 0.5 + uvl(vP) * 5.0) * ao + mirror(reflect(-v, vec3(0, 1, 0)), 0.4) * fresnel(v.y, 0.04) * 0.5 * (1.0 - hole) * ao; gl_FragColor = show(fog(c, far)); }`, { ...D.u, uPass: pass })), 5);
  D.thing("dibond", { code: { spot: LIT } }).matrix.copy(one);
  D.put(new THREE.Mesh(new THREE.PlaneGeometry(61.6, 30.6).rotateX(-Math.PI / 2).translate(0, 0.32, 0), mat(PLAIN, `varying vec3 vP; varying vec2 vU; uniform vec3 uPass; uniform sampler2D tPrint; ${AIR}${UV} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 n = vec3(0, 1, 0), a = texture2D(tPrint, vec2(vU.x, 1.0 - vU.y)).rgb; a *= a; float row = uPass.x - 4.5, done = step(vP.x, row); float now = step(row, vP.x) * step(vP.x, row + 9.0) * uPass.z; float lines = step(0.5, fract(vP.x * 1.7)); done = max(done, now * lines * step(uPass.z > 0.5 ? vP.z : 99.0, uPass.y)); a = mix(vec3(0.88), a, done); vec2 h = abs(vP.xz - uPass.xy) - vec2(7.5, 4.5); float ao = 1.0 - 0.7 * exp(-max(0.0, max(h.x, h.y)) * 0.3) * step(-60.0, uPass.x), bm = 1.0 - 0.35 * smoothstep(9.0, 2.0, abs(vP.x - uPass.x + 4.0)); vec3 c = a * ((soft(n) * 0.8 + uSunC * max(0.0, dot(n, uSun)) * 0.42) * ao * bm + uvl(vP) * 4.0); c += mirror(reflect(-v, n), 0.28) * fresnel(v.y, 0.05) * 0.8; gl_FragColor = show(fog(c, far)); }`, { ...D.u, uPass: pass, tPrint: print.sign })), 4);
  const head = D.thing("head", { code: { head: `uniform vec3 uPass; ${UV}`, spot: `${LIT} vec2 k = vec2(vO.x, vO.y); float strip = smoothstep(0.12, 0.05, abs(vO.y - 9.7)) * step(4.2, vO.z); for (int i = 0; i < 4; i++) { vec2 c_ = vec2(vO.x + 4.2 - float(i) * 2.8, vO.y - 7.4); a = mix(a, i == 0 ? vec3(0.0, 0.40, 0.80) : i == 1 ? vec3(0.78, 0.0, 0.20) : i == 2 ? vec3(1.0, 0.82, 0.0) : vec3(0.55), smoothstep(1.02, 0.94, length(c_)) * step(4.6, vO.z)); } l += uvl(vP) * 1.5;`, last: "c += vec3(0.25, 0.10, 1.0) * strip * 2.0;" }, uniforms: { uPass: pass } }), beam = D.thing("beam", { code: { spot: LIT } });
  const hoses = [[0.0, 0.40, 0.80], [0.78, 0.0, 0.20], [1.0, 0.82, 0.0], [0.02, 0.02, 0.022]].map((t, i) => D.thing(`hose${i}`, { tint: t, code: { spot: LIT, last: "c += uSunC * shine(n, v, uSun, 0.2) * 0.2;" } }));

  const LOOK: number[][] = [[0, 5, 19, 86, 5, 14.8, 0, 31], [0.03, 5, 19, 86, 5, 14.8, 0, 31], [0.09, -2, 21, 30, -4, 20, -6, 32], [0.13, -6.4, 20.4, 6.5, -6.4, 20.2, -6, 34], [0.17, -6.3, 20.2, 1.4, -6.2, 20.1, -6, 40], [PRESS, -5.6, 19.9, -5.55, -5.4, 19.9, -9, 46]];
  const DEEP = [0.5, 2.0, 3.5, 5.0];
  return {
    scenes: [A.scene, B.scene, D.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, sx, sy) {
      const base = { sx, sy, time }; gl.clear(); S.cuts([[PRESS, 0.03, 0.02, 0.97, 0.97, 0.975], [FLAT, 0.016, 0.02, 0.97, 0.97, 0.975], [BACKTO, 0.016, 0.02, 0.97, 0.97, 0.975]], p); S.one.uExpo.value = 1;
      if (p < PRESS || p >= BACKTO) {
        const end = p >= BACKTO; S.film(end ? [[BACKTO, 26, 10, 24, 16, 10, -4, 34], [0.86, 14, 15, 48, 8, 10, 0, 34], [0.93, 4, 18, 74, 4, 14, 0, 36], [1, 4, 18, 74, 4, 14, 0, 36]] : LOOK, p, w, h, { ...base, sway: end ? 2.5 : 3 * (1 - part(p, 0.05, 0.13)) + 0.12, aside: end ? 0.58 * part(p, 0.84, 0.93) : 0.50 * (1 - part(p, 0.03, 0.09)), wide: 1.95, drop: end ? 0.44 : 0.62 * (1 - part(p, 0.03, 0.09)), near: 0.04, far: 420 });
        const open = end ? 0 : part(p, 0.105, 0.165); spread.value = open; films.forEach((m, i) => m.matrix.makeTranslation(2, 19.2, -5.72 + i * 0.004 + DEEP[i] * open)); gl.render(A.scene, S.eye);
      } else if (p < FLAT) {
        go.value = time * 26 + p * 700;
        S.film([[PRESS, -62, 20, 6, -20, 0, 0, 44], [0.31, -34, 38, 24, 14, 2, -2, 42], [0.47, 128, 44, 24, 176, 0, -3, 42], [0.515, 196, 46, 12, 236, 0, 0, 42], [FLAT, 232, 58, 6, 262, 0, 0, 42]], p, w, h, { ...base, sway: 3, aside: 0.16 * between(p, 0.31, 0.5, 0.03), wide: 1.5, near: 1, far: 900 });
        for (const u of units) { turn(u.skin, u.x, 11, go.value / 11); turn(u.low, u.x, -11, -go.value / 11); turn(u.wet, u.x + 12, 22.4, -go.value / 5.4); } gl.render(B.scene, S.eye);
      } else {
        S.film([[FLAT, -40, 7, 22, -20, 2, 0, 36], [0.61, -44, 24, 38, -2, 0, 0, 38], [0.70, 4, 32, 46, 2, 0, 0, 36], [0.75, 16, 26, 36, 3, 1, 0, 36], [BACKTO, 8, 40, 26, 0, 0, 0, 36]], p, w, h, { ...base, sway: 2, aside: 0.26 * between(p, 0.6, 0.76, 0.02), wide: 1.7, near: 0.5, far: 600 });
        const s = lin(p, 0.565, 0.735) * 9, i = Math.min(8, Math.floor(s)), f = s - i, on = p > 0.562 && s < 9 ? 1 : 0, odd = i % 2, x = -31 + 4.5 + i * 7.6 + 7.6 * part(f, 0.86, 1), z = mix(-24, 24, part(f, 0.02, 0.86)) * (odd ? -1 : 1), gone = part(p, 0.735, 0.765), px = x + gone * 90;
        pass.value.set(px, odd && on ? 99 : z, on); head.matrix.makeTranslation(px, 0, s >= 9 ? mix(24, 0, gone) : z); beam.matrix.makeTranslation(px, 0, 0); hoses.forEach((m) => m.matrix.copy(head.matrix)); if (s >= 9) pass.value.x = Math.max(px, 40);
        gl.render(D.scene, S.eye);
      }
    },
  };
}
