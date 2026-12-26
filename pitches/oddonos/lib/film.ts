import * as THREE from "three";
import { AIR, BUMP } from "./glsl";
import { box, flavour, pipe } from "./cake";
import { PLAIN, V3, between, lin, mix, part, rnd, studio, val, type Film, type Kit } from "./reel";

/* The film: over the ice cream in the counter as if it were mountains, then how pistachio gets its colour (from the nuts), then a cake
   that is built up, cut open and written on. The cake is the visitor's own, from lib/cake.ts. One unit is a centimetre. */
export const BACK = "#004e9c";
export const SAY = [[0, 0.03], [0.085, 0.22], [0.31, 0.415], [0.45, 0.55], [0.62, 0.75], [0.87, 1]];
export const WARM = [0, 0.1, 0.2, 0.3, 0.42, 0.52, 0.62, 0.75, 1];
const MAKE = 0.265, CAKE = 0.58, M4 = THREE.Matrix4;
export const tell = (_hero: HTMLElement, _p: number) => {};

/* What makes it ice cream: small ice, pits, bits of nut, and deeper colour in the shade. */
const ICE = `uniform vec4 uBits; vec3 cream(vec3 a, vec4 bits, vec3 q, vec3 l) { float f = smoothstep(0.66, 0.72, noise(q.xz * vec2(3.1, 5.3) + q.y * 3.0) * 0.7 + noise(q.xz * 11.0 - q.y * 9.0) * 0.3); a = mix(a, bits.rgb, f * bits.a); a *= 0.93 + 0.14 * noise(q.xz * 7.0 + q.y * 6.0); float k = dot(l, vec3(0.3, 0.6, 0.1)); return mix(a * a / max(0.08, max(a.r, max(a.g, a.b))) * 1.1, a, smoothstep(0.1, 0.95, k)); }
  float grit(vec3 q) { return fbm(q.xz * 1.9 + q.y * 1.5) * 0.09 + noise(q.xz * 17.0 + q.y * 13.0) * 0.016 + noise(q.xz * 41.0 - q.y * 33.0) * 0.006; }`;
const SCOOP = "n = bulge(n, vP, grit(vO), 1.0); a = cream(a, uBits, vO, l); r = 0.40 + 0.25 * noise(vO.xz * 5.0 + vO.y * 4.0); l *= mix(vec3(0.40), l * 0.40, 0.72); l += vec3(0.05, 0.04, 0.03);";
const bits = (id: string) => new THREE.Vector4(...(flavour(id).bits ?? [0, 0, 0, 0]));

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat } = S, q = new THREE.Quaternion(), e = new THREE.Euler();
  /** Lays small things on a surface: n matrices on its upper points, the bigger ones of them on top of the folds. */
  const strew = (g: THREE.BufferGeometry, n: number, seed: number, size: number, sink: number, at: number[], room = [6.8, 14]) => {
    const p = g.attributes.position, m = g.attributes.normal, out: THREE.Matrix4[] = []; for (let i = 0; out.length < n && i < n * 60; i++) { const k = Math.floor(rnd(i, seed) * p.count); if (m.getY(k) < 0.55 || Math.abs(p.getX(k)) > room[0] || Math.abs(p.getZ(k)) > room[1]) continue; q.setFromEuler(e.set(rnd(i, seed + 1) * 6.3, rnd(i, seed + 2) * 6.3, rnd(i, seed + 3) * 6.3)); out.push(new M4().compose(new V3(at[0] + p.getX(k), at[1] + p.getY(k) + sink, at[2] + p.getZ(k)), q, new V3().setScalar(size * (0.85 + 0.3 * rnd(i, seed + 4))))); } return out;
  };
  const NUT = "n = bulge(n, vP, fbm(vO.xy * 6.0 + vO.z * 5.0) * 0.12, 1.0); l = soft(n) * 0.62 + uSunC * max(0.0, dot(n, uSun)) * 0.5; l *= 0.55 + 0.45 * smoothstep(-0.7, 0.6, n.y);";
  const PIST = NUT + " a = mix(vec3(0.42, 0.44, 0.09), vec3(0.24, 0.07, 0.10), smoothstep(0.42, 0.70, fbm(vO.xy * 2.2 + vO.z * 1.7 + vI)) * 0.85); a *= 0.75 + 0.5 * noise(vO.yz * 9.0); r = 0.55;", HAZ = NUT + " a = mix(vec3(0.62, 0.40, 0.20), vec3(0.20, 0.07, 0.025), smoothstep(0.35, 0.62, fbm(vO.xy * 1.8 + vO.z * 1.4 + vI * 3.0))); r = 0.5;", BEAN = NUT + " a = vec3(0.045, 0.018, 0.008); r = 0.34;", SHARD = NUT + " a = vec3(0.055, 0.02, 0.009); r = 0.28;", SHELL = NUT + " a = vec3(0.72, 0.56, 0.36) * (0.8 + 0.4 * noise(vO.xz * 3.0)); r = 0.6;";
  const nuts = (P: ReturnType<typeof S.place>, name: string, spot: string, copies: THREE.Matrix4[], both = false) => P.thing(name, { copies, both, code: { spot } });

  /* ---------- 1. the counter ---------- */
  const A = S.place("shop", { yaw: 150, gain: 0.95, sun: [-0.45, 0.8, 0.35], sunC: [1.35, 1.22, 1.05], fog: [0.55, 0.62, 0.72], fogK: 0.0012 }), G = 0.60;
  A.behind("c = air(d, 3.6) * 0.9;");
  const ROW: [string, string, number, number][] = [["gel1", "strawberry", -1.5, 1], ["gel2", "pistachio", -0.5, 1], ["gel3", "chocolate", 0.5, 1], ["gel4", "mango", 1.5, 1], ["gel3", "hazelnut", -1.5, -1], ["gel4", "stracciatella", -0.5, -1], ["gel1", "coffee", 0.5, -1], ["gel2", "caramel", 1.5, -1], ["gel2", "vanilla", -2.5, -1], ["gel4", "bacio", 2.5, -1], ["gel3", "cookies", -2.5, 1], ["gel1", "pistachio", 2.5, 1]];
  const PX = 18, PZ = 16.6, pans: THREE.Matrix4[] = [], signs: [string, number, number, number][] = [];
  for (const [g, id, i, row] of ROW) {
    const at = [i * PX, row < 0 ? 1.6 : 0, row * PZ], t = A.thing(g, { gain: G, tint: flavour(id).rgb, uniforms: { uBits: val(bits(id)) }, code: { head: ICE, spot: SCOOP } }); t.geometry.translate(-60 * (+g[3] - 1), 0, 0); t.matrix.makeTranslation(at[0], at[1], at[2]); pans.push(new M4().makeTranslation(at[0], at[1], at[2])); signs.push([id, at[0], at[1], at[2]]);
    if (id === "pistachio") { nuts(A, "pist", PIST, strew(t.geometry, 34, 3, 0.95, 0.12, at)); nuts(A, "shell", SHELL, strew(t.geometry, 7, 9, 0.95, 0.2, at), true); }
    if (id === "hazelnut") nuts(A, "hazel", HAZ, strew(t.geometry, 24, 5, 1, 0.25, at)); if (id === "coffee") nuts(A, "bean", BEAN, strew(t.geometry, 26, 6, 0.95, 0.1, at)); if (id === "stracciatella" || id === "chocolate") nuts(A, "shard", SHARD, strew(t.geometry, 24, 7, 1.15, 0.05, at), true);
  }
  A.thing("pan", { copies: pans, gain: 0.9 });
  A.put(new THREE.Mesh(new THREE.PlaneGeometry(260, 67).rotateX(-Math.PI / 2).translate(0, -1.4, 0), mat(PLAIN, `varying vec3 vP; ${AIR} void main() { gl_FragColor = show(vec3(0.02)); }`, A.u)), 5);
  A.put(new THREE.Mesh(new THREE.BoxGeometry(260, 22, 1.4).translate(0, -10.4, 34.0), mat(PLAIN, `varying vec3 vP, vN; ${AIR} void main() { vec3 v = normalize(uEye - vP), n = normalize(vN), a = mix(vec3(0.0, 0.075, 0.33), vec3(0.72), step(abs(n.y), 0.5) * 0.0 + step(0.5, n.y)); vec3 c = a * (soft(n) * 0.8 + uSunC * max(0.0, dot(n, uSun)) * 0.5) + mirror(reflect(-v, n), 0.12) * fresnel(max(0.0, dot(n, v)), 0.05); gl_FragColor = show(c); }`, A.u)), 4);
  const sheet = document.createElement("canvas"); sheet.width = 1024; sheet.height = 256 * 6; const sx2 = sheet.getContext("2d")!, sheetT = new THREE.CanvasTexture(sheet); sheetT.anisotropy = 8; S.all.push(sheetT);
  const label = () => { const face = getComputedStyle(document.documentElement).getPropertyValue("--font-head"); sx2.fillStyle = "#fffdf7"; sx2.fillRect(0, 0, 1024, 1536); sx2.textAlign = "center"; sx2.textBaseline = "middle"; signs.forEach(([id], i) => { const x = (i % 2) * 512 + 256, y = Math.floor(i / 2) * 256 + 128, t = flavour(id).name.split(/ sorbet|,| & /)[0]; let z = 74; sx2.font = `400 ${z}px ${face}`; z = Math.min(z, (z * 440) / sx2.measureText(t).width); sx2.font = `400 ${z}px ${face}`; sx2.fillStyle = "#004e9c"; sx2.fillText(t, x, y + 6); }); sheetT.needsUpdate = true; };
  label(); document.fonts.ready.then(label);
  signs.forEach(([, x, y, z], i) => { const g = new THREE.PlaneGeometry(9.4, 4.7), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 2) + uv.getX(k)) / 2, 1 - (Math.floor(i / 2) + 1 - uv.getY(k)) / 6); const m = A.put(new THREE.Mesh(g, mat(PLAIN, `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D tSheet; ${AIR} void main() { vec3 a = texture2D(tSheet, vU).rgb; a *= a; gl_FragColor = show(a * (soft(normalize(vN)) * 0.7 + 0.42)); }`, { ...A.u, tSheet: val(sheetT) }, { side: THREE.DoubleSide })), 4); m.matrix.makeTranslation(x, y + 2.9, z + 15.7).multiply(new M4().makeRotationX(-0.42)); });
  const mist = A.swarm(12, "float t = fract(r.x + s * 0.018 * (0.6 + r.y)); p = vec3(mix(-46.0, 46.0, r.z) + sin(s * 0.1 + r.w * 6.0) * 4.0, 5.0 + 5.0 * r.w, mix(30.0, -30.0, t)); z = 7.0 + 6.0 * r.y; b = sin(t * 3.14159);", "w = pow(max(0.0, 1.0 - length(q)), 1.6) * b * 0.20 * (0.6 + 0.8 * noise(q * 2.4 + r.xy * 20.0 + uTime * 0.05)) * smoothstep(3.0, 16.0, distance(vP, uEye)); c = vec3(0.80, 0.86, 0.95);");

  /* ---------- 2. where the green comes from ---------- */
  const B = S.place("shop", { yaw: 60, gain: 1.0, sun: [0.5, 0.75, 0.42], sunC: [1.5, 1.38, 1.2], fog: [0.6, 0.62, 0.6], fogK: 0.001 }), blade = val(30), drops = Array.from({ length: 16 }, (_, i) => new V3((rnd(i, 21) - 0.5) * 13, 0, (rnd(i, 22) - 0.5) * 26)), when = val(drops.map((_, i) => 0.292 + 0.052 * rnd(i, 23))), pNow = val(0), LEVEL = 0.75;
  B.behind("c = mix(vec3(0.006, 0.105, 0.40), vec3(0.0, 0.045, 0.22), smoothstep(-0.05, 0.6, d.y));");
  const DONE = `uniform float uBlade; float done(float z) { return smoothstep(uBlade - 0.6, uBlade + 2.2, z); }`;
  const milk = B.thing("gel2", { gain: G, tint: flavour("pistachio").rgb, uniforms: { uBits: val(bits("pistachio")), uBlade: blade, uDrop: val(drops), uWhen: when, uP: pNow }, code: {
    vert: DONE, bend: `float d_ = done(q.z), flat_ = ${LEVEL} + 0.10 * sin(q.x * 0.9 + q.z * 0.5) * sin(q.z * 0.7); q.y = mix(flat_, q.y, d_); m = normalize(mix(vec3(0.0, 1.0, 0.0), m, d_)); vL = mix(vec3(1.05), vL, d_); vO = q;`,
    head: `${ICE} ${DONE} uniform vec3 uDrop[16]; uniform float uWhen[16], uP;`,
    spot: `float g_ = 0.0, w_ = fbm(vO.xz * 0.55) * 3.2 + fbm(vO.xz * 1.9 + 7.0) * 1.1, ring = 0.0; for (int i = 0; i < 16; i++) { float t_ = max(0.0, uP - uWhen[i]), d = distance(vO.xz, uDrop[i].xz); g_ = max(g_, smoothstep(0.0, 2.4, t_ * 105.0 - d - w_ + 1.6)); ring += sin(d * 5.0 - t_ * 900.0) * exp(-d * 0.7 - t_ * 110.0) * step(0.0001, t_); } float dn = done(vO.z); n = bulge(n, vP, mix(ring * 0.10 + fbm(vO.xz * 1.1) * 0.16, grit(vO), dn), 1.0); vec3 base = vec3(0.88, 0.78, 0.58); vec3 green = cream(a, uBits * vec4(1.0, 1.0, 1.0, mix(0.6, 1.0, dn)), vO, l); a = mix(base, green, clamp(g_, 0.0, 1.0)); r = mix(0.16, 0.48, dn); l *= mix(vec3(0.72), mix(vec3(0.40), l * 0.40, 0.72), dn); l += 0.05;` } });
  milk.geometry.translate(-60, 0, 0);
  const drop = nuts(B, "pist", PIST, Array.from({ length: 46 }, () => new M4())) as unknown as THREE.InstancedMesh; B.thing("pan", { gain: 0.9 }).matrix.identity(); B.put(new THREE.Mesh(new THREE.PlaneGeometry(16.6, 31.2).rotateX(-Math.PI / 2), mat(PLAIN, "void main() { gl_FragColor = show(vec3(0.06)); }")), 5);
  B.put(new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2).translate(0, -3.6, 0), mat(PLAIN, `varying vec3 vP; ${AIR} void main() { vec3 v = normalize(uEye - vP); vec2 s = abs(vP.xz) - vec2(9.0, 16.5); float ao = 1.0 - 0.8 * exp(-max(0.0, max(s.x, s.y)) * 0.35); vec3 c = vec3(0.006, 0.105, 0.40) * (0.35 + 0.65 * ao) * mix(1.25, 1.0, smoothstep(20.0, 60.0, length(vP.xz))); vec2 sh = vP.xz - vec2(-7.0, -5.0); c *= 1.0 - 0.45 * (1.0 - smoothstep(-3.0, 5.0, max(abs(sh.x) - 9.0, abs(sh.y) - 16.5))) * (1.0 - step(max(s.x, s.y), 0.0)); gl_FragColor = show(c); }`, B.u)), 5);
  const steel = B.thing("blade", { both: true, code: { spot: "l = soft(n) * 0.7 + uSunC * max(0.0, dot(n, uSun)) * 0.4;", last: "c = pow(c, vec3(1.2)) * 1.15;" } }), grip = B.thing("handle", { code: { spot: "l = soft(n) * 0.7 + uSunC * max(0.0, dot(n, uSun)) * 0.45; a = vec3(0.86, 0.85, 0.81);" } });
  const seat = drops.concat(Array.from({ length: 30 }, (_, i) => new V3((rnd(i, 31) - 0.5) * 14, 0, (rnd(i, 32) - 0.5) * 28))), high = seat.map((s) => { const p = milk.geometry.attributes.position; let best = 1e9, y = 0; for (let k = 0; k < p.count; k += 3) { const d = (p.getX(k) - s.x) ** 2 + (p.getZ(k) - s.z) ** 2; if (d < best) { best = d; y = p.getY(k); } } return y; });

  /* ---------- 3. the cake ---------- */
  const C = S.place("kitchen", { yaw: 20, gain: 0.9, sun: [-0.62, 0.72, 0.42], sunC: [1.2, 1.17, 1.1] }), level = val(20), two = [val(new V3()), val(new V3())], spots = [val(new THREE.Vector4()), val(new THREE.Vector4())], write = val(0), GC = 0.85;
  C.behind("c = mix(vec3(0.006, 0.105, 0.40), vec3(0.0, 0.045, 0.22), smoothstep(-0.05, 0.6, d.y));"); C.thing("table", { gain: GC, tint: [0.012, 0.115, 0.40], rough: 0.5, code: { last: "c = mix(c, vec3(0.006, 0.105, 0.40), smoothstep(15.0, 32.0, length(vP.xz)));" } }); C.thing("board", { gain: GC });
  const LAY = `uniform vec3 uOne, uTwo; uniform vec4 uBitsA, uBitsB; uniform float uLevel; ${ICE}
    void layers(inout vec3 a, inout float r, inout vec3 n, vec3 l, float inside) { float w = fbm(vO.xz * 0.9) * 0.30 - 0.15 + (noise(vec2(vO.x * 3.0 + vO.z * 3.0, vO.y * 3.0)) - 0.5) * 0.10, y = vO.y + w; vec3 q = vO.yxz * vec3(1.0, 1.0, 1.0); float pore = noise(vO.xy * 5.0 + vO.z * 4.0) * 0.5 + noise(vO.zy * 11.0 + vO.x * 9.0) * 0.5;
      vec3 sponge = mix(vec3(0.66, 0.38, 0.13), vec3(0.40, 0.19, 0.055), smoothstep(0.36, 0.72, pore)), one = cream(uOne, uBitsA, vO, l), two = cream(uTwo, uBitsB, vO, l); float s1 = smoothstep(1.92, 2.02, y), s2 = smoothstep(4.88, 4.98, y); a = mix(mix(sponge, one, s1), two, s2);
      n = bulge(n, vP, mix(pore * 0.10, grit(vO) * mix(0.5, 0.8, inside), s1), 1.0); r = mix(0.9, 0.58, s1); }`;
  const cakeU = { uOne: two[0], uTwo: two[1], uBitsA: spots[0], uBitsB: spots[1], uLevel: level, uBits: val(new THREE.Vector4()) }, RISE = "q.y = min(q.y, uLevel);";
  const cut = (name: string, inside: number, both = false) => C.thing(name, { gain: GC, both, uniforms: cakeU, code: { vert: "uniform float uLevel;", bend: RISE + " vO.y = min(vO.y, uLevel);", head: LAY, spot: `layers(a, r, n, l, ${inside.toFixed(1)}); l *= mix(vec3(0.5), l * 0.56, 0.85);` } });
  cut("cake", 0); cut("cutA", 1, true); cut("cutB", 1, true); const slice = [cut("sliceT", 0), cut("sliceA", 1, true), cut("sliceB", 1, true)]; slice.forEach((s) => s.geometry.translate(-60, 0, 0));
  const blobs = C.thing("blobs", { gain: GC, uniforms: { ...cakeU, uSize: val(1) }, code: { vert: "uniform float uSize;", bend: "q.y = 8.05 + (q.y - 8.05) * uSize; if (uSize < 0.01) q = vec3(0.0);", head: LAY, spot: "a = cream(uOne, uBitsA, vO, l); n = bulge(n, vP, grit(vO) * 0.4, 1.0); r = 0.42;" } });
  const paper = document.createElement("canvas"); paper.width = 1152; paper.height = 768; const px = paper.getContext("2d", { willReadFrequently: false })!, note = new THREE.CanvasTexture(paper); note.anisotropy = 8; S.all.push(note); let last = "";
  const words = () => { const c = box.get(), one = flavour(c.flavours[0] ?? "vanilla"), b = flavour(c.flavours[1] ?? c.flavours[0] ?? "vanilla"); two[0].value.set(...(one.rgb as [number, number, number])); two[1].value.set(...(b.rgb as [number, number, number])); spots[0].value.copy(bits(one.id)); spots[1].value.copy(bits(b.id)); const d = b.rgb[1] < 0.2; ink.value.set(...((d ? [0.86, 0.74, 0.55] : [0.05, 0.018, 0.008]) as [number, number, number])); if (last === c.words) return; last = c.words; pipe(px, 1152, 768, c.words); note.needsUpdate = true; };
  const ink = val(new V3(0.05, 0.018, 0.008)); words(); box.on(words); document.fonts.load("400 40px " + getComputedStyle(document.documentElement).getPropertyValue("--font-pipe")).catch(() => []).then(() => { last = ""; words(); });
  const icing = C.thing("note", { gain: GC, uniforms: { tNote: val(note), uWrite: write, uInk: ink }, o: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }, code: { head: "uniform sampler2D tNote; uniform float uWrite; uniform vec3 uInk;", spot: "vec2 u = vec2(vU.x, vU.y); vec2 t = vec2(1.6 / 1152.0, 1.6 / 768.0); float h = texture2D(tNote, u).r; if (h < 0.16 || u.x * 0.86 + (1.0 - u.y) * 0.14 > uWrite) discard; float hx = texture2D(tNote, u + vec2(t.x, 0.0)).r - texture2D(tNote, u - vec2(t.x, 0.0)).r, hy = texture2D(tNote, u + vec2(0.0, t.y)).r - texture2D(tNote, u - vec2(0.0, t.y)).r; n = normalize(vec3(-hx * 2.6, 1.0, hy * 2.6)); a = uInk; r = 0.16; l = soft(n) * 0.75 + uSunC * max(0.0, dot(n, uSun)) * 0.45; l *= mix(0.55, 1.05, smoothstep(0.2, 0.8, h));", last: "c += uSunC * shine(n, v, uSun, 0.2) * 0.10;" } });
  const MID = -85 * (Math.PI / 180) + 19 * (Math.PI / 180);

  return {
    scenes: [A.scene, B.scene, C.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      const base = { sx: mx, sy: my, time }; gl.clear(); S.cuts([[MAKE, 0.03, 0.022, 0.80, 0.82, 0.55], [CAKE, 0.016, 0.02, 0.0, 0.306, 0.612]], p); S.one.uExpo.value = 1;
      if (p < MAKE) {
        S.film([[0, 5, 27, 60, 1, -1, 5, 34], [0.03, 5, 27, 60, 1, -1, 5, 34], [0.085, -44, 14, 26, -20, 5, 8, 42], [0.15, -14, 10.5, 27, 6, 5, 4, 50], [0.20, 20, 11.5, 24, 8, 4, -6, 50], [0.235, 8, 11, 6, -9, 4, 12, 46], [MAKE, -7, 6.5, 14, -9.6, 3.2, 17, 40]], p, w, h, { ...base, sway: mix(3, 1, part(p, 0.03, 0.1)), aside: 0.40 * (1 - part(p, 0.03, 0.085)), drop: 0.36 * (1 - part(p, 0.03, 0.085)), wide: 1.7, near: 0.3, far: 700 });
        mist.uGo.value = time; gl.render(A.scene, S.eye);
      } else if (p < CAKE) {
        S.film([[MAKE, 0, 34, 10, 0, 0, 0, 40], [0.34, 14, 22, 26, 0, 0, 0, 38], [0.41, 20, 15, 28, 1, 1, 2, 36], [0.49, -14, 14, 27, 0, 2, 1, 36], [0.545, -10, 9, 21, 2, 3, 2, 36], [CAKE, -3, 6, 13, 3, 4, 2, 36]], p, w, h, { ...base, sway: 1.5, aside: 0.34 * between(p, 0.29, 0.565, 0.02), drop: -0.2, wide: 1.55, near: 0.3, far: 500 });
        const b = mix(20, -21, lin(p, 0.425, 0.515)); blade.value = b; pNow.value = p; const wob = Math.sin(b * 0.9) * 2.6;
        seat.forEach((s, i) => { const t = i < 16 ? when.value[i] : 0.300 + 0.075 * rnd(i, 41), f = Math.max(0, t - p) * 1500, done = part(s.z, b - 0.6, b + 2.2), y = mix(LEVEL + 0.18 - 0.35 * lin(p, t, t + 0.02), high[i] + 0.12, done) + f * (0.4 + f * 0.012); q.setFromEuler(e.set(rnd(i, 42) * 6 + f * 0.12, rnd(i, 43) * 6, rnd(i, 44) * 6 + f * 0.09)); drop.setMatrixAt(i, new M4().compose(new V3(s.x, y, s.z), q, new V3().setScalar(p > t - 0.05 ? 0.95 : 0.0001))); }); drop.instanceMatrix.needsUpdate = true;
        const lift = part(p, 0.512, 0.545) * 34 + (1 - part(p, 0.405, 0.43)) * 40, m = new M4().makeTranslation(wob, 4.6 + lift, b - 0.4).multiply(new M4().makeRotationY(0.12 + wob * 0.03)).multiply(new M4().makeRotationX(-0.62)).multiply(new M4().makeTranslation(0, 0, 13)); steel.matrix.copy(m); grip.matrix.copy(m);
        gl.render(B.scene, S.eye);
      } else {
        S.film([[CAKE, 0, 9, 46, 0, 4, 0, 34], [0.67, 22, 17, 44, 1, 4, 0, 34], [0.735, 20, 13, 42, 2, 3, 2, 32], [0.80, 3, 38, 24, 0, 7, 0, 32], [0.86, 0, 40, 27, 0, 5, 0, 32], [0.93, 4, 32, 45, 0, 2.5, 2.5, 34], [1, 4, 32, 45, 0, 2.5, 2.5, 34]], p, w, h, { ...base, sway: 2.4, aside: 0.26 * between(p, 0.61, 0.77, 0.03) + 0.42 * part(p, 0.86, 0.93), drop: p > 0.8 ? 0.42 * part(p, 0.86, 0.93) : -0.2 * between(p, 0.61, 0.77, 0.03), wide: 1.75, near: 1, far: 500 });
        level.value = mix(0.02, 8.3, lin(p, 0.585, 0.665)); blobs.u.uSize.value = part(p, 0.67, 0.695); blobs.visible = p > 0.67; write.value = lin(p, 0.775, 0.85) * 1.05; icing.visible = p > 0.77;
        const out = part(p, 0.69, 0.735) * 6.2, a = MID, m = new M4().makeTranslation(Math.cos(a) * out, 0, -Math.sin(a) * out).multiply(new M4().makeRotationY(a + part(p, 0.70, 0.745) * 0.35)); slice.forEach((s) => s.matrix.copy(m)); gl.render(C.scene, S.eye);
      }
    },
  };
}
