import * as THREE from "three";
import { AIR } from "./glsl";
import { BOUGHS } from "./boughs";
import { D, FLOOR, LONG, TOP, W, WIDE, wish } from "./floor";
import { V3, between, lin, mix, part, rnd, studio, val, type Film, type Kit } from "./reel";

/* The film: aspens stand in a sitting room, their gold leaves lie where the floor should be. A gust lifts them, the bare floor and its heating pipes show, and the leaves come back as oak blocks. A carpet as wide as the room rolls out, the furniture floats home, and the visitor turns the whole floor over with one press. One unit is a centimetre. */
export const BACK = "#2c4a63";
export const SAY = [[0, 0.03], [0.225, 0.285], [0.415, 0.475], [0.655, 0.715], [0.805, 0.865], [0.93, 1]];
export const WARM = [0, 0.08, 0.15, 0.2, 0.26, 0.33, 0.4, 0.47, 0.55, 0.6, 0.64, 0.7, 0.78, 0.85, 0.92, 1];
export const tell: ((hero: HTMLElement, p: number) => void) | undefined = undefined;
const M4 = THREE.Matrix4, move = (x: number, y: number, z: number) => new M4().makeTranslation(x, y, z);
const CARPET = 600, THICK = 2.4, CORE = 6;

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), A = S.place("air", { yaw: 60, gain: 1, sun: [0.36, 0.585, -0.74], sunC: [2.6, 2.3, 1.8], fogK: 0 });
  A.behind("c = air(d, 1.2) * vec3(1.0, 1.0, 1.02);", 1.15);
  const uLit = val(new V3(1, 0, 0)), uGust = val(0), uRise = val(0), uHeat = val(0), uLay = val(0), uFlip = val(0), uFrom = val(0), uTo = val(0), uRoll = val(-1), uSofa = val(0);
  const ground = { uHalf: val(new THREE.Vector2(W, D)), tOak: val(S.tex("oak")), tPlank: val(S.tex("plank")), tWeave: val(S.tex("weave")), tWeaveN: val(S.tex("weave_n")), tStone: val(S.tex("screed")), tLA: val(S.tex("floorA_l", "no")), tLB: val(S.tex("floorB_l", "no")), tLC: val(S.tex("floorC_l", "no")), uLit, uSofa };

  /* ---------- the room, the trees, the furniture */
  const LIFT = "l = pow(l, vec3(0.70)) * 1.02;";
  for (const n of ["wallb", "walll", "wallr", "wallf"]) A.thing(n, { gain: 1.0, code: { spot: "a *= 0.96 + 0.08 * noise(vP.xy * 0.05 + vP.zz * 0.05); r = 1.0; l = pow(l, vec3(0.70)) * 1.02;" } });
  A.thing("ceil", { code: { spot: LIFT } }); A.thing("trim", { code: { spot: LIFT + "l *= smoothstep(-1.0, 5.0, vP.y) * 0.35 + 0.65;" } }); A.thing("knob", { code: { spot: LIFT } });
  const trees = [0, 1, 2, 3, 4].flatMap((i) => ["trunk" + i, "bough" + i]).filter((n) => kit.list.things.some((t) => t.name === n)).map((n) => ({ i: Number(n.slice(5)), m: A.thing(n, { gain: 1.05, code: { spot: n[0] === "t" ? LIFT + "l *= smoothstep(0.0, 14.0, vO.y) * 0.45 + 0.55; a *= mix(vec3(0.62, 0.60, 0.50), vec3(1.0), smoothstep(-4.0, 26.0, vO.y + 9.0 * noise(vO.xz * 0.3)));" : LIFT } }) }));
  const goods = kit.list.things.filter((t) => /^(sofa|modern|mid_|potted)/.test(t.name)).map((t) => ({ name: t.name, home: new M4().fromArray(t.home!), m: A.thing(t.name, { both: /potted/.test(t.name), gain: /sofa/.test(t.name) ? 1.4 : 1.05, code: { spot: LIFT } }) }));
  const ORDER: Record<string, number[]> = { mode: [0, 190, 0.07], sofa: [0.16, 210, -0.05], mid_: [0.3, 170, 0.12], pott: [0.4, 220, -0.1] };

  /* ---------- what lies below: a bare floor with heating pipes, and forest litter on top of it at first */
  const lie = (y: number) => new THREE.PlaneGeometry(2 * W, 2 * D).rotateX(-Math.PI / 2).translate(0, y, 0), PLACE = "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }";
  const AWAY = "float away(vec2 x) { return 0.52 * length(x - vec2(-60.0, 60.0)) / 380.0 + 0.10 * noise(x * 0.04) + 0.05 * noise(x * 0.21); }";
  A.put(new THREE.Mesh(lie(0), S.mat(PLACE, `varying vec3 vP; uniform float uHeat, uLay; ${AIR} ${FLOOR} void main() { vec2 x = vP.xz; vec3 a = texture2D(tStone, x / 160.0).rgb; a = mix(vec3(dot(a, vec3(0.4, 0.4, 0.2))), a, 0.35); a = a * a * 1.7 + 0.055; a *= 0.75 + 0.5 * fbm(x * 0.02); vec3 l = lamp(x); float row = abs(mod(x.y + 10.0, 20.0) - 10.0), in_ = smoothstep(284.0, 268.0, abs(x.x)); l *= 1.0 - 0.55 * smoothstep(2.6, 0.6, row) * in_;
    vec3 c = a * l + vec3(1.0, 0.20, 0.03) * uHeat * in_ * (0.34 * exp(-row / 1.6) + 0.07 * exp(-row / 6.0)); gl_FragColor = show(c); }`, { ...A.u, ...ground, uHeat, uLay })));
  A.thing("pipes", { uniforms: { uLit, tLA: ground.tLA, tLB: ground.tLB, tLC: ground.tLC, uHeat }, code: { head: "uniform float uHeat; uniform sampler2D tLB;", spot: "vec3 lb = texture2D(tLB, vec2((vP.x + 300.0) / 600.0, (vP.z + 220.0) / 440.0)).rgb; l = lb * lb * 4.0 * (0.45 + 0.65 * max(0.0, n.y)); a = mix(vec3(0.62, 0.60, 0.55), vec3(0.75, 0.30, 0.10), uHeat * 0.6);", last: "c += vec3(1.35, 0.22, 0.02) * uHeat * (0.35 + 0.65 * nv) * (0.85 + 0.15 * sin(uTime * 1.7 + vP.x * 0.02));" } });
  const litter = A.put(new THREE.Mesh(lie(2.1), S.mat(PLACE, `varying vec3 vP; uniform sampler2D tLitter; uniform float uGust; ${AIR} ${FLOOR} ${AWAY} void main() { vec2 x = vP.xz; float b = away(x) - (uGust * 1.5 - 0.12); if (b < 0.0) discard; vec3 a = texture2D(tLitter, x / 128.0).rgb; a *= a; float g = dot(a, vec3(0.4, 0.4, 0.2)); a = mix(a, vec3(1.0, 0.60, 0.10) * g * 1.8, 0.62) * (0.7 + 0.5 * fbm(x * 0.03)); gl_FragColor = show(a * lamp(x) * mix(0.35, 1.0, smoothstep(0.0, 0.05, b))); }`, { ...A.u, ...ground, uGust, tLitter: val(S.tex("litter")) })));

  /* ---------- leaves: on the ground, on the boughs, and a few always on their way down */
  const LAIN = 4300, HUNG = BOUGHS.length * 3, DOWN = 70, N = LAIN + HUNG + DOWN, leaf = new THREE.InstancedBufferGeometry(), sheet = new THREE.PlaneGeometry(2, 2.7, 2, 4).translate(0, -0.35, 0); leaf.index = sheet.index; leaf.setAttribute("position", sheet.attributes.position); leaf.instanceCount = N;
  const at = new Float32Array(N * 4), dice = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) dice[i] = rnd(i, 3);
  for (let i = 0; i < N; i++) {
    if (i < LAIN) { const u = rnd(i, 31), v = rnd(i, 32); at.set([(Math.pow(u, 0.9) * 2 - 1) * (W - 3), 2.2 + 1.5 * rnd(i, 33), (1 - 2 * Math.pow(v, 1.25)) * (D - 3), 0], i * 4); }
    else if (i < LAIN + HUNG) { const b = BOUGHS[Math.floor((i - LAIN) / 3)], q = (k: number) => (rnd(i, k) - 0.5) * 17; at.set([b[1] + q(34), b[2] + q(35) - 4, b[3] + q(36), 1], i * 4); }
    else at.set([-150 + 420 * rnd(i, 37), 0, -190 + 330 * rnd(i, 38), 2], i * 4);
  }
  leaf.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4)); leaf.setAttribute("aR", new THREE.InstancedBufferAttribute(dice, 4));
  const TURN = "vec3 spin(vec3 p, vec3 k, float a) { return p * cos(a) + cross(k, p) * sin(a) + k * dot(k, p) * (1.0 - cos(a)); }";
  const leaves = A.put(new THREE.Mesh(leaf, S.mat(`attribute vec4 aAt, aR; uniform float uGust, uRise; varying vec3 vP, vN; varying vec2 vQ; varying vec4 vR; varying float vUp; float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); } ${AWAY} ${TURN}
    void main() { vec4 r = aR; vR = r; vQ = position.xy; float s = mix(2.6, 4.1, r.x), yaw = r.y * 6.283; vec3 q = vec3(position.x, 0.16 * position.x * position.x * (0.4 + r.z) + 0.10 * position.y * position.y * (r.w - 0.3), -position.y) * s, n = normalize(vec3(-0.32 * position.x, 1.0, 0.2 * position.y * (r.w - 0.3))), o = aAt.xyz; vec3 ax = normalize(vec3(r.x - 0.5, 0.2 * (r.w - 0.5), r.z - 0.5)); float ang = 0.35 * (r.w - 0.4), fade = 1.0; vUp = 0.0;
      if (aAt.w < 0.5) { float t = clamp((uGust * 1.5 - 0.12 - away(o.xz) + 0.06 * r.x) / (0.42 + 0.25 * r.y), 0.0, 1.0); vUp = smoothstep(0.0, 0.08, t); vec2 c = o.xz - vec2(20.0, 0.0); float a = 3.6 * t * t * (0.7 + 0.6 * r.z), k = mix(1.0, 0.35 + 0.5 * r.x, t); c = mat2(cos(a), -sin(a), sin(a), cos(a)) * c * k; o.xz = c + vec2(20.0, 0.0); o.y += 250.0 * pow(t, 1.35) * (0.55 + 0.7 * r.w); ang += vUp * (uTime * 2.2 * (r.y - 0.3) + t * 16.0 * (r.x + 0.3)); fade = 1.0 - smoothstep(0.82, 1.0, t); fade *= smoothstep(262.0, 240.0, o.y); }
      else if (aAt.w < 1.5) { ax = normalize(vec3(r.x - 0.5, 0.3, r.z - 0.5)); ang = 1.45 + 0.5 * (r.y - 0.5) + 0.22 * sin(uTime * (1.6 + r.z) + r.x * 40.0); s *= 0.85; o.y += uRise; vUp = 1.0; }
      else { float t = fract(uTime * (0.035 + 0.025 * r.z) + r.w); o.y = mix(215.0, 4.0, t); o.x += 26.0 * sin(t * 17.0 + r.x * 6.0); o.z += 18.0 * cos(t * 13.0 + r.y * 6.0); ang = 0.9 * sin(t * 17.0 + r.x * 6.0 + 1.0) + uTime * 0.4; vUp = 1.0; fade = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.02, 0.2, uGust)); }
      q = vec3(cos(yaw) * q.x - sin(yaw) * q.z, q.y, sin(yaw) * q.x + cos(yaw) * q.z); n = vec3(cos(yaw) * n.x - sin(yaw) * n.z, n.y, sin(yaw) * n.x + cos(yaw) * n.z); q = spin(q, ax, ang) * fade; vN = spin(n, ax, ang); vP = o + q; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vN; varying vec2 vQ; varying vec4 vR; varying float vUp; ${AIR} ${FLOOR} void main() { vec2 q = vQ; float th = atan(q.x, q.y), e = 0.90 + 0.13 * exp(-th * th * 14.0) - 0.05 * cos(th * 2.0) + 0.018 * sin(th * 26.0), d = length(q * vec2(1.0, 0.98)); bool stem = abs(q.x + 0.06 * sin(q.y * 3.0)) < 0.035 && q.y < -0.8; if (d > e && !stem) discard;
      vec3 a = mix(vec3(0.80, 0.42, 0.018), vec3(0.72, 0.21, 0.012), smoothstep(0.55, 1.0, vR.x)); a = mix(a, vec3(0.46, 0.44, 0.05), step(0.90, vR.y)); a = mix(a, vec3(0.20, 0.10, 0.035), step(0.93, vR.z)); a *= 0.72 + 0.5 * vR.w;
      float side = abs(q.x), rib = smoothstep(0.045, 0.0, side), v = abs(fract((q.y - side * 0.85) * 2.6) - 0.5), web = smoothstep(0.42, 0.5, v) * smoothstep(1.0, 0.2, side); a *= 1.0 + 0.35 * rib + 0.22 * web; a *= mix(1.0, 0.55, smoothstep(0.12, 0.0, e - d) * step(0.6, vR.z)); a *= 1.0 - 0.6 * step(0.86, noise(q * 5.0 + vR.xy * 50.0)) * step(0.5, vR.y); if (stem) a = vec3(0.42, 0.24, 0.05);
      vec3 v3 = normalize(uEye - vP), n = normalize(vN); if (dot(n, v3) < 0.0) n = -n; vec3 low = lamp(vP.xz) * (0.62 + 0.45 * abs(n.y)) * mix(0.55, 1.05, smoothstep(2.0, 3.6, vP.y)); vec3 win = normalize(vec3(100.0, 140.0, -235.0) - vP); float wd = length(vec3(100.0, 140.0, -235.0) - vP), k = 26000.0 / (18000.0 + wd * wd), fr = max(0.0, dot(n, win)), bk = max(0.0, dot(-n, win));
      vec3 high = vec3(0.34, 0.35, 0.36) + vec3(1.0, 1.0, 1.05) * k * (fr * 0.9 + bk * vec3(1.15, 0.95, 0.35)); vec3 c = a * mix(low, high, vUp); float nv = max(dot(n, v3), 0.0); c += (0.02 + 0.3 * pow(1.0 - nv, 5.0)) * mix(low, high, vUp) * 0.5; gl_FragColor = show(c); }`, { ...A.u, ...ground, uGust, uRise }, { side: THREE.DoubleSide })));

  /* ---------- 60 by 12 blocks in herringbone, cornerwise. Every floor of the last picture is carried by them. */
  const cells: number[][] = [], K = LONG / WIDE, c45 = Math.SQRT1_2;
  for (let m = -9; m < 9; m++) for (let j = -46; j < 46; j++) for (const flat of [true, false]) {
    const u = flat ? j + 2 * K * m + K / 2 : j + 0.5, v = flat ? j + 0.5 : j - (2 * K - 1) + 2 * K * m + K / 2, x = (u + v) * WIDE * c45, z = (v - u) * WIDE * c45;
    if (Math.abs(x) < W + 26 && Math.abs(z) < D + 26) cells.push([x, z, flat ? Math.PI / 4 : -Math.PI / 4]);
  }
  const block = new THREE.InstancedBufferGeometry(), cube = new THREE.BoxGeometry(LONG + 0.16, 1.2, WIDE + 0.16); block.index = cube.index; for (const n of ["position", "normal"]) block.setAttribute(n, cube.attributes[n]); block.instanceCount = cells.length;
  const bAt = new Float32Array(cells.length * 4), bR = new Float32Array(cells.length * 4); cells.forEach(([x, z, a], i) => { bAt.set([x, z, a, Math.max(0, Math.min(1, ((x + W) / (2 * W)) * 0.62 + ((z + D) / (2 * D)) * 0.24 + 0.14 * rnd(i, 41)))], i * 4); for (let k = 0; k < 4; k++) bR[i * 4 + k] = rnd(i, 42 + k); });
  block.setAttribute("aB", new THREE.InstancedBufferAttribute(bAt, 4)); block.setAttribute("aR", new THREE.InstancedBufferAttribute(bR, 4));
  const blocks = A.put(new THREE.Mesh(block, S.mat(`attribute vec4 aB, aR; uniform float uLay, uFlip; varying vec3 vP, vN, vO; varying vec2 vX; varying float vT, vSide, vR; ${TURN}
    void main() { vec3 q = position, n = normal; vO = position; vSide = normal.y; vR = aR.x; float t = clamp((uLay * 1.22 - aB.w) / 0.22, 0.0, 1.0), c = cos(aB.z), s = sin(aB.z); vT = t; float f = clamp(uFlip * 1.75 - length(aB.xy - vec2(40.0, 60.0)) / 420.0, 0.0, 1.0); f = f * f * (3.0 - 2.0 * f) * 3.14159265; q = spin(q, vec3(1.0, 0.0, 0.0), f); n = spin(n, vec3(1.0, 0.0, 0.0), f); q.y += 6.5 * sin(f);
      q = vec3(c * q.x + s * q.z, q.y, -s * q.x + c * q.z); n = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z); vX = aB.xy + q.xz; float w = 1.0 - t, fall = 1.0 - t * t; vec3 ax = normalize(aR.xyz - 0.5 + vec3(0.01)); float a = w * w * (5.0 + 5.0 * aR.w); q = spin(q, ax, a) * smoothstep(0.0, 0.35, t); n = spin(n, ax, a);
      float o = 1.9 * w; vec2 h = aB.xy * mat2(cos(o), -sin(o), sin(o), cos(o)) * (1.0 - 0.35 * w); vec3 p = vec3(h.x, ${(TOP - 0.6).toFixed(2)} + fall * (130.0 + 110.0 * aR.y), h.y) + q; vP = p; vN = n; gl_Position = t <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    `varying vec3 vP, vN, vO; varying vec2 vX; varying float vT, vSide, vR; uniform float uFrom, uTo, uRoll, uHeat, uFlip; ${AIR} ${FLOOR} void main() { if (vT > 0.999 && ((uFlip <= 0.0 && abs(vSide) < 0.5) || abs(vP.x) > 299.0 || abs(vP.z) > 219.0)) discard; vec3 n = normalize(vN), a; vec2 tilt; float r, gloss, far = length(uEye - vP), home = smoothstep(0.90, 1.0, vT);
      floorLook(vSide > 0.0 ? uFrom : uTo, vX, smoothstep(110.0, 45.0, far), a, tilt, r, gloss); vec3 l = lamp(vX); if (uRoll > -0.5) { float d = vX.x - (uRoll - 300.0); l *= 1.0 - 0.75 * exp(-abs(d - 6.0) / 11.0) * step(-2.0, d); }
      vec3 up = vec3(0.34, 0.35, 0.36) + vec3(1.0) * max(0.0, dot(n, normalize(vec3(100.0, 140.0, -235.0) - vP))) * 0.75; l = mix(up, l, home * smoothstep(0.2, 0.95, abs(n.y))); vec3 c;
      if (abs(vSide) < 0.5) { a = mix(vec3(0.40, 0.25, 0.12), vec3(0.24, 0.14, 0.06), step(0.5, fract(vO.y * 2.4))) * (0.8 + 0.4 * noise(vO.xz * vec2(0.4, 3.0))); c = a * l * 0.8; } else c = home > 0.5 && abs(n.y) > 0.9 ? laid(a, tilt, r, gloss, vP, l) : a * l + 0.035 * (0.4 + max(0.0, n.y));
      c = mix(c, vec3(0.80, 0.40, 0.02) * l, 1.0 - smoothstep(0.25, 0.75, vT)); c += vec3(1.0, 0.22, 0.03) * uHeat * 0.05 * home * step(0.5, abs(vSide)); gl_FragColor = show(c); }`, { ...A.u, ...ground, uLay, uFlip, uFrom, uTo, uRoll, uHeat })));

  /* ---------- the carpet on its roll: flat behind, wound up in front, with the shop's name on its back */
  const pen = document.createElement("canvas"); pen.width = 2048; pen.height = 512;
  const g2 = pen.getContext("2d")!, face = () => { g2.clearRect(0, 0, 2048, 512); g2.fillStyle = "#fff"; g2.textBaseline = "middle"; const f = getComputedStyle(document.body).fontFamily, h = getComputedStyle(document.documentElement).getPropertyValue("--font-head") || f; g2.font = `800 250px ${h}`; const w = g2.measureText("GREYFOLD FLOORING").width; g2.setTransform(1980 / w, 0, 0, 1, 34, 0); g2.fillText("GREYFOLD FLOORING", 0, 262); g2.setTransform(1, 0, 0, 1, 0, 0); };
  face(); const print = new THREE.CanvasTexture(pen); print.wrapS = print.wrapT = THREE.RepeatWrapping; print.anisotropy = 8; document.fonts.ready.then(() => { face(); print.needsUpdate = true; }).catch(() => {}); S.all.push(print);
  const strip = new THREE.PlaneGeometry(1, 1, 900, 1), roll = A.put(new THREE.Mesh(strip, S.mat(`uniform float uRoll, uDrop; varying vec3 vP, vN; varying vec2 vX; varying float vWound; void main() { float s = (position.x + 0.5) * ${CARPET.toFixed(1)}, z = position.y * 438.0, k = ${(THICK / Math.PI).toFixed(6)}, L = ${CARPET.toFixed(1)}; vX = vec2(s - 300.0, z); vec3 p, n; vWound = 0.0;
      if (s <= uRoll) { p = vec3(s - 300.0, ${(TOP + 1.0).toFixed(1)}, z); n = vec3(0.0, 1.0, 0.0); } else { float R = sqrt(${(CORE * CORE).toFixed(1)} + (L - uRoll) * k), r = sqrt(${(CORE * CORE).toFixed(1)} + (L - s) * k), a = 2.0 / k * (R - r); p = vec3(uRoll - 300.0 + sin(a) * r, ${(TOP + 1.0).toFixed(1)} + R - cos(a) * r, z); n = vec3(-sin(a), cos(a), 0.0); vWound = a; } p.y += uDrop; vP = p; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    `varying vec3 vP, vN; varying vec2 vX; varying float vWound; uniform sampler2D tPrint; uniform float uRoll, uDrop; ${AIR} ${FLOOR} void main() { if (vP.x > 299.0 || vP.x < -299.0) discard; vec3 n = normalize(vN), v = normalize(uEye - vP), a, c; float far = length(uEye - vP); bool back = dot(n, v) < 0.0; vec2 tilt; float r, gloss; vec3 l = lamp(vec2(clamp(vP.x + 10.0, -298.0, 298.0), vP.z));
      if (!back) { floorLook(4.0, vX, smoothstep(110.0, 45.0, far), a, tilt, r, gloss); float d = (uRoll - 300.0) - vP.x; l *= 1.0 - 0.55 * exp(-max(0.0, d) / 9.0) * step(vWound, 0.001); c = vWound > 0.0 ? a * l * 0.35 : laid(a, tilt, r, gloss, vP, l); }
      else { n = -n; vec2 u = vec2(vP.z, vX.x) / 19.0; vec3 w = texture2D(tWeave, u).rgb; w *= w; a = w * vec3(1.12, 0.98, 0.76); float ink = texture2D(tPrint, vec2((219.0 - vP.z) / 219.0, vX.x / 55.0)).a; a = mix(a, vec3(0.045, 0.085, 0.16) * (0.6 + 2.0 * w.g), ink * 0.92); vec3 wn = texture2D(tWeaveN, u).rgb * 2.0 - 1.0; n = normalize(n + vec3(0.0, wn.y, wn.x) * 0.35);
        vec3 k = vec3(0.30, 0.31, 0.33) * (0.55 + 0.45 * n.y) + vec3(0.95) * max(0.0, dot(n, normalize(vec3(100.0, 140.0, -235.0) - vP))) * 26000.0 / (18000.0 + dot(vP - vec3(100.0, 140.0, -235.0), vP - vec3(100.0, 140.0, -235.0))) + l * 0.30 * max(0.0, 0.4 - n.y); k *= mix(0.25, 1.0, smoothstep(0.0, 9.0, vP.y - ${TOP.toFixed(1)})); c = a * k * 1.25; }
      gl_FragColor = show(c); }`, { ...A.u, ...ground, uRoll, uDrop: val(0), tPrint: val(print) }, { side: THREE.DoubleSide })));
  const uDrop = (roll.material as THREE.ShaderMaterial).uniforms.uDrop;

  const CAM = [[0, -34, 116, 334, 4, 104, -60, 45], [0.03, -34, 116, 334, 4, 104, -60, 45], [0.075, 34, 62, 236, 88, 78, -80, 48], [0.13, 78, 24, 178, 108, 74, -80, 56], [0.185, 40, 60, 210, 60, 74, -60, 58], [0.235, 30, 92, 230, 10, 6, -40, 50], [0.285, 60, 74, 214, 0, 4, -40, 50], [0.335, 110, 26, 196, -40, 16, -40, 54], [0.385, 60, 60, 226, -20, 10, -40, 54], [0.43, -30, 176, 262, 26, 0, -20, 48], [0.475, -10, 176, 256, 30, 0, -24, 48], [0.515, 210, 44, 60, -120, 24, 0, 56],
    [0.555, 268, 15, 44, -40, 24, 6, 58], [0.608, 262, 15, 40, -40, 22, 8, 58], [0.632, 288, 74, 44, 40, 4, 4, 58], [0.66, 256, 92, 116, 24, 0, -50, 52], [0.71, 190, 96, 172, 20, 4, -64, 50], [0.765, 40, 112, 318, 30, 92, -60, 46], [0.86, -8, 112, 328, 24, 88, -60, 45], [0.93, -40, 118, 330, 22, 74, -60, 45], [1, -40, 118, 330, 22, 74, -60, 45]];
  const ask = new URLSearchParams(location.search).get("floor"); if (ask) wish.floor = Number(ask); // ?floor=3 opens the last picture with that floor
  let from = 0, to = 0, since = -1, last = 0; const T = new M4(), E = new THREE.Euler();
  return {
    scenes: [A.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      gl.clear(); S.one.uFade.value = 0; S.one.uExpo.value = 1.12;
      const gust = lin(p, 0.105, 0.285), rise = part(p, 0.15, 0.265), lay = lin(p, 0.275, 0.415), roll_ = lin(p, 0.528, 0.638), back = part(p, 0.79, 0.86);
      uGust.value = gust; uRise.value = rise * 330; uLay.value = lay; uHeat.value = part(p, 0.225, 0.262) * (1 - part(p, 0.36, 0.43)); uLit.value.set(1 - part(p, 0.13, 0.23), 0, back); uLit.value.y = 1 - uLit.value.x - uLit.value.z; uSofa.value = back;
      leaves.visible = p < 0.3; litter.visible = p < 0.26; blocks.visible = p > 0.27; for (const t of trees) { t.m.visible = p < 0.27; t.m.matrix.makeTranslation(0, uRise.value * (1 + 0.12 * t.i), 0); }
      roll.visible = p > 0.478 && p < 0.65; uRoll.value = roll.visible && roll_ > 0 ? mix(0, CARPET, roll_ * roll_ * (1.6 - 0.6 * roll_)) : 0; uDrop.value = 230 * (1 - part(p, 0.478, 0.52)); if (!roll.visible) uRoll.value = -1;
      for (const g of goods) { g.m.visible = p > 0.735; if (!g.m.visible) continue; const o = ORDER[g.name.slice(0, 4)] ?? [0.2, 200, 0], u = lin(p, 0.735 + o[0] * 0.09, 0.815 + o[0] * 0.11), e = 1 - part(u, 0, 1), sw = e * (1 - e) * 4; E.set(o[2] * sw * Math.sin(time * 0.9 + o[0] * 9), e * 0.5, o[2] * sw * Math.cos(time * 0.8 + o[1])); const x = g.home.elements; T.makeRotationFromEuler(E); g.m.matrix.copy(g.home).setPosition(0, 0, 0).premultiply(T).setPosition(x[12], x[13] + TOP + e * (o[1] + 60) + sw * 3 * Math.sin(time * 1.4 + o[0] * 20), x[14] + e * 40); }
      /* which floor lies there: oak, then the carpet, then boards or what the visitor picked */
      const goal = p < 0.644 ? 0 : p < 0.895 ? 4 : wish.floor < 0 ? 1 : wish.floor, jump = p < 0.7 || time < last; last = time;
      if (jump) { from = to = goal; since = -1; } else if (since < 0 && goal !== from) { to = goal; since = time; }
      if (since >= 0 && time - since > 2.2) { from = to; since = -1; } uFrom.value = from; uTo.value = to; uFlip.value = since < 0 ? 0 : (time - since) / 2.2;
      S.film(CAM, p, w, h, { sx: mx, sy: my, sway: 5, time, aside: 0.30 * (1 - part(p, 0.03, 0.085)) + 0.26 * between(p, 0.225, 0.285, 0.03) + 0.26 * between(p, 0.415, 0.475, 0.03) + 0.24 * between(p, 0.655, 0.715, 0.025) + 0.26 * part(p, 0.78, 0.82), drop: 0.30 * (1 - part(p, 0.03, 0.085)) - 0.24 * (between(p, 0.225, 0.285, 0.03) + between(p, 0.415, 0.475, 0.03) + between(p, 0.655, 0.715, 0.025) + between(p, 0.805, 0.865, 0.02)) + 0.34 * part(p, 0.885, 0.93), wide: 1.45, near: 2, far: 4000 });
      gl.render(A.scene, S.eye);
    },
  };
}
