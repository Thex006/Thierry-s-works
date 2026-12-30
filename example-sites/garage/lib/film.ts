import * as THREE from "three";
import { AIR, BUMP } from "./glsl";
import { PAINTS, wish } from "./paint";
import { PASS, PLAIN, V3, between, mix, part, studio, val, type Film, type Kit, type Look } from "./reel";

/* The film: a rusty sports car over the pit of an old garage. We go down and look at it from below, it is sanded, primed and
   painted in the visitor's colour, its lamps come on, and it drives home on a country road. The last picture is the first one again,
   with the finished car. One unit is a centimetre, the car's front looks along +z. */
export const BACK = "#17191b";
export const SAY = [[0, 0.035], [0.15, 0.35], [0.455, 0.615], [0.655, 0.7], [0.945, 1]];
export const WARM = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.68, 0.76, 0.86, 1];
const FLASH = 0.365, DAY = 0.715;
export const tell = (_hero: HTMLElement, _p: number) => {};

const SHOP = [[0, 168, 92, 372, 6, 46, 60, 37], [0.035, 168, 92, 372, 6, 46, 60, 37], [0.09, 96, 46, 385, 4, 40, 90, 38], [0.125, 22, 8, 338, 0, 24, 120, 44], [0.155, 6, -46, 292, 0, 8, 130, 54], [0.21, -4, -66, 196, 0, 14, 90, 60], [0.28, 8, -64, 66, -2, 20, -20, 60], [0.33, 4, -60, -22, 0, 24, -92, 58], [FLASH, 0, -56, -48, 0, 26, -112, 58]];
const BODY = [[FLASH, 262, 96, -196, -10, 48, -60, 40], [0.45, 292, 80, 6, -20, 48, 14, 39], [0.53, 268, 70, 120, -18, 46, 70, 38], [0.6, 196, 74, 300, 0, 46, 90, 38], [0.645, 40, 62, 452, 0, 50, 120, 36], [DAY, 0, 60, 442, 0, 52, 120, 34]];
const ROAD = [[DAY, -74, 40, 420, 0, 62, -900, 34], [0.8, -84, 40, 420, 0, 60, -900, 32], [0.87, -60, 52, 440, 0, 56, -80, 36], [0.95, 160, 90, 384, 6, 46, 60, 37], [1, 168, 92, 372, 6, 46, 60, 37]];

const HEAD = `uniform sampler2D tPeel, tRust; uniform vec3 uPaint, uTorch; uniform float uOut, uPrime, uFresh, uTorchK, uOn; varying float vE;
  vec3 tri(sampler2D t, vec3 p, vec3 w, float s) { p *= s; vec3 a = texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; return a * a; }`;
/** Outdoors the light is one number, from deep shade (blue) to full sun (warm). The torch is the lamp in the inspector's hand. */
const LIGHT = `l *= smoothstep(-0.05, 0.42, dot(l, vec3(0.33))) * 0.5 + 0.5; { float e = vE * vE * 4.0; l = mix(l, mix(vec3(0.72, 0.88, 1.18), vec3(1.10, 1.0, 0.86), smoothstep(0.5, 1.7, e)) * e, uOut); vec3 tl = uTorch - vP; float td = dot(tl, tl); l += vec3(1.0, 0.90, 0.72) * uTorchK * max(0.0, dot(n, tl / sqrt(td)) * 0.8 + 0.2) / (1.0 + td * 0.00035); }`;
const RIDE = { vert: "varying float vE;", bend: "vE = aA.a;" };

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit), { mat } = S, M = new THREE.Matrix4(), N = new THREE.Matrix4(), paint = val(new V3(...PAINTS[wish.paint].rgb)), goal = new V3();
  /* the number plate is drawn by hand, so that it can say anything */
  const card = document.createElement("canvas"); card.width = 832; card.height = 176; const pen = card.getContext("2d")!, plate = new THREE.CanvasTexture(card); plate.flipY = false; plate.anisotropy = 8; let said = "", font = false;
  const write = () => { said = wish.plate; pen.fillStyle = "#fff"; pen.fillRect(0, 0, 832, 176); pen.strokeStyle = "#000"; pen.lineWidth = 5; pen.beginPath(); pen.roundRect(9, 9, 814, 158, 16); pen.stroke(); pen.fillStyle = "#000"; pen.textAlign = "center"; pen.textBaseline = "middle"; const f = `${getComputedStyle(document.documentElement).getPropertyValue("--font-plate") || "Arial"}, Arial`; pen.font = `600 150px ${f}`; const w = pen.measureText(said).width; pen.save(); pen.translate(416, 96); pen.scale(Math.min(1, 740 / w), 1); pen.fillText(said, 0, 0); pen.restore(); plate.needsUpdate = true; };
  write(); document.fonts.ready.then(() => { font = true; }).catch(() => {});

  const prime = val(0), fresh = val(0), torch = val(new V3()), torchK = val(0), on = val(0), out = [val(0), val(1)];
  /** The car, once for the garage and once for the road. */
  const car = (P: ReturnType<typeof S.place>, k: number) => {
    const uniforms = { tPeel: val(S.tex("peel")), tRust: val(S.tex("rust")), uPaint: paint, uTorch: torch, uOut: out[k], uPrime: prime, uFresh: fresh, uTorchK: torchK, uOn: on };
    const part_ = (n: string, spot = "", o: Look & { last?: string } = {}) => P.thing(n, { ...o, uniforms: { ...uniforms, ...o.uniforms }, code: { ...RIDE, head: HEAD, spot: LIGHT + spot, last: o.last } });
    const SIDE = "vec3 w3 = pow(abs(g), vec3(4.0)); w3 /= w3.x + w3.y + w3.z;", OLD = "float wash = noise(vO.xy * 0.09 + vO.z * 0.05), age = step(uPrime, -234.9); if (abs(uPrime) < 234.9) age = 1.0 - smoothstep(-9.0, 9.0, uPrime - vO.z + (fbm(vO.zy * 0.11) - 0.5) * 44.0);";
    const body = [
      part_("paint", `${SIDE}${OLD} vec3 old = vec3(0.0); float b = 0.0, m0 = 0.0; if (uPrime < 234.9) { vec3 t = tri(tPeel, vO + 40.0, w3, 0.0105), ru = tri(tRust, vO, w3, 0.013); b = dot(t, vec3(0.33)); float low = smoothstep(62.0, 22.0, vO.y) * 0.18, flat_ = smoothstep(0.6, 0.95, g.y); m0 = smoothstep(0.10, 0.22, b - low + 0.10 * (wash - 0.5) - flat_ * 0.03);
        vec3 pale = mix(vec3(dot(uPaint, vec3(0.3, 0.5, 0.2))), uPaint, 0.62) * 0.55 + 0.055; old = mix(mix(vec3(dot(ru, vec3(0.4, 0.5, 0.1))), ru, 0.72) * vec3(0.62, 0.52, 0.47), pale * (0.42 + 0.95 * b), m0); float dust = smoothstep(0.35, 0.95, g.y) * smoothstep(0.25, 0.8, noise(vO.xz * 0.05) * 0.65 + 0.35 * noise(vO.xz * 0.16)); old = mix(old, vec3(0.15, 0.135, 0.115), dust * 0.55); }
        float sand = 0.5; if (uPrime > -234.9) sand = noise(vec2(vO.y * 3.0 + vO.x, vO.z * 0.35)) * 0.5 + noise(vec2(vO.y, vO.z * 2.0)) * 0.5; vec3 grey = vec3(0.185, 0.215, 0.25) * (0.88 + 0.2 * sand) * (0.94 + 0.12 * wash);
        float done = step(0.0, uFresh); if (abs(uFresh) < 234.9) done = smoothstep(-14.0, 12.0, uFresh - vO.z + (fbm(vO.zy * 0.09 + 7.0) - 0.5) * 30.0); float wet = done;
        a = mix(grey, old, age); r = mix(0.56, mix(0.92, 0.62, m0), age); float hgt = age * (m0 * 0.12 + b * 0.10); if (uPrime < 234.9) n = normalize(mix(n, bulge(n, vP, hgt * 0.5 * smoothstep(420.0, 60.0, far), 1.0), 0.6)); a = mix(a, uPaint, done); r = mix(r, 0.05, wet);
        float under = max(smoothstep(-0.25, -0.75, g.y) * smoothstep(44.0, 30.0, vO.y), step(vO.y, 27.0) * step(abs(vO.x), 62.0)); a = mix(a, vec3(0.085, 0.052, 0.036) * (0.4 + wash), under * mix(1.0, 0.75, done)); r = mix(r, 0.9, under); wet *= 1.0 - under; float skin_ = wet;`,
        { last: "if (uFresh > -234.9) { vec3 rf = reflect(-v, g); float hood = clamp(open_ * 1.4, 0.0, 1.0); c = mix(c, a * l * 0.86 + mirror(rf, 0.02) * (0.055 + 0.945 * pow(1.0 - nv, 4.6)) * mix(0.25, mix(1.35, 1.0, uOut), hood) + a * soft(rf) * 0.10 * hood, skin_); c += uSunC * shine(g, v, uSun, 0.07) * 0.16 * skin_ * sunny * uOut; }" }),
      part_("chrome", `${SIDE}${OLD} vec3 ru = vec3(0.0); float pit = 0.0; if (uPrime < 234.9) { ru = tri(tRust, vO * 1.3, w3, 0.021); pit = age * smoothstep(0.34, 0.62, fbm(vO.xy * 0.13 + vO.z * 0.09) + 0.12 * noise(vO.xy * 1.7 + vO.z)); } a = mix(a, ru * 0.8, pit * 0.85); r = mix(mix(0.03, 0.38, age), 0.8, pit); a *= mix(1.12, 0.8, age);`),
      part_("trim", `${OLD} a = mix(a * 0.75, vec3(0.10, 0.09, 0.08), age * 0.4 * (0.4 + smoothstep(0.2, 0.9, g.y)));`), part_("wood"), part_("seats", `${OLD} a *= 0.8 + 0.3 * fbm(vO.xz * 0.3); a = mix(a, vec3(0.22, 0.19, 0.16), age * 0.5);`),
      part_("tail", `${OLD} a = mix(a, vec3(0.18, 0.12, 0.10), age * 0.4); r = mix(r, 0.6, age);`, { last: "c += vec3(0.9, 0.02, 0.01) * uOn * 0.6;" }),
      part_("lens", `${OLD} r = 0.05;`, { last: `float main_ = step(52.0, vO.y) * step(192.0, vO.z), front = step(0.0, vO.z), low_ = step(vO.y, 52.0) * front; vec3 into, amber = vec3(0.62, 0.13, 0.006);
        if (main_ > 0.5) {
          /* the glass bends the eye's ray, which then runs into the silvered bowl behind it and leaves again to the front */
          vec2 o = vO.xy - vec2(vO.x > 0.0 ? 59.9 : -59.9, 60.8); float R = 7.7, D = 5.4, flute = sin(vO.x * 5.2) * 0.17 * smoothstep(1.0, 0.86, length(o) / R); vec3 gn = normalize(vec3(n.x + flute, n.y + 0.04 * sin(vO.y * 1.6), n.z)), t0 = refract(-v, gn, 0.68), h = vec3(o, 0.0);
          float s0 = D / max(0.2, -t0.z); for (int k = 0; k < 3; k++) { vec2 e = o + t0.xy * s0; s0 = D * (1.0 - min(dot(e, e) / (R * R), 0.94)) / max(0.2, -t0.z); } h += t0 * s0; float q1 = length(h.xy) / R;
          vec3 bn = normalize(vec3(-2.0 * D * h.xy / (R * R), 1.0)), out_ = reflect(t0, bn); into = mirror(out_, 0.18) * vec3(0.80, 0.82, 0.84) * mix(0.30, 1.0, smoothstep(1.02, 0.55, q1)) * open_;
          float cap = smoothstep(0.30, 0.25, q1); into = mix(into, mirror(reflect(-v, normalize(vec3(h.xy / 2.4, 0.9))), 0.1) * 0.55, cap); into *= 1.0 - 0.75 * smoothstep(0.90, 1.0, length(o) / R); into += vec3(1.0, 0.90, 0.72) * uOn * (3.0 + 9.0 * smoothstep(1.0, 0.0, q1));
          into = mix(into, vec3(0.20, 0.17, 0.13) * l, 0.38 * age);
        } else {
          /* coloured plastic: ribs outside, a dim mirror behind */
          float rib = sin(vO.x * 6.5) * low_ + sin(vO.z * 5.0) * (1.0 - low_); vec3 gn = normalize(n + vec3(low_, 0.0, 1.0 - low_) * rib * 0.16), t0 = refract(-v, gn, 0.67); vec3 back = soft(reflect(t0, g)) * 0.55 + mirror(reflect(t0, gn), 0.4) * 0.5; vec3 tone = front > 0.5 ? amber : vec3(0.30, 0.012, 0.008); into = tone * (l * 0.42 + back * 0.55 * open_) * (0.82 + 0.18 * rib); into = mix(into, vec3(0.16, 0.12, 0.09) * l, 0.45 * age); }
        c = into + mirror(reflect(-v, g), 0.03 + 0.4 * age) * fresnel(nv, 0.05) * mix(1.0, 0.5, age);` }),
      part_("steel", `${SIDE} vec3 ru = tri(tRust, vO, w3, 0.02); a = mix(a, ru, 0.6 * smoothstep(0.4, 0.65, fbm(vO.xz * 0.12))); r = 0.5;`), part_("pipes", `${SIDE} vec3 ru = tri(tRust, vO, w3, 0.017); float q0 = smoothstep(0.38, 0.66, fbm(vO.zx * vec2(0.05, 0.2) + vO.y * 0.1)); a = mix(a, ru * 1.1, q0 * 0.9); r = mix(0.42, 0.85, q0); n = bulge(n, vP, noise(vO.xz * 1.8 + vO.y) * 0.05, 1.0);`),
      part_("sump", `float oil = smoothstep(0.45, 0.7, fbm(vO.xz * 0.09 + vO.y * 0.05)); a = mix(a * (0.7 + 0.4 * noise(vO.xz * 2.2 + vO.y)), vec3(0.06, 0.045, 0.03), oil * 0.8); r = mix(0.5, 0.22, oil); n = bulge(n, vP, noise(vO.xz * 2.0 + vO.y * 1.5) * 0.02, 1.0);`),
      ...["plateF", "plateR"].map((n, i) => part_(n, `a = texture2D(tPlate, vec2(vU.x, 1.0 - vU.y)).rgb; a = mix(vec3(0.02), ${i ? "vec3(0.80, 0.50, 0.03)" : "vec3(0.78, 0.78, 0.74)"}, smoothstep(0.3, 0.7, a.g)); a = mix(a, vec3(0.24, 0.20, 0.16), (1.0 - smoothstep(-9.0, 9.0, uPrime - vO.z)) * (0.35 + 0.5 * fbm(vO.xy * 0.2)));`, { uniforms: { tPlate: val(plate) } })),
    ];
    body.forEach((m, i) => { if (i > 9) m.material.fragmentShader = m.material.fragmentShader.replace("uniform sampler2D tPeel", "uniform sampler2D tPlate, tPeel"); });
    const glass = P.thing("glass", { uniforms, both: true, code: { ...RIDE, head: HEAD, last: `float dirt = (1.0 - smoothstep(-9.0, 9.0, uPrime - vO.z)) * (0.35 + 0.4 * fbm(vO.xy * 0.06)); c = mirror(reflect(-v, n), 0.03) * fresnel(nv, 0.05) + vec3(0.30, 0.27, 0.22) * l * dirt;` }, o: { transparent: true, depthWrite: false } }); glass.material.fragmentShader = glass.material.fragmentShader.replace(/\}\s*$/, "float k0 = (1.0 - uFade); gl_FragColor = vec4(gl_FragColor.rgb * mix(1.0, 1.0, k0), clamp(0.10 + fresnel(max(0.0, dot(normalize(vN), v)), 0.05) + dirt * 0.7, 0.0, 1.0)); }"); glass.renderOrder = 8;
    const wheels = [[-1, 32.2, 133.5], [1, 32.2, 133.5], [-1, 34.2, -98.7], [1, 34.2, -98.7]].map(([s, y, z]) => ({ s, y, z, m: [part_("tyre", `float an = atan(vO.y - 32.2, vO.z - 133.5) * 32.0, rr = length(vec2(vO.y - 32.2, vO.z - 133.5)); a = vec3(0.021, 0.021, 0.022) * (0.85 + 0.35 * noise(vec2(an * 0.8, rr * 2.0))); a = mix(a, vec3(0.075, 0.066, 0.057), 0.5 * (1.0 - smoothstep(-50.0, 0.0, uPrime)) * smoothstep(0.35, 0.6, fbm(vec2(an * 0.05, rr * 0.2)))); float tr = step(30.6, rr); vec3 n1 = bulge(n, vP, tr * 0.16 * smoothstep(0.2, 0.35, abs(fract(an * 0.28 + 0.5 * floor(vO.x / 2.6)) - 0.5)), 1.0); float dk = smoothstep(0.30, 0.2, abs(fract(an * 0.28 + 0.5 * floor(vO.x / 2.6)) - 0.5)) * tr; a *= 1.0 - 0.7 * dk; n = normalize(mix(n, n1, 0.35)); r = mix(0.62, 0.9, tr);`), part_("rim", `${SIDE} vec3 ru = tri(tRust, vO, w3, 0.03); float age = 1.0 - smoothstep(-50.0, 0.0, uPrime), q0 = age * smoothstep(0.34, 0.55, fbm(vO.yz * 0.16 + 3.0) + 0.1 * noise(vO.yz * 1.4)); a = mix(a, ru * 0.9, q0 * 0.9); r = mix(mix(0.22, 0.45, age), 0.88, q0);`)] }));
    const home = new THREE.Matrix4().makeTranslation(0, -32.2, -133.5), turnY = new THREE.Matrix4().makeRotationY(Math.PI);
    return (z: number, spin: number, bob = 0) => { M.makeTranslation(0, bob, z); body.forEach((m) => m.matrix.copy(M)); glass.matrix.copy(M); wheels.forEach((w) => w.m.forEach((m) => { m.matrix.makeTranslation(0, w.y, w.z + z).multiply(N.makeRotationX(spin)); if (w.s > 0) m.matrix.multiply(turnY); m.matrix.multiply(home); })); };
  };

  /* ---------- 1. the garage: a photo laid on the inside of a room of its own size ---------- */
  const A = S.place("garage", { yaw: -143.1, gain: 1, sun: [0.12, 0.34, -0.93], sunC: [2.6, 2.5, 2.3] }), dim = val(1), carA = car(A, 0), gone = val(0);
  const ROOM = "vec3 room(vec3 p, vec3 d) { vec3 lo = vec3(-240.0, -40.0, -504.0), hi = vec3(307.0, 455.0, 547.0), t3 = (mix(lo, hi, step(vec3(0.0), d)) - p) / d; float t = min(min(t3.x, t3.y), t3.z); vec3 h = p + d * t - vec3(0.0, 150.0, 0.0), c = air(normalize(h), 0.0); return c; } vec3 mood(vec3 c, vec3 at) { float g = dot(c, vec3(0.33)); c = mix(vec3(g), c, 0.86) * vec3(0.90, 0.97, 1.05); c *= mix(0.62 + 0.38 * smoothstep(0.05, 0.6, g), 1.0, smoothstep(1.0, 2.5, g)); return c * mix(0.30, 0.95, smoothstep(160.0, -500.0, at.z)) * uDim; }";
  A.put(new THREE.Mesh(S.quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform float uDim; ${AIR}${ROOM} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); gl_FragColor = show(mood(room(uEye, d), uEye + d * 300.0)); }`, { ...A.u, uRay: S.ray, uDim: dim }, { depthWrite: false })), 9);
  A.put(new THREE.Mesh(new THREE.PlaneGeometry(547, 1051).rotateX(-Math.PI / 2).translate(33.5, 0, 21.5), mat(PLAIN, `varying vec3 vP; uniform float uDim, uGlow; uniform sampler2D tFloor; ${AIR}${BUMP}${ROOM} void main() { if (abs(vP.x) < 43.0 && vP.z < 330.0 && vP.z > -150.0) discard; vec3 l = texture2D(tFloor, vec2(vP.x / 540.0 + 0.5, (vP.z + 500.0) / 1040.0)).rgb; l = l * l * 4.0; vec3 c = air(normalize(vP - vec3(0.0, 150.0, 0.0)), 0.0); vec3 k = l / max(vec3(0.05), soft(vec3(0.0, 1.0, 0.0))); c = mood(c * min(k, vec3(1.25)), vP);
    vec3 v = normalize(uEye - vP); float wet = 0.35 + 0.65 * smoothstep(0.5, 0.75, fbm(vP.xz * 0.012 + 2.0)); vec3 n = normalize(vec3((noise(vP.xz * 0.05) - 0.5) * 0.05, 1.0, (noise(vP.zx * 0.05 + 9.0) - 0.5) * 0.05)); c += min(vec3(2.0), mirror(reflect(-v, n), 0.42)) * fresnel(max(0.0, v.y), 0.04) * wet * uDim * 0.5 * clamp(k.g, 0.0, 1.0);
    vec2 e = abs(vP.xz - vec2(0.0, 90.0)) - vec2(43.0, 240.0); float rim = max(e.x, e.y); c = mix(c, vec3(0.10, 0.085, 0.07) * (0.4 + noise(vP.xz * 0.9)) * k, smoothstep(6.5, 5.5, rim)); c += vec3(0.22, 0.16, 0.10) * uGlow * smoothstep(9.0, 0.0, rim); float lamp = 0.0; c += vec3(1.0, 0.86, 0.62) * 0.0 * lamp; gl_FragColor = show(c); }`, { ...A.u, uDim: dim, uGlow: val(1), tFloor: val(S.tex("floor_l", "no")) })), 4);
  A.thing("pit", { uniforms: { uTorch: torch, uTorchK: torchK, uDim: dim }, code: { head: "uniform vec3 uTorch; uniform float uTorchK, uDim;", spot: "a = mix(vec3(dot(a, vec3(0.3, 0.6, 0.1))), a, 0.22) * vec3(1.02, 1.0, 0.95); l *= 0.62; vec2 sq = vec2(vP.z + vP.x * 1.3, vP.y) * vec2(0.02, 0.03); float soot = noise(sq) * 0.62 + noise(sq * 3.1 + 17.0) * 0.38; a *= mix(0.35, 1.0, smoothstep(0.25, 0.65, soot)); a = mix(a, vec3(0.05, 0.043, 0.035), step(vP.y, -149.0) * 0.8 + 0.6 * smoothstep(-90.0, -150.0, vP.y)); vec3 tl = uTorch - vP; l += vec3(1.0, 0.9, 0.72) * uTorchK * 0.5 * max(0.0, dot(n, normalize(tl))) / (1.0 + dot(tl, tl) * 0.0006);" } });
  A.thing("tubes", { code: { last: "c = vec3(1.0, 0.92, 0.76) * 3.4;" } });
  const dust = A.swarm(230, "vec3 box = vec3(420.0, 260.0, 520.0); p = mod(r.xyz * box + vec3(uTime * 3.0, sin(uTime * 0.3 + r.w * 40.0) * 8.0 - uTime * 1.5, uTime * 2.0) - uEye, box) - box * 0.5 + uEye; float d = length(p - uEye); z = 0.16 + 0.28 * r.w * r.w; b = s * smoothstep(18.0, 70.0, d) * smoothstep(250.0, 120.0, d) * step(2.0, p.y);", "c = vec3(1.0, 0.92, 0.80) * 0.9; w = pow(max(0.0, 1.0 - length(q)), 1.5) * b * 0.5;", { glow: true, order: 14 });
  const wave = val(0), mist = A.swarm(24, "float f = fract(uTime * (0.35 + 0.2 * r.x) + r.y), a0 = r.z * 3.0 - 0.3; p = vec3(82.0 * cos(a0) + 18.0 * f, 45.0 + 50.0 * sin(a0) + 14.0 * f, uWave + (r.w - 0.5) * 46.0 + 20.0 * f); z = 12.0 + 30.0 * f; b = s * smoothstep(0.0, 0.2, f) * (1.0 - f);", "float m = fbm(q * 1.2 + r.xy * 9.0 + uTime * 0.2); w = smoothstep(1.0, 0.0, length(q)) * smoothstep(0.3, 0.75, m) * b * 0.36; c = mix(vec3(0.42, 0.43, 0.44), uPaint * 0.9 + 0.04, uGone);", { uniforms: { uWave: wave, uPaint: paint, uGone: gone }, order: 13 });
  /* the headlamps in the dark: a cone of lit dust for each, and the glare */
  const beam = val(0), cone = new THREE.CylinderGeometry(9, 92, 330, 40, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 165);
  const cones = [-60, 60].map((x) => A.put(new THREE.Mesh(cone.clone().rotateX(0.03).rotateY(x * 0.0009).translate(x, 61, 196), mat(PLAIN, "varying vec3 vP, vN; varying vec2 vU; uniform float uBeam; void main() { vec3 v = normalize(uEye - vP); float e = pow(abs(dot(normalize(vN), v)), 1.6), d = (vP.z - 196.0) / 330.0, k = uBeam * e * pow(max(0.0, 1.0 - d), 1.8) * (0.65 + 0.7 * fbm(vP.xy * 0.03 + vec2(uTime * 0.12, vP.z * 0.02))) * smoothstep(0.0, 60.0, length(uEye - vP)); gl_FragColor = vec4(show(vec3(1.0, 0.88, 0.66) * k * 0.55).rgb * (1.0 - uFade), 0.0); }", { uBeam: beam }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })), 15));
  const glare = "p = vec3(r.x > 0.5 ? 60.0 : -60.0, 61.0, 199.0); p.x = float(gl_InstanceID) * 120.0 - 60.0; z = 120.0; b = s;", flare = "float d = length(q); w = (pow(max(0.0, 1.0 - d), 4.0) * 0.55 + exp(-d * d * 160.0) * 2.5 + pow(max(0.0, 1.0 - abs(q.x)), 4.0) * exp(-abs(q.y) * 70.0) * 0.5) * b; c = vec3(1.0, 0.88, 0.66) * 2.2;";
  const starA = A.swarm(2, glare, flare, { glow: true, order: 16 });

  /* ---------- 2. home, on a country road ---------- */
  const B = S.place("road", { yaw: 149.4, gain: 0.86, sun: [-0.684, 0.669, 0.29], sunC: [3.6, 3.35, 2.8] }), carB = car(B, 1), where = val(0);
  B.behind("sharp", 1);
  B.put(new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP; uniform float uWhere; uniform sampler2D tGround; ${AIR} void main() { vec3 c = air(normalize(vP - vec3(0.0, 158.0, 0.0)), 0.0); vec2 u = vec2(vP.x / 700.0 + 0.5, (vP.z - uWhere) / 900.0 + 0.5); vec2 e = smoothstep(vec2(0.0), vec2(0.12), u) * smoothstep(vec2(1.0), vec2(0.88), u); vec3 l = texture2D(tGround, clamp(u, 0.0, 1.0)).rgb, l0 = texture2D(tGround, vec2(0.03)).rgb; vec3 k = min(vec3(1.05), (l * l) / max(vec3(0.02), l0 * l0)); c *= mix(vec3(1.0), k, e.x * e.y); gl_FragColor = show(c); }`, { ...B.u, uWhere: where, tGround: val(S.tex("ground_l", "no")) })), 4);
  const starB = B.swarm(2, glare.replace("199.0)", "199.0 + uWhere)").replace("z = 120.0", "z = 60.0 + 0.02 * length(uEye - vec3(0.0, 60.0, uWhere))"), flare, { uniforms: { uWhere: where }, glow: true, order: 16 });

  let last = -1;
  return {
    scenes: [A.scene, B.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, sx, sy) {
      const base = { sx, sy, time }; gl.clear(); S.cuts([[FLASH, 0.012, 0.03, 0.86, 0.94, 1], [DAY, 0.03, 0.035, 1, 0.97, 0.90]], p);
      const dt = last < 0 ? 1 : Math.min(0.1, Math.max(0, time - last)); last = time;
      paint.value.lerp(goal.set(...(PAINTS[wish.paint].rgb as [number, number, number])), 1 - Math.exp(-dt * 5)); if (said !== wish.plate || font) { write(); font = false; }
      if (p < DAY) {
        const below = p < FLASH;
        S.film(below ? SHOP : BODY, p, w, h, { ...base, sway: below ? mix(9, 2.5, part(p, 0.06, 0.14)) : 7, aside: below ? 0.46 * (1 - part(p, 0.035, 0.09)) + 0.30 * between(p, 0.15, 0.35, 0.02) : 0.32 * between(p, 0.44, 0.615, 0.04), drop: below ? 0.5 * (1 - part(p, 0.035, 0.09)) : 0, wide: below ? mix(2.0, 1.3, part(p, 0.09, 0.15)) : 1.55, near: 2, far: 1600 });
        prime.value = below ? -240 : mix(-235, 235, part(p, 0.38, 0.475)); fresh.value = mix(-235, 235, part(p, 0.485, 0.595)); const second = p > 0.48; gone.value = second ? 1 : 0; wave.value = second ? fresh.value : prime.value; mist.uGo.value = Math.max(between(p, 0.39, 0.465, 0.012), between(p, 0.495, 0.585, 0.012));
        torch.value.copy(S.eye.position).add(goal.set(14, 6, 6)); torchK.value = 1.5 * between(p, 0.14, 0.4, 0.03) * (below ? 1 : 0);
        const dark = part(p, 0.62, 0.65), lamps = part(p, 0.657, 0.664); dim.value = below ? mix(1, 0.8, part(p, 0.05, 0.15)) : mix(1.1, 0.10, dark); on.value = lamps; beam.value = lamps; starA.uGo.value = lamps * (0.9 + 0.6 * part(p, 0.68, DAY)); dust.uGo.value = below ? 1 : mix(0.7, 0.4, dark) + lamps * 1.2;
        cones.forEach((m) => { m.visible = lamps > 0; }); starA.visible = lamps > 0; mist.visible = mist.uGo.value > 0; A.u.uAir.value.setScalar(mix(1, 0.2, dark)); S.one.uExpo.value = below ? mix(0.72, 1.0, part(p, 0.12, 0.17)) : mix(0.92, 0.42, dark) + 0.1 * lamps; carA(0, 0.4, 0); gl.render(A.scene, S.eye);
      } else {
        const q = part(p, DAY - 0.02, 0.9), z = -3400 * Math.pow(1 - Math.min(1, (p - DAY) / (0.895 - DAY)), 1.7); prime.value = fresh.value = 260; torchK.value = 0; on.value = 1 - part(p, 0.9, 0.94) * 0.96; where.value = z; starB.visible = on.value > 0.05; starB.uGo.value = 0.5 * on.value * (1 - part(p, 0.86, 0.94));
        S.film(ROAD, p, w, h, { ...base, sway: 9 * q, aside: 0.44 * part(p, 0.89, 0.95), wide: 1.98, near: 2, far: 30000 }); S.one.uExpo.value = 0.80; carB(z, z / 32, 0.25 * Math.sin(z * 0.02)); gl.render(B.scene, S.eye);
      }
    },
  };
}
