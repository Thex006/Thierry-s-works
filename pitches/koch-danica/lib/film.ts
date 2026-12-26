import * as THREE from "three";
import { AIR } from "./glsl";
import { who } from "./name";
import { PLAIN, V3, along, between, lin, mix, over, part, rnd, studio, val, type Film, type Kit } from "./reel";

/* The film: a street of little houses in the evening. Every house is a piece of their cake. The torte on the square opens into its layers, then the
   town turns out to stand on a cake stand in the café, and the house at the corner is taken away on a server. One unit is a centimetre. */
export const BACK = "#1c0f0c";
export const SAY = [[0, 0.03], [0.075, 0.2], [0.285, 0.43], [0.585, 0.68], [0.875, 1]];
export const WARM = [0, 0.1, 0.2, 0.34, 0.5, 0.62, 0.78, 0.86, 1];
export const tell = (_hero: HTMLElement, _p: number) => {};
const M4 = THREE.Matrix4, HOME = [8.3, 26.5], PLATE = [34, -16.65, 50];

/* uFog is not needed for mist here, so it carries: x how blurred the café is, y how strong windows and candles are, z how light the café is. */
const LIT = { vert: "varying float vG;", bend: "vG = aA.a * aA.a * 1.5; vG = vG / (1.0 + vG * 0.45);", head: "varying float vG; uniform vec3 uCafe; const vec3 CANDLE = vec3(1.0, 0.50, 0.17);" };
const GLOW = "l = l * uCafe * uFog.z + vG * CANDLE * uFog.y;";
const DEEP = "a = mix(a * a / max(0.08, max(a.r, max(a.g, a.b))) * 1.1, a, smoothstep(0.02, 0.5, dot(l, vec3(0.3, 0.6, 0.1))));";
/* Icing sugar on everything that looks up. */
const DUST = "float sn = smoothstep(0.42, 0.82, g.y) * smoothstep(0.34, 0.62, fbm(vO.xz * 0.7 + 3.0) * 0.8 + noise(vO.xz * 7.0) * 0.25);";
/* What a cut side of cake looks like, layer by layer. The layer is in vU.y, the way round the house in vU.x. */
const CAKE = `${GLOW} ${DUST} float kd = floor(vU.y * 20.0), lt = (fract(vU.y * 20.0) - 0.03) / 0.94, hb = 0.0; vec2 w_ = abs(g.y) > 0.45 ? vO.xz : vec2(vU.x * 64.0, vO.y); float p1 = noise(w_ * 7.0), p2 = noise(w_ * 15.0 + 5.0), pr = p1 * 0.55 + p2 * 0.45, big = fbm(w_ * 1.2);
  if (kd < 0.5) { float lam = noise(vec2(w_.x * 0.7, w_.y * 15.0)), fi = noise(w_ * vec2(5.0, 24.0)); a = mix(vec3(0.66, 0.38, 0.12), vec3(0.30, 0.12, 0.028), smoothstep(0.35, 0.75, lam)); a = mix(a, vec3(0.84, 0.62, 0.31), smoothstep(0.58, 0.8, fi) * 0.6); a *= 0.4 + 0.6 * smoothstep(0.2, 0.46, lam * 0.6 + fi * 0.4); hb = lam * 0.12 + fi * 0.05; r = 0.6; }
  else if (kd < 1.5) { float po = smoothstep(0.62, 0.86, noise(w_ * 9.0) * 0.5 + noise(w_ * 21.0) * 0.5); a = vec3(0.90, 0.62, 0.17) * (0.90 + 0.2 * big); a *= 1.0 - 0.20 * po; hb = -po * 0.03 + fbm(w_ * vec2(0.8, 2.4)) * 0.07; r = 0.38; }
  else if (kd < 2.5) { a = vec3(0.92, 0.85, 0.70); hb = fbm(w_ * 1.8) * 0.10; r = 0.5; }
  else if (kd < 3.5) { float p3 = noise(w_ * 31.0); pr = pr * 0.55 + p3 * 0.45; a = mix(vec3(0.70, 0.45, 0.20), vec3(0.47, 0.26, 0.095), smoothstep(0.30, 0.75, pr)); a *= mix(0.62, 1.0, smoothstep(0.0, 0.28, min(lt, 1.0 - lt) + p1 * 0.1)); hb = pr * 0.09; r = 0.88; }
  else if (kd < 4.5) { float b = smoothstep(0.60, 0.70, noise(w_ * 3.3 + 9.0)); a = mix(mix(vec3(0.15, 0.04, 0.008), vec3(0.55, 0.17, 0.02), noise(w_ * vec2(3.0, 5.0))), vec3(0.52, 0.31, 0.13) * (0.7 + 0.6 * p2), b); r = mix(0.22, 0.75, b); hb = (p1 + b) * 0.07; }
  else if (kd < 5.5) { a = vec3(0.060, 0.022, 0.010); r = 0.18 + 0.16 * noise(w_ * 1.1); hb = fbm(w_ * 0.8) * 0.05; }
  else if (kd < 6.5) { a = mix(vec3(0.17, 0.065, 0.024), vec3(0.045, 0.014, 0.005), smoothstep(0.34, 0.68, pr)); hb = pr * 0.10; r = 0.92; }
  else if (kd < 7.5) { a = vec3(0.33, 0.150, 0.062) * (0.90 + 0.2 * big); a *= 1.0 - 0.3 * smoothstep(0.70, 0.80, p1); hb = fbm(w_ * vec2(0.9, 2.0)) * 0.08; r = 0.5; }
  else if (kd < 8.5) { a = mix(vec3(0.70, 0.42, 0.11), vec3(0.34, 0.14, 0.022), smoothstep(0.3, 0.7, big + p1 * 0.2 - 0.1)); a = mix(a, vec3(0.13, 0.045, 0.01), smoothstep(0.62, 0.90, p2) * 0.35); hb = big * 0.10; r = 0.30; }
  else if (kd < 9.5) { a = mix(vec3(0.36, 0.010, 0.018), vec3(0.09, 0.002, 0.005), smoothstep(0.3, 0.7, big)); hb = big * 0.06; r = 0.14; }
  else if (kd < 10.5) { a = vec3(0.88, 0.82, 0.68) * (0.86 + 0.2 * p1); hb = pr * 0.06; r = 0.7; }
  else if (kd < 11.5) { a = mix(vec3(0.66, 0.30, 0.055), vec3(0.42, 0.15, 0.02), big); hb = fbm(w_ * 0.8) * 0.05; r = 0.13; }
  else if (kd < 12.5) { a = mix(vec3(0.74, 0.44, 0.14), vec3(0.36, 0.13, 0.026), smoothstep(0.32, 0.68, big)); a = mix(a, vec3(0.86, 0.62, 0.30), smoothstep(0.62, 0.8, noise(w_ * 4.0)) * 0.5); hb = p1 * 0.05 + big * 0.10; r = 0.46; }
  else if (kd < 13.5) { a = mix(vec3(0.93, 0.86, 0.71), vec3(0.62, 0.34, 0.11), smoothstep(0.55, 1.0, g.y) * smoothstep(0.3, 0.7, big)); hb = fbm(w_ * 3.0) * 0.06; r = 0.6; }
  else if (kd < 14.5) { a = vec3(0.85, 0.27, 0.012); r = 0.08; }
  else if (kd < 15.5) { float p3 = noise(w_ * 31.0); pr = pr * 0.55 + p3 * 0.45; a = mix(vec3(0.60, 0.40, 0.20), vec3(0.36, 0.20, 0.080), smoothstep(0.30, 0.72, pr)); a = mix(a, vec3(0.24, 0.11, 0.04), smoothstep(0.66, 0.80, noise(w_ * 7.5 + 3.0)) * 0.7); hb = pr * 0.11; r = 0.9; }
  else { a = vec3(0.60, 0.385, 0.20) * (0.90 + 0.2 * big); hb = fbm(w_ * vec2(1.0, 2.2)) * 0.09; r = 0.45; }
  if (kd > 12.5 && kd < 15.0) sn *= 0.25; if (kd > 14.5) sn = 0.0; a = mix(a, vec3(0.92, 0.92, 0.94), sn * 0.92); r = mix(r, 0.95, sn); n = bulge(n, vP, hb + sn * (0.05 + 0.03 * p2), 1.0); ${DEEP} a = mix(a, vec3(0.92), sn * 0.3);`;

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat } = S;
  const A = S.place("cafe", { yaw: 118, gain: 1, sun: [-0.56, 0.68, 0.48], sunC: [0.9, 0.82, 0.70], fogK: 0 }), state = A.u.uFog.value, cafe = val(new V3(1, 1, 1));
  A.behind("c = mix(air(d, 1.0), soft(d), uFog.x) * mix(vec3(0.085, 0.085, 0.20), vec3(0.27, 0.275, 0.30), smoothstep(0.30, 1.0, uFog.z));", 1);
  const has = (name: string, spot: string, o: Parameters<typeof A.thing>[1] = {}) => A.thing(name, { ...o, uniforms: { uCafe: cafe, ...o.uniforms }, code: { ...LIT, ...o.code, head: LIT.head + (o.code?.head ?? ""), spot } });

  has("town", CAKE); const ICE = `${GLOW} a *= 0.94 + 0.08 * noise(vO.xz * 5.0 + vO.y * 4.0); n = bulge(n, vP, noise(vO.xz * 3.0 + vO.y * 2.6) * 0.05, 1.0);`;
  for (const n of ["icing", "icing2"]) has(n, ICE);
  const PANE = `${GLOW} float wi = hash(floor(vO.xz * 0.9 + floor(vO.y * 0.25))), sw = fbm(vU * vec2(5.0, 4.0) + wi * 40.0); a = vec3(0.35, 0.10, 0.01); r = 0.10; n = bulge(n, vP, sw * 0.12, 1.0);`;
  const PANE2 = "vec2 e_ = vU - vec2(0.5, 0.42); float hot = exp(-dot(e_, e_) * 5.0); vec3 fire = mix(vec3(0.90, 0.24, 0.02), vec3(1.0, 0.52, 0.11), hot * (0.6 + 0.6 * sw)); c = c * 0.25 + fire * (0.22 + 0.72 * hot) * (0.75 + 0.5 * wi) * uFog.y * 0.85 + mirror(reflect(-v, n), 0.10) * fresnel(nv, 0.05) * uFog.z * 0.5;";
  has("glass", PANE, { code: { last: PANE2 } });
  const CHOC = `${GLOW} ${DUST} a = vec3(0.075, 0.029, 0.013); r = 0.26 + 0.2 * noise(vO.xz * 1.3 + vO.y); sn *= DU; a = mix(a, vec3(0.88), sn); r = mix(r, 0.95, sn); n = bulge(n, vP, fbm(vO.xz * 1.4 + vO.y) * 0.05, 1.0);`;
  has("choc", CHOC.replace("DU", "0.8")); has("gold", GLOW);
  has("bark", `${GLOW} a *= 0.6 + 0.9 * noise(vec2(atan(vO.z, vO.x) * 2.0 + vO.x * 5.0, vO.y * 1.2 + vO.z * 5.0)); n = bulge(n, vP, noise(vec2(vO.x * 8.0 + vO.z * 8.0, vO.y)) * 0.05, 1.0);`, { both: true });
  has("cone", `${GLOW} a = mix(vec3(0.72, 0.44, 0.15), vec3(0.42, 0.18, 0.04), fbm(vU * vec2(30.0, 14.0))); r = 0.6; n = bulge(n, vP, noise(vO.xz * 9.0 + vO.y * 7.0) * 0.03, 1.0); ${DUST} a = mix(a, vec3(0.9), clamp(smoothstep(0.05, 0.4, g.y) * 0.3 + sn, 0.0, 1.0) * smoothstep(0.35, 0.6, fbm(vO.xz * 2.0 + vO.y)));`);
  has("stones", `${GLOW} a = mix(vec3(0.55, 0.33, 0.14), vec3(0.24, 0.10, 0.03), fbm(vO.xz * 5.0 + vO.y * 3.0)); n = bulge(n, vP, noise(vO.xz * 11.0 + vO.y * 9.0) * 0.03, 1.0); ${DUST} a = mix(a, vec3(0.9), sn * 0.6);`);
  has("paving", CHOC.replace("DU", "smoothstep(0.42, 0.60, fbm(vO.xz * 0.9 + 8.0))"));
  has("trees", `${GLOW} a = mix(vec3(0.035, 0.085, 0.032), vec3(0.10, 0.17, 0.075), noise(vO.xz * 4.0 + vO.y * 3.0)); a = mix(a, vec3(0.30, 0.36, 0.28), smoothstep(0.1, -0.5, g.y) * 0.7); a = mix(a, vec3(0.90), smoothstep(0.25, 0.8, g.y) * smoothstep(0.42, 0.62, fbm(vO.xz * 2.2 + vO.y * 1.7)) * 0.9); r = 0.6;`);
  has("ground", `${GLOW} n = bulge(n, vP, fbm(vO.xz * 1.6) * 0.14 + noise(vO.xz * 9.0) * 0.03 + noise(vO.xz * 23.0) * 0.012, 1.0); a *= 0.96 + 0.06 * noise(vO.xz * 13.0); vec2 lo_ = smoothstep(vec2(5.6, 5.9), vec2(4.2, 4.5), abs(vO.xz - vec2(${HOME[0]}, ${HOME[1]}))); l = max(l, (soft(vec3(0.0, 1.0, 0.0)) * 0.6 + uSunC * 0.35) * uCafe * uFog.z * lo_.x * lo_.y);`, { code: { last: "c += step(0.985, hash(floor(vP.xz * 22.0))) * pow(max(0.0, noise(vP.xz * 9.0 + uEye.xz * 0.7) - 0.4), 2.0) * dot(l, vec3(0.6));" } });
  has("candles", `${GLOW} a = mix(vec3(0.90, 0.86, 0.78), vec3(0.80, 0.19, 0.24), smoothstep(0.42, 0.52, abs(fract(vU.x + vU.y * 7.0) - 0.5) * 2.0)); r = 0.3; l += CANDLE * uFog.y * pow(smoothstep(0.55, 1.0, vU.y), 2.0) * 1.3;`);
  has("wick", ""); for (const n of ["berry", "straw"]) has(n, `${GLOW} a *= 1.1; r = 0.34; ${DUST} a = mix(a, vec3(0.9), sn * 0.25);`);
  has("stand", GLOW, { gain: 1 }); has("dish", `${GLOW} float rd = length(vO.xz), ri = smoothstep(41.75, 41.85, rd); a = mix(a, vec3(0.86, 0.60, 0.26), ri);`); has("plate", `${GLOW} float rd = length(vO.xz - vec2(${PLATE[0]}.0, ${PLATE[2]}.0)), ri = smoothstep(12.05, 12.1, rd); a = mix(a, vec3(0.86, 0.60, 0.26), ri);`);
  has("counter", `${GLOW} r = 0.16; a *= 0.62;`, { code: { last: "c *= 1.0 - 0.6 * smoothstep(70.0, 170.0, length(vP.xz));" } });

  /* the torte on the square, six layers that can come apart */
  const uGap = val(0), OPEN = "uniform float uGap;", layer = Array.from({ length: 6 }, (_, i) => has(`m${i}`, `${CAKE.replace(GLOW, `${GLOW} vec3 fr = (soft(n) * 0.55 + uSunC * max(0.0, dot(n, uSun)) * 0.55) * uCafe * mix(0.55, 1.0, uFog.z) + CANDLE * uFog.y * 0.30; float fl = step(0.55, abs(g.y)); l = mix(l, fr * mix(0.35, 1.0, uGap) * mix(1.0, 0.55, fl * step(g.y, 0.0)), max(fl * ${i === 5 ? "uGap" : "1.0"}, uGap * 0.7));`)}`, { uniforms: { uGap }, code: { head: OPEN } })), nuts = has("nuts", `${GLOW} a = mix(vec3(0.62, 0.38, 0.17), vec3(0.28, 0.12, 0.035), fbm(vO.xz * 4.0 + vO.y * 3.0)); n = bulge(n, vP, noise(vO.xz * 9.0 + vO.y * 8.0) * 0.04, 1.0);`), rose = has("mrose", `${GLOW} a = vec3(0.62, 0.40, 0.21); r = 0.42;`), top = [layer[5], nuts, rose];

  /* the house that goes home with the visitor */
  const house = [has("x", CAKE.replace(GLOW, `${GLOW} l += soft(n) * 0.42 * smoothstep(0.9, 1.0, uFog.z);`), { gain: 1.2 }), has("xicing", ICE.replace(GLOW, `${GLOW} l += soft(n) * 0.42 * smoothstep(0.9, 1.0, uFog.z);`), { gain: 1.15 }), has("xglass", PANE, { code: { last: PANE2 } }), has("xchoc", CHOC.replace("DU", "0.8")), has("xgold", GLOW), has("xbark", `${GLOW} a *= 0.7 + 0.7 * noise(vO.xz * 5.0);`, { both: true })];
  const sheet = document.createElement("canvas"); sheet.width = 1024; sheet.height = 256; const sx = sheet.getContext("2d")!, note = new THREE.CanvasTexture(sheet); note.anisotropy = 8; S.all.push(note);
  const write = () => { const f = getComputedStyle(document.documentElement).getPropertyValue("--font-head"), t = who.get() ? `${who.get()} háza` : "Cukrászda"; sx.fillStyle = "#000"; sx.fillRect(0, 0, 1024, 256); sx.textAlign = "center"; sx.textBaseline = "middle"; let z = 176; sx.font = `400 ${z}px ${f}`; z = Math.min(z, (z * 900) / sx.measureText(t).width); sx.font = `400 ${z}px ${f}`; for (const [b, c, w] of [[7, "#666", 9], [2, "#fff", 0]] as const) { sx.filter = `blur(${b}px)`; sx.fillStyle = sx.strokeStyle = c; sx.lineWidth = w; if (w) sx.strokeText(t, 512, 136); sx.fillText(t, 512, 136); } sx.filter = "none"; note.needsUpdate = true; };
  write(); who.on(write); document.fonts.ready.then(write).catch(() => {});
  const sign = A.put(new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.28, 5.1).translate(HOME[0] - 3.62, 4.72, HOME[1]), mat(PLAIN, `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D tNote; uniform vec3 uCafe; ${AIR} float hi(vec2 u) { return texture2D(tNote, u).r; } void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), a = vec3(0.075, 0.029, 0.013); float face = step(0.9, abs(n.x) + abs(n.z)) * step(0.02, vU.x); float h = 0.0, ed = 0.0; if (vU.x > 0.0) { vec2 u = vU, s = vec2(2.0 / 1024.0, 2.0 / 256.0); h = hi(u) * FRONT; n = normalize(n + (vec3(0.0, 1.0, 0.0) * (hi(u - vec2(0.0, s.y)) - hi(u + vec2(0.0, s.y))) + cross(vec3(0.0, 1.0, 0.0), n) * (hi(u - vec2(s.x, 0.0)) - hi(u + vec2(s.x, 0.0)))) * 1.6 * FRONT); } float ink = smoothstep(0.30, 0.42, h); a = mix(a, vec3(0.92, 0.86, 0.74), ink); vec3 l = (soft(n) * 0.75 + uSunC * max(0.0, dot(n, uSun)) * 0.5) * uCafe * uFog.z + vec3(1.0, 0.50, 0.17) * uFog.y * 0.62; vec3 c = a * l + mirror(reflect(-v, n), 0.25) * fresnel(max(0.0, dot(n, v)), 0.04) * mix(0.3, 1.0, uFog.z) * 0.6; gl_FragColor = show(c); }`.replace(/FRONT/g, "step(0.5, vF)").replace("varying vec2 vU; uniform sampler2D", "varying vec2 vU; varying float vF; uniform sampler2D"), { ...A.u, uCafe: cafe, tNote: val(note) })), 4);
  (sign.material as THREE.ShaderMaterial).vertexShader = "uniform vec3 uEye; uniform float uTime;\n" + PLAIN.replace("varying vec2 vU;", "varying vec2 vU; varying float vF;").replace("vU = uv;", "vU = uv; vF = step(normal.x, -0.5);");

  /* the server, the glass dome */
  const STEEL = "l = (soft(n) * 0.8 + uSunC * max(0.0, dot(n, uSun)) * 0.5); a = vec3(0.80, 0.78, 0.75); n = bulge(n, vP, noise(vec2(vO.x * 14.0, vO.z * 0.4)) * 0.004, 1.0);", server = [has("server", STEEL, { both: true }), has("grip", STEEL)];
  const dome = has("dome", "l = vec3(0.0); a = vec3(0.0);", { both: true, o: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }, code: { last: "c = mirror(reflect(-v, n), 0.08) * (0.010 + 0.17 * pow(1.0 - nv, 3.0)) * mix(0.35, 0.8, uFog.z);" } }); dome.renderOrder = 14;
  const blot = S.place, spot = A.blot(20, 20, 0.75); void blot; spot.matrix.makeTranslation(PLATE[0], PLATE[1] + 0.06, PLATE[2]);

  /* flames, lights of the café far away, sugar in the air */
  const CAND = [[-3.75, 31.5], [3.75, 31.2], [-3.75, 22.6], [3.8, 22.2], [-3.8, 14.2], [3.8, 13.6], [-3.9, 5.6], [3.9, 5.2], [-10.2, -6.2], [10, -5.8], [-8.2, -13.2], [8, -13.4]];
  const flames = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), mat("varying vec2 vQ; varying float vI; void main() { vQ = position.xy; vI = float(gl_InstanceID); vec4 m = viewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); m.xy += position.xy * vec2(2.6, 2.6); gl_Position = projectionMatrix * m; }", `varying vec2 vQ; varying float vI; ${AIR} void main() { vec2 q = vQ * 2.6; float ti = uTime * 2.2 + vI * 7.0; q.x += (noise(vec2(ti, vI)) - 0.5) * 0.22 * smoothstep(-0.5, 0.9, q.y); float hy = (q.y + 0.62) / (1.45 + 0.2 * noise(vec2(ti * 1.3, 3.0))), wd = 0.30 * sqrt(max(0.0, hy)) * (1.0 - hy) * 1.75; float body = smoothstep(wd, wd * 0.35, abs(q.x)) * step(0.0, hy) * step(hy, 1.0); vec3 c = mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.86, 0.52), smoothstep(0.0, 0.5, body)) * body * 3.0; c = mix(c, vec3(0.10, 0.18, 0.6) * body, smoothstep(0.22, 0.0, hy)); c += vec3(1.0, 0.45, 0.12) * pow(max(0.0, 1.0 - length(q) / 2.6), 2.6) * 0.26; gl_FragColor = vec4(show(c * uFog.y).rgb, 0.0); }`, A.u, over), CAND.length);
  CAND.forEach(([x, z], i) => flames.setMatrixAt(i, new M4().makeTranslation(x, 7.2, z))); A.put(flames, 11);
  A.swarm(46, "float t_ = r.x * 6.2832; p = vec3(cos(t_) * 175.0, mix(4.0, 78.0, r.y * r.y), sin(t_) * 175.0); z = mix(3.0, 8.5, r.z) * mix(0.35, 1.0, uFog.x); b = 0.5 + 0.5 * r.w;".replace("uFog.x", "uGo"), "float d_ = length(q); w = smoothstep(1.0, 0.94, d_) * (0.55 + 0.45 * smoothstep(0.5, 0.95, d_)); c = mix(vec3(1.0, 0.52, 0.16), vec3(1.0, 0.80, 0.52), r.w) * 0.75; w *= b * 0.55;", { glow: true, order: 10 });
  const bokeh = A.scene.children[A.scene.children.length - 1] as THREE.Mesh & { uGo: { value: number } };
  const snow = A.swarm(420, "float t_ = fract(r.y - s * (0.018 + 0.02 * r.w)); float an = r.x * 6.2832, ra = sqrt(r.z) * 35.0; p = vec3(cos(an) * ra + sin(s * 0.4 + r.w * 20.0) * 1.2, t_ * 34.0 + 0.4, sin(an) * ra + cos(s * 0.3 + r.x * 30.0) * 1.2); z = 0.05 + 0.07 * r.w; b = smoothstep(0.0, 0.05, t_) * smoothstep(1.0, 0.9, t_);", "w = smoothstep(1.0, 0.2, length(q)) * b * 0.85; c = vec3(0.95, 0.90, 0.88) * mix(0.55, 0.9, uFog.z);");

  const move = (l: THREE.Object3D[], m: THREE.Matrix4) => l.forEach((o) => o.matrix.copy(m));
  const PATH = [[0.765, 0, 0, 0, 0], [0.785, 0, 1.2, 0, 0], [0.82, 1, 12, 9, 0.1], [0.865, 24, 5, 33, 0.95], [0.895, PLATE[0] - HOME[0], PLATE[1] + 0.9, PLATE[2] - HOME[1], 1.12], [0.91, PLATE[0] - HOME[0], PLATE[1] + 0.02, PLATE[2] - HOME[1], 1.16], [1, PLATE[0] - HOME[0], PLATE[1] + 0.02, PLATE[2] - HOME[1], 1.16]];
  const CAM = [[0, -2.2, 7.4, 49, 0.8, 5.0, 10, 33], [0.03, -2.2, 7.4, 49, 0.8, 5.0, 10, 33], [0.085, -0.6, 3.3, 37, -2.5, 3.5, 22, 42], [0.14, 1.4, 3.1, 27, -6.5, 3.7, 20, 46], [0.19, 0.2, 3.3, 16, 3.5, 3.4, 4, 46], [0.24, 0.6, 5.2, 11.5, 0, 4.2, -5.2, 46], [0.30, 12, 10.5, 16, 0, 8, -5.2, 44], [0.37, 17, 13.5, 8, 0, 9.5, -5.2, 46], [0.43, 13, 17, 14, 0, 7.5, -5, 46], [0.50, -14, 20, 27, 1, 3, 1, 46], [0.56, -26, 30, 56, 0, 5, 2, 42], [0.63, -22, 26, 128, 0, 5, 0, 40], [0.70, 10, 22, 128, 2, 5, 6, 38], [0.77, 32, 12, 72, 9, 3.5, 28, 38], [0.82, 38, 11, 84, 14, 5, 36, 38], [0.90, 25, 1, 96, 33, -10.6, 50, 31], [1, 22, -1, 96, 32.6, -10.4, 50, 29]];
  const t4 = new M4(), back = new M4();

  return {
    scenes: [A.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      gl.clear(); S.cuts([[2, 0.01, 0.01, 0, 0, 0]], p);
      const out = part(p, 0.48, 0.62), day = mix(0.30, 1, out); state.set(mix(1, 0.12, part(p, 0.46, 0.66)), mix(0.95, 0.42, out) * (0.97 + 0.03 * Math.sin(time * 9) * Math.sin(time * 5.3)), day); cafe.value.set(mix(0.72, 1, out), mix(0.84, 0.98, out), mix(1.32, 0.94, out)).multiplyScalar(mix(0.8, 0.62, out)); S.one.uExpo.value = mix(0.86, 0.86, out);
      S.film(CAM, p, w, h, { sx: mx, sy: my, sway: p < 0.5 ? mix(1.2, 0.5, part(p, 0.03, 0.09)) : mix(0.8, 3, part(p, 0.55, 0.64)), time, aside: 0.36 * (1 - part(p, 0.03, 0.085)) + 0.24 * between(p, 0.27, 0.43, 0.04) + 0.14 * between(p, 0.59, 0.68, 0.03) + 0.40 * part(p, 0.84, 0.91), drop: 0.30 * (1 - part(p, 0.03, 0.085)) - 0.2 * between(p, 0.09, 0.43, 0.03) - 0.2 * between(p, 0.59, 0.68, 0.03) + 0.36 * part(p, 0.84, 0.91), wide: p > 0.8 ? 1.5 : 1.6, near: p < 0.5 ? 0.2 : 2, far: 700 });

      const gap = part(p, 0.265, 0.335) * (1 - part(p, 0.415, 0.465)); uGap.value = gap; layer.forEach((o, i) => o.matrix.makeTranslation(0, 0, -5.2).multiply(t4.makeRotationY(gap * (i - 2) * 0.16)).multiply(back.makeTranslation(0, gap * i * 2.5, 5.2))); move([nuts, rose], layer[5].matrix); void top;
      const at = (c: number) => along(PATH, p, c), m = new M4().makeTranslation(HOME[0] + at(1), at(2), HOME[1] + at(3)).multiply(t4.makeRotationY(at(4))).multiply(back.makeTranslation(-HOME[0], 0, -HOME[1])); move([...house, sign], m);
      const inn = (1 - part(p, 0.735, 0.77)) * 50, off = part(p, 0.915, 0.95) * 46, s = m.clone().multiply(t4.makeTranslation(HOME[0], 0.02, HOME[1] + 0.4 + inn + off)); server.forEach((o) => { o.matrix.copy(s); o.visible = p > 0.73 && p < 0.952; });
      dome.matrix.makeTranslation(0, part(p, 0.685, 0.745) * 110, 0); dome.visible = p > 0.5 && p < 0.746; spot.uK.value = 0.8 * part(p, 0.86, 0.91); snow.uGo.value = time; snow.visible = p < 0.70; bokeh.uGo.value = state.x; void lin; void rnd;
      gl.render(A.scene, S.eye);
    },
  };
}
