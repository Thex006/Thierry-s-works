import * as THREE from "three";
import { AIR } from "./glsl";
import { TUNE, heat } from "./organ";
import { PASS, V3, between, lin, mix, over, part, rnd, studio, val, type Film, type Kit } from "./reel";

/* The film: a fuel pump hangs in a tank of petrol, comes apart, is cleaned and runs again. The petrol rushes down the line, catches fire, and we ride the exhaust: header, catalyst, silencer. It ends in an old hall, where an organ made of exhaust pipes plays. One unit is a centimetre. */
export const BACK = "#2a0f02";
export const SAY = [[0, 0.028], [0.155, 0.225], [0.488, 0.532], [0.590, 0.628], [0.755, 0.815], [0.935, 1]];
export const WARM = [0, 0.06, 0.12, 0.19, 0.27, 0.31, 0.35, 0.42, 0.46, 0.5, 0.54, 0.6, 0.64, 0.67, 0.75, 0.86, 1];
export const tell: ((hero: HTMLElement, p: number) => void) | undefined = undefined;
const LINE = 0.325, CAT = 0.470, MUTE = 0.565, HALL = 0.655, TOP = 13, FLOOR = -13;
const M4 = THREE.Matrix4, move = (x: number, y: number, z: number) => new M4().makeTranslation(x, y, z);

/* Petrol: what it looks like into the distance, and the light that dances on things in it. */
const PETROL = /* glsl */ `
  const vec3 LAMP = vec3(5.0, ${TOP.toFixed(1)}, -9.0);
  vec3 deep(vec3 d) { float u = d.y * 0.5 + 0.5; vec3 c = mix(vec3(0.020, 0.0055, 0.0008), vec3(0.34, 0.082, 0.004), pow(u, 2.2)); float s = max(dot(d, normalize(LAMP - uEye)), 0.0); return c + vec3(1.0, 0.31, 0.022) * (pow(s, 5.0) * 0.42 + pow(s, 40.0) * 0.8); }
  float dance(vec2 p) { float t = uTime * 0.35, a = noise(p * 0.55 + vec2(t, -t * 0.7)), b = noise(p * 0.55 * 1.31 + vec2(-t * 0.8, t) + 7.0); return pow(1.0 - abs(a - b) * 2.2, 5.0) * step(abs(a - b), 0.4545); }`;
/* The colours steel takes when it has been hot. 0 is cold, 1 is the hottest edge. */
const HEAT = "vec3 tint_(vec3 a, float t) { vec3 c = mix(a, vec3(0.86, 0.58, 0.20), smoothstep(0.02, 0.22, t)); c = mix(c, vec3(0.62, 0.20, 0.10), smoothstep(0.22, 0.40, t)); c = mix(c, vec3(0.30, 0.07, 0.36), smoothstep(0.40, 0.55, t)); c = mix(c, vec3(0.045, 0.13, 0.58), smoothstep(0.55, 0.74, t)); return mix(c, vec3(0.30, 0.52, 0.66), smoothstep(0.78, 1.0, t)); }";
const ROOM = "uniform vec3 uMid, uHalf; vec3 hall(vec3 at, vec3 d, float lod) { vec3 o = at - uMid, t_ = (vec3(sign(d.x) * uHalf.x, d.y > 0.0 ? uHalf.y : -160.0, sign(d.z) * uHalf.z) - o) / d; float w_ = min(t_.x, min(t_.y, t_.z)); return air(normalize(o + d * max(w_, 0.0)), lod); } vec3 dusk(vec3 c) { return mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 0.72) * vec3(1.02, 0.93, 0.90); }";
const RING = "float ring(float t, float f, float y) { return mix(noise(vec2(t * f, y)), noise(vec2((t - 1.0) * f, y)), t); }";

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit);

  /* ---------- the tank */
  const A = S.place("fuel", { yaw: 40, gain: 1, sun: [0.28, 0.93, 0.22], sunC: [2.3, 1.55, 0.75] });
  A.behind(`vec3 e = uEye, t3 = (vec3(sign(d.x) * 44.0, d.y > 0.0 ? ${TOP.toFixed(1)} : ${FLOOR.toFixed(1)}, sign(d.z) * 36.0) - e) / d; float t = min(t3.x, min(t3.y, t3.z)); vec3 p = e + d * t, w;
    if (d.y > 0.0 && t == t3.y) { vec2 q = p.xz * 0.22; float s = uTime * 0.5; vec2 g = vec2(noise(q + vec2(s, 0.0)) - noise(q + vec2(s + 0.35, 0.0)), noise(q + vec2(3.0, s)) - noise(q + vec2(3.0, s + 0.35))) + 0.5 * vec2(noise(q * 2.7 - s) - noise(q * 2.7 - s + 0.4), noise(q * 2.7 + 9.0 + s) - noise(q * 2.7 + 9.4 + s)); vec3 n = normalize(vec3(g.x, -1.6, g.y)); float open_ = smoothstep(0.60, 0.80, dot(d, -n)); vec2 o = p.xz + g * 9.0 - LAMP.xz; vec3 sky = vec3(0.10, 0.035, 0.004) + vec3(4.6, 2.5, 0.75) * smoothstep(7.6, 5.4, length(o)); w = mix(deep(reflect(d, n)) * 0.9 + vec3(0.9, 0.36, 0.04) * pow(max(0.0, 1.0 - length(o) * 0.045), 3.0) * (0.35 + 2.2 * abs(g.x + g.y)), sky, open_); }
    else { float k = dance(p.y < ${(FLOOR + 0.1).toFixed(1)} ? p.xz : p.xz + p.y * 0.8); w = vec3(0.24, 0.072, 0.007) * (0.30 + 0.70 * smoothstep(${FLOOR.toFixed(1)}, ${TOP.toFixed(1)}, p.y)) + vec3(0.80, 0.24, 0.018) * k * 0.34; w *= 0.7 + 0.6 * fbm(p.xz * 0.12 + p.y * 0.1); }
    c = mix(deep(d), w, exp(-t * 0.034));
    vec3 L = normalize(LAMP - e), X = normalize(cross(L, vec3(0.0, 0.0, 1.0))), Y = cross(X, L); float m = max(dot(d, L), 0.0), an = atan(dot(d, Y), dot(d, X)); c += vec3(1.0, 0.33, 0.028) * pow(m, 3.0) * smoothstep(0.35, 0.9, noise(vec2(an * 5.0, uTime * 0.12)) * 0.6 + noise(vec2(an * 13.0 + 4.0, uTime * 0.17)) * 0.5) * 0.42 * (1.0 - pow(m, 24.0));`.replace(/uEye;/, "uEye;"), 1);
  (A.scene.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material.fragmentShader = (A.scene.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material.fragmentShader.replace("void main()", `${PETROL} void main()`);
  const wet = (spot = "", last = "") => ({ head: PETROL + "uniform sampler2D tEtch; uniform float uSpin;", spot: `float ao = l.g; l = ao * (soft(n) * 1.5 + vec3(0.30, 0.13, 0.03) + uSunC * max(0.0, dot(n, uSun)) * (0.45 + 1.5 * dance(vP.xz + vP.y * 0.6)));${spot}`, last: `${last} c = mix(deep(-v), c, exp(-far * 0.012));` });
  const own: Record<string, [string, string?]> = {
    can: ["vec2 e_ = vec2(0.5 - atan(vO.z, vO.x) / 6.2832, 0.5 - vO.y / 7.6); float et = texture2D(tEtch, e_).r * step(length(vO.xz), 2.2) * step(2.1, length(vO.xz)); a *= 1.0 - 0.72 * et; r += 0.25 * et + 0.07 * noise(vec2(e_.x * 6.0, vO.y * 60.0));"],
    copper: ["l = max(l, soft(n) * 0.5) * 1.3; a *= 0.72 + 0.5 * hash(floor(vU.yy * 3.0) + vI);"], core: ["a *= 0.80 + 0.35 * step(0.5, fract(vO.y * 11.0)); r = 0.5;"], impeller: ["r = 0.35 + 0.2 * noise(vO.xz * 9.0);"], plate: ["r = 0.42 + 0.2 * noise(vO.xz * 22.0); a *= 0.9 + 0.2 * noise(vO.xz * 40.0);"], inlet: ["r = 0.42 + 0.2 * noise(vO.xz * 22.0); a *= 0.9 + 0.2 * noise(vO.xz * 40.0);"],
    sock: ["vec2 k_ = vO.xz * 13.0; float th_ = smoothstep(0.30, 0.12, abs(fract(k_.x) - 0.5)) * 0.5 + smoothstep(0.30, 0.12, abs(fract(k_.y) - 0.5)) * 0.5; a *= mix(0.55, 0.25 + 1.0 * th_, smoothstep(40.0, 14.0, far)); a *= 0.82 + 0.3 * fbm(vO.xz * 1.1);", "c += a * deep(v) * 0.9;"], cap: ["", "c += a * deep(v) * 0.35;"],
  };
  const tEtch = val(S.tex("etch", "round")), names = ["sock", "neck", "inlet", "impeller", "plate", "shaft", "core", "copper", "comm", "magnets", "can", "rod", "carbon", "pins", "cap", "hose"], P: Record<string, THREE.Mesh> = {};
  for (const n of names) P[n] = A.thing(n, { uniforms: { tEtch }, both: n === "sock" || n === "can", rough: undefined, code: wet(...(own[n] ?? [""])) });
  /* Where each piece sits when the pump is whole, how far it goes, and when. */
  const SIT: Record<string, [number, number, number]> = { sock: [-7.4, -18.6, 0], neck: [-7.4, -18.6, 0], inlet: [-4.62, -13.4, 0.05], impeller: [-4.02, -10.4, 0.1], plate: [-3.55, -8.0, 0.15], shaft: [0, -2.4, 0.2], core: [0, -2.4, 0.2], copper: [0, -2.4, 0.2], comm: [0, -2.4, 0.2], magnets: [0, 4.2, 0.12], can: [0, 10.0, 0.04], carbon: [4.3, 17.2, 0.08], pins: [4.3, 18.2, 0.04], cap: [4.3, 19.4, 0], rod: [0, 0, 0], hose: [4.3, 4.3, 0] };
  const uTilt = val(new M4()), uGone = val(0);
  const dirt = A.swarm(260, "vec3 q_ = vec3((r.x - 0.5) * 3.0, mix(-14.0, 14.0, r.y), (r.z - 0.5) * 3.0); float t = clamp(uGone * 1.5 - r.w * 0.5, 0.0, 1.0); q_.xz *= 1.0 + 9.0 * t; q_.y += 3.0 * sin(t * 5.0 + r.x * 20.0) * t; p = (uTilt * vec4(q_, 1.0)).xyz + vec3(0.0, -5.0 * t * t, 0.0); z = mix(0.03, 0.14, r.z * r.z); b = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.55, 1.0, t));", "float s_ = length(q * vec2(1.0, 0.7 + r.x * 0.8)) + 0.4 * noise(q * 3.0 + r.xy * 40.0); c = vec3(0.10, 0.035, 0.008); w = smoothstep(1.0, 0.7, s_) * b * 0.95;", { uniforms: { uTilt, uGone } });
  const uRun = val(0), foam = A.swarm(150, `float t = fract(s * (0.05 + 0.09 * r.w) + r.z); p = vec3(mix(-24.0, 24.0, r.x), mix(${FLOOR.toFixed(1)}, ${TOP.toFixed(1)}, t), mix(-26.0, 13.0, r.y)); vec2 k_ = p.xz; p.xz += 0.5 * vec2(sin(s * 2.0 + r.x * 60.0), cos(s * 1.7 + r.y * 60.0)); z = mix(0.05, 0.22, r.w * r.w); b = 1.0;`, "float d_ = length(q); c = vec3(1.4, 0.62, 0.10) * (0.25 + 1.6 * smoothstep(0.55, 0.95, d_)) + vec3(6.0, 4.0, 1.6) * smoothstep(0.28, 0.0, length(q - vec2(-0.35, 0.42))); w = smoothstep(1.0, 0.92, d_) * (0.10 + 0.55 * smoothstep(0.5, 0.98, d_)) + 0.7 * smoothstep(0.28, 0.0, length(q - vec2(-0.35, 0.42)));");

  /* ---------- the line: petrol, then fire */
  const T = S.place("fuel"), way = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0, -42], [11, 2, -88], [8, 12, -134], [-10, 9, -182], [-9, -3, -232], [0, -2, -280], [0, 0, -330], [0, 0, -380], [6, 3, -440], [26, 8, -500]].map(([x, y, z]) => new V3(x, y, z))), LEN = way.getLength(), uBurn = val(0), uGoT = val(0);
  T.put(new THREE.Mesh(new THREE.TubeGeometry(way, 420, 3, 60), S.mat("varying vec3 vP, vN; varying vec2 vU; void main() { vP = position; vN = -normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", `varying vec3 vP, vN; varying vec2 vU; uniform float uBurn, uGoT; ${AIR} ${HEAT} ${RING}
    void main() { float s = vU.x * ${LEN.toFixed(1)}, t = vU.y, far = length(uEye - vP), T = uGoT; vec3 v = normalize(uEye - vP), n = normalize(vN); float nv = max(dot(n, v), 0.0);
      float st = ring(t, 34.0, s * 0.05 - T * 2.6) * ring(t, 11.0, s * 0.11 - T * 3.4), rill = 0.5 + 0.5 * sin(s * 3.2 + 2.0 * ring(t, 5.0, s * 0.2));
      vec3 fuel = vec3(0.16, 0.040, 0.0025) * (0.25 + 0.75 * rill) + vec3(1.7, 0.50, 0.035) * pow(st, 2.4) * 2.0 + vec3(2.2, 1.0, 0.20) * pow(ring(t, 90.0, s * 0.02 - T * 4.0), 9.0) * 1.8 + vec3(1.4, 0.55, 0.08) * pow(ring(t, 40.0, s * 0.5 - T * 9.0), 14.0) * 3.0; fuel = mix(vec3(1.5, 0.50, 0.035), fuel, exp(-far * 0.017));
      float bead = mod(s, 46.0) - 23.0, wv = exp(-bead * bead * 1.3), hot = exp(-abs(bead) * 0.16), rip = 0.5 + 0.5 * sin((t * 150.0 + 0.5 * sin(t * 40.0)));
      vec3 steel = tint_(vec3(0.42, 0.39, 0.36), hot * 0.95 + 0.12 * (ring(t, 6.0, s * 0.2) - 0.5)); steel *= (1.0 - 0.6 * wv * rip) * (0.75 + 0.35 * ring(t, 120.0, s * 0.3)); steel *= 0.55 + 0.45 * smoothstep(0.0, 0.10, abs(fract(s / 11.5) - 0.5));
      float wob = 2.4 * ring(t, 4.0, s * 0.06 - T * 0.6), f1 = ring(t, 8.0, s * 0.15 - T * 2.6 + wob), f2 = ring(t, 21.0, s * 0.34 - T * 5.1 + wob), f3 = ring(t, 47.0, s * 0.8 - T * 8.0), fl = smoothstep(0.50, 0.98, f1 * 0.62 + f2 * 0.36 + f3 * 0.16);
      vec3 lamp_ = vec3(1.5, 0.46, 0.10) * (0.10 + 0.9 * f1 * f1) * (0.30 + 0.70 * (1.0 - nv)), fire = steel * lamp_ + vec3(3.6, 0.80, 0.07) * fl * fl * 0.9 + vec3(1.6, 0.16, 0.01) * hot * 0.22 + vec3(6.0, 3.0, 0.9) * pow(fl, 6.0); fire = mix(vec3(4.2, 1.45, 0.22), fire, exp(-far * 0.0085));
      gl_FragColor = show(mix(fuel, fire, uBurn)); }`, { ...T.u, uBurn, uGoT }, { side: THREE.BackSide })));
  const streak = T.swarm(130, "float u = fract(r.x + s * (0.35 + 0.5 * r.y)); vec3 f_ = uAim, x_ = normalize(cross(f_, vec3(0.0, 1.0, 0.0))), y_ = cross(x_, f_); float a = r.z * 6.283, k = mix(0.9, 2.6, r.w); p = uHead + f_ * mix(42.0, 1.5, u) + (x_ * cos(a) + y_ * sin(a)) * k; way = f_ * mix(0.5, 2.6, uBurn_); z = mix(0.05, 0.02, uBurn_) * (0.6 + r.y); b = smoothstep(0.0, 0.25, u);", "c = mix(vec3(2.4, 1.1, 0.18), vec3(7.0, 3.0, 0.7), uBurn_); w = smoothstep(1.0, 0.1, length(q)) * 0.8 * b;", { uniforms: { uHead: val(new V3()), uAim: val(new V3(0, 0, -1)), uBurn_: uBurn }, glow: true });
  const head = (streak.material as THREE.ShaderMaterial).uniforms;

  /* ---------- the catalyst: hundreds of square channels, worked out ray by ray */
  const K = S.place("fuel"), uHot = val(0), DEEPK = 17, CELL = 0.30;
  K.put(new THREE.Mesh(S.quad, S.mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform float uHot; ${AIR} ${HEAT} ${RING}
    const float P = ${CELL.toFixed(2)}, W = 0.075, L = ${DEEPK.toFixed(1)}, R = 6.2;
    vec3 fire_(float t) { return vec3(3.4, 0.62, 0.045) * t * t + vec3(1.7, 1.1, 0.45) * pow(t, 5.0); }
    /* Light in a channel: hot and dirty at the front, clean and blue at the back. */
    vec3 along_(float z, vec2 id) { float k = clamp(z / L, 0.0, 1.0), h = uHot * (0.72 + 0.5 * noise(id * 0.23 + uTime * 0.5)); vec3 c = fire_(h * exp(-k * 2.2) * 1.05); return c + mix(vec3(0.0), vec3(0.30, 0.75, 1.7), smoothstep(0.35, 1.0, k)) * 1.5; }
    vec3 cell(vec3 o, vec3 d, vec2 q, vec2 id, float soft_) { float h = P * (0.5 - W); vec2 s = (sign(d.xy) * h - q) / d.xy; float t = min(s.x, s.y), e = (-L - o.z) / d.z; vec3 back = vec3(1.1, 1.9, 3.2) * 1.4; if (t > e) return back; vec3 p = o + d * t; float z = -p.z; vec2 w = s.x < s.y ? vec2(q.y + d.y * t, z) : vec2(q.x + d.x * t, z);
      float rough_ = fbm(w * vec2(26.0, 7.0) + id * 3.1), corner = smoothstep(h, h * 0.55, abs(w.x)); vec3 a = mix(vec3(0.44, 0.36, 0.27), vec3(0.62, 0.55, 0.45), rough_); vec3 c = a * along_(z, id) * (0.35 + 0.75 * corner) * (s.x < s.y ? 0.82 : 1.0); vec2 g = floor(w * vec2(70.0, 22.0)); float sp = step(0.985, hash(g + id)); c += vec3(1.6, 1.7, 1.9) * sp * smoothstep(0.6, 1.0, sin(uTime * 5.0 + hash(g) * 40.0)) * (1.0 - soft_); return mix(c, back, smoothstep(L * 0.85, L, z) * 0.4); }
    void main() { vec4 a_ = uRay * vec4(vQ, 1.0, 1.0); vec3 o = uEye, d = normalize(a_.xyz / a_.w - uEye), c; if (abs(d.x) < 1e-4) d.x = 1e-4; if (abs(d.y) < 1e-4) d.y = 1e-4;
      if (o.z > 0.0) { float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), C = dot(o.xy, o.xy) - R * R, tw = (-B + sqrt(max(B * B - A * C, 0.0))) / A, tp = d.z < 0.0 ? -o.z / d.z : 1e6;
        if (tp < tw) { vec2 p = o.xy + d.xy * tp, id = floor(p / P), f = fract(p / P) - 0.5; float px = tp * uPx / P, m = smoothstep(0.5 - W - px, 0.5 - W + px, max(abs(f.x), abs(f.y))), far_ = smoothstep(0.35, 0.9, px); vec3 in_ = cell(vec3(p, 0.0), d, f * P, id, far_), face = mix(vec3(0.50, 0.43, 0.34), vec3(0.62, 0.55, 0.46), hash(id)) * (vec3(0.05) + fire_(uHot * 0.62) * 0.55 + vec3(1.0, 0.42, 0.10) * 0.45 * uHot); c = mix(in_, face, m * 0.92); c = mix(c, along_(1.2, id) * 0.42, far_); c *= 1.0 - 0.75 * smoothstep(R - 0.9, R, length(p)); }
        else { vec3 p = o + d * tw; float t = atan(p.y, p.x) / 6.28318 + 0.5, bd = exp(-(p.z - 3.0) * (p.z - 3.0) * 9.0); vec3 a = tint_(vec3(0.34, 0.31, 0.29), 0.5 * exp(-abs(p.z - 3.0) * 0.5)) * (1.0 - 0.55 * bd * (0.5 + 0.5 * sin(t * 700.0))); float f = 0.62 * ring(t, 12.0, p.z * 0.35 + uTime * 3.0) + 0.38 * ring(t, 29.0, p.z * 0.8 + uTime * 5.0); c = a * fire_(uHot * (0.30 + 0.55 * f)) * 0.8 + fire_(uHot * smoothstep(0.5, 0.9, f)) * 0.5; }
        c += fire_(uHot * 0.45) * smoothstep(0.55, 0.95, fbm(d.xy * 4.0 + vec2(uTime * 0.6, -uTime))) * 0.5; }
      else { vec2 id = floor(o.xy / P); c = cell(o, d, (fract(o.xy / P) - 0.5) * P, id, 0.0); }
      gl_FragColor = show(c); }`, { ...K.u, uRay: S.ray, uHot, uPx: val(0.001) }, { depthWrite: false })), 9);
  const uPx = ((K.scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uPx; ((K.scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).fragmentShader = ((K.scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).fragmentShader.replace("uniform float uHot;", "uniform float uHot, uPx;");

  /* ---------- the silencer: a tube full of holes, where the bang gets quieter ring by ring */
  const N = S.place("hall", { yaw: -92 }), LONG = 210;
  N.put(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, LONG, 96, 1, true).rotateX(Math.PI / 2).translate(0, 0, -LONG / 2), S.mat("varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", `varying vec3 vP; ${AIR} ${HEAT}
    void main() { vec3 e = uEye - vP; float far = length(e), s = -vP.z, t = atan(vP.y, vP.x) / 6.28318 + 0.5; vec3 v = e / far, n = vec3(-normalize(vP.xy), 0.0); float nv = max(dot(n, v), 0.0);
      float quiet = exp(-s * 0.014), wave = pow(0.5 + 0.5 * cos((s - uTime * 46.0) * 0.21), 14.0) * quiet; vec3 bang = mix(vec3(1.2, 2.0, 3.0), vec3(6.0, 1.9, 0.3), smoothstep(0.25, 0.8, quiet));
      vec2 g = vec2(t * 24.0, s * 1.02); g.x += 0.5 * step(0.5, fract(g.y * 0.5)); vec2 f = fract(g) - 0.5, id = floor(g); f *= vec2(0.785, 0.98); float hr = length(f), aa = fwidth(s) * 0.75 + 0.004, hole = smoothstep(0.24 + aa, 0.24 - aa, hr), lip = smoothstep(0.31, 0.25, hr) * (1.0 - hole), keep = smoothstep(0.9, 0.2, aa); hole = mix(0.20, hole, keep);
      vec3 out_ = vec3(1.15, 1.10, 0.92) * (0.02 + 2.6 / (1.0 + 0.0016 * (${LONG.toFixed(1)} - s) * (${LONG.toFixed(1)} - s))), a = mix(vec3(0.50, 0.48, 0.46), tint_(vec3(0.50, 0.48, 0.46), clamp(0.9 - s * 0.012, 0.0, 1.0)), 0.45);
      vec3 c = a * (bang * (wave * 1.5 + 0.035 * quiet) + out_ * (0.10 + pow(1.0 - nv, 2.5)) + 0.008) * (0.8 + 0.3 * noise(vec2(t * 90.0, s * 0.8))); c += lip * keep * (bang * wave * 0.9 + out_ * 0.9 * pow(1.0 - nv, 2.0) + 0.02);
      vec3 wool = vec3(0.30, 0.17, 0.06) * (0.3 + 0.9 * fbm(g * 6.0 + id)) * (bang * (wave * 2.2 + 0.10 * quiet) + out_ * 0.22); c = mix(c, wool, hole); gl_FragColor = show(c); }`, N.u, { side: THREE.BackSide })));
  N.put(new THREE.Mesh(new THREE.CircleGeometry(3.05, 48).translate(0, 0, -LONG + 0.5), S.mat("varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", `varying vec3 vP; ${AIR} void main() { vec3 d = normalize(vP - uEye); gl_FragColor = show(air(normalize(vec3(d.x * 2.0, d.y * 2.0, -1.0)), 3.0) * 1.8 + 0.8); }`, N.u)));

  /* ---------- the hall and the organ */
  const O = S.place("hall", { yaw: -92, gain: 0.5, sun: [-0.45, 0.62, 0.64], sunC: [1.3, 1.05, 0.74] }), room = { uMid: val(new V3(0, 160, 330)), uHalf: val(new V3(720, 760, 560)) };
  O.put(new THREE.Mesh(S.quad, S.mat(PASS, `varying vec2 vQ; uniform mat4 uRay; ${AIR} ${ROOM} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); vec3 c = mix(hall(uEye, d, 1.0), hall(uEye, d, 3.6), 0.38) * 0.60; gl_FragColor = show(dusk(c)); }`, { ...O.u, ...room, uRay: S.ray }, { depthWrite: false })), 9);
  O.thing("fl", { uniforms: room, code: { head: ROOM, last: "c = mix(hall(vP + vec3(0.0, 1.0, 0.0), vec3(0.0, -1.0, 0.0), 1.0), hall(vP + vec3(0.0, 1.0, 0.0), vec3(0.0, -1.0, 0.0), 4.0), 0.3) * 0.60 * mix(1.0, clamp(lum * uLift, 0.10, 1.05), smoothstep(1.0, 0.75, max(abs(vP.x) / 450.0, abs(vP.z - 70.0) / 310.0))); c = dusk(c);".replace("uLift", "1.15") } });
  const uHit = val(new Array(8).fill(0)), sing = { uniforms: { uHit, ...room } }, VERT = "varying float vK, vHit; uniform float uHit[8];", BEND = "vK = aA.a * 15.9375; int k_ = int(vK + 0.5); vHit = k_ < 8 ? uHit[k_] : 0.0; q.x += vHit * 0.22 * sin(uTime * 130.0 + position.y * 0.03) * smoothstep(100.0, 300.0, position.y);", HD = `varying float vK, vHit; ${HEAT}`;
  /* What a pipe mirrors: the hall, darker towards its neighbours. */
  const NEAR = "l *= 0.52; ", mouth = "float in_ = smoothstep(0.862, 0.885, vU.y); a = mix(a, vec3(0.035, 0.03, 0.028), in_); r = mix(r, 0.7, in_);", ember = "c += vec3(5.0, 1.35, 0.14) * vHit * in_ * exp(-(vU.y - 0.86) * 9.0);";
  O.thing("front", { ...sing, code: { vert: VERT, bend: BEND, head: HD, spot: `${NEAR} float up_ = (0.80 - vU.y) * 340.0, h_ = max(1.0 - max(up_ - 3.0, 0.0) / (44.0 + 10.0 * noise(vec2(vK * 3.0, vU.x * 3.0))), 0.85 * (1.0 - abs(vU.y - 0.018) * 22.0)); h_ = max(h_, 0.45 * exp(-abs(vO.y - 232.0) * 0.12)); a = mix(a, tint_(a, clamp(h_ + 0.05 * (noise(vec2(vU.x * 9.0, vO.y * 0.2)) - 0.5), 0.0, 1.0)), 0.62) * 0.92; r = 0.13 + 0.06 * noise(vec2(vU.x * 260.0, vO.y * 0.05)); ${mouth} r = max(r, min(0.5, length(fwidth(n)) * 0.55));`, last: ember + "c += vec3(1.8, 0.30, 0.03) * vHit * smoothstep(0.62, 0.80, vU.y) * (1.0 - in_) * 0.55;" } });
  O.thing("headers", { ...sing, code: { vert: VERT, bend: BEND, head: HD, spot: "l *= 0.52; float h_ = smoothstep(150.0, 60.0, vO.y) * 0.9 + 0.08 * noise(vO.xy * 0.2); a = mix(a, tint_(a, clamp(h_, 0.0, 1.0)), 0.45); r = 0.16 + 0.05 * noise(vO.xy * 2.0); r = max(r, min(0.5, length(fwidth(n)) * 0.55));" } });
  O.thing("trumpets", { ...sing, code: { vert: VERT, bend: BEND, head: HD, spot: "l *= 0.52; float z_ = vO.z, tr_ = step(vK, 8.5); vec2 ax = vec2(0.0); float rad = smoothstep(64.0, 78.0, z_) * tr_; a = mix(a, tint_(a, clamp(rad * 0.95 * step(vU.y, 0.835), 0.0, 1.0)), 0.6); float in_ = smoothstep(0.845, 0.875, vU.y) * tr_ * step(14.5, z_); a = mix(a, vec3(0.05, 0.045, 0.04), in_ * 0.9); r = mix(0.10, 0.62, in_); r = max(r, min(0.5, length(fwidth(n)) * 0.55));", last: "c += vec3(5.0, 1.35, 0.14) * vHit * in_ * exp(-(vU.y - 0.86) * 10.0);" } });
  O.thing("back", { ...sing, code: { spot: "l *= 0.52; a *= 0.75 + 0.4 * noise(vO.xy * 0.12); r = max(r, min(0.5, length(fwidth(n)) * 0.55));" } }); O.thing("chest", { code: { head: HEAT, spot: "l *= 0.52; a = mix(a, tint_(a, 0.30 * smoothstep(0.62, 0.9, noise(vec2(vO.x * 0.09, 3.0)))), 0.5); r = 0.24 + 0.10 * noise(vec2(vO.x * 0.4, vO.y * 9.0));" } }); O.thing("fixings", { gain: 0.5, code: { spot: "r = max(r, min(0.5, length(fwidth(n)) * 0.55));" } }); O.thing("stand", { gain: 0.6 });
  /* Flames at the mouths. One card for each pipe, which always faces the camera. */
  const MOUTH: number[][] = []; { const K_ = [[400, 6.5, 0], [371, 5.8, 1], [341, 5.3, 3], [311, 4.8, 5], [286, 4.3, 7], [300, 4.7, 6], [331, 5.2, 4], [364, 6, 2]]; let x = 0; K_.forEach(([h, r, n], k) => { if (k) x += K_[k - 1][1] + r + 2.1; for (const s of k ? [1, -1] : [1]) MOUTH.push([s * x, h, 6 + (k === 0 ? 3.5 : 0) + (k > 5 ? 2.5 : 0), r, n]); }); }
  const card = new THREE.InstancedBufferGeometry(); card.setIndex(S.quad.index); card.setAttribute("position", S.quad.attributes.position); card.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(MOUTH.flatMap((m) => m.slice(0, 4))), 4)); card.setAttribute("aN", new THREE.InstancedBufferAttribute(new Float32Array(MOUTH.map((m) => m[4])), 1)); card.instanceCount = MOUTH.length;
  O.put(new THREE.Mesh(card, S.mat("attribute vec4 aAt; attribute float aN; uniform float uHit[8]; varying vec2 vQ; varying float vH, vS; void main() { vH = uHit[int(aN + 0.5)]; vS = aN * 7.3 + aAt.x; vQ = vec2(position.x, position.y * 0.5 + 0.5); vec3 x = normalize(vec3(viewMatrix[0].x, 0.0, viewMatrix[2].x)); float w = aAt.w * 2.6, h = 74.0 * (0.55 + 0.45 * vH); vec3 p = aAt.xyz + x * position.x * w + vec3(0.0, vQ.y * h - 7.0, 0.0); gl_Position = vH > 0.01 ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(2.0); }",
    `varying vec2 vQ; varying float vH, vS; ${AIR} void main() { float y = vQ.y, t = uTime * 3.4; vec2 q = vec2(vQ.x * 1.7 + (noise(vec2(vS, y * 3.0 - t)) - 0.5) * 1.1 * y, y); float body = 1.0 - smoothstep(0.0, 1.0, abs(q.x) / (0.62 * sqrt(max(0.001, 1.0 - y)) * (0.45 + 0.75 * smoothstep(0.0, 0.22, y)))), n = fbm(vec2(q.x * 2.6 + vS, y * 3.6 - t * 1.9)); float f = clamp(body * (0.55 + 1.1 * n) - y * 0.42, 0.0, 1.0) * smoothstep(0.02, 0.10, y) * vH; vec3 c = mix(vec3(0.10, 0.35, 2.6), vec3(5.0, 1.5, 0.16), smoothstep(0.05, 0.32, y + 0.2 * n)) * f * 1.7 + vec3(4.0, 3.0, 1.4) * pow(f, 4.0); vec3 k = show(c).rgb * (1.0 - uFade); gl_FragColor = vec4(k - show(vec3(0.0)).rgb, 0.0); }`, { ...O.u, uHit }, { ...over, side: THREE.DoubleSide })), 12);

  const CAM_A = [[0, 5, -6.5, 27, 0, 1.4, 0, 37], [0.028, 5, -6.5, 27, 0, 1.4, 0, 37], [0.075, 9, -8.5, 13, 0, -4.4, 0, 40], [0.115, 5, -3, 22, 0, -0.5, 0, 40], [0.155, 13, 5, 28, 1, -4.6, 0, 42], [0.225, -11, 4, 27, -1, -4.6, 0, 42], [0.275, -9, 4, 20, 0, 1, 0, 40], [0.305, -4, 9, 13, 0.4, 5, 0, 40], [0.326, 0.6, 12.4, 4.2, 0.72, 6.2, -0.1, 44]];
  const CAM_K = [[0.47, 0.6, 0.4, 24, 0.15, 0.15, 0, 52], [0.505, 0.3, 0.25, 11, 0.15, 0.15, 0, 50], [0.532, 0.17, 0.16, 2.2, 0.15, 0.15, -1, 50], [0.541, 0.15, 0.15, 0.25, 0.15, 0.15, -2, 54], [0.567, 0.15, 0.15, -15, 0.15, 0.15, -20, 66]];
  const CAM_O = [[0.655, 0, 197, 99, 0, 196, 60, 40], [0.668, 0, 197, 104, 0, 196, 60, 40], [0.71, 34, 188, 180, 6, 200, 0, 44], [0.755, 60, 150, 480, 0, 212, 0, 49], [0.815, -20, 150, 505, 0, 212, 0, 49], [0.862, -150, 330, 210, -10, 318, 0, 44], [0.898, 70, 408, 170, 10, 345, 0, 44], [0.935, 40, 190, 540, 0, 205, 0, 48], [1, 26, 175, 545, 0, 205, 0, 48]];
  const at = new V3(), aim = new V3(), tilt = new M4(), spin = new M4(), Q = new THREE.Quaternion(), Z = new V3(0, 0, 1), beats: number[][] = []; { let t = 0; for (const [n, l] of TUNE) { beats.push([t, n, l]); t += l; } }

  return {
    scenes: [A.scene, T.scene, K.scene, N.scene, O.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      gl.clear(); const tall = w < h, one = S.one; S.cuts([[LINE, 0.012, 0.02, 1, 0.62, 0.14], [CAT, 0.012, 0.018, 1, 0.80, 0.45], [MUTE, 0.012, 0.016, 0.84, 0.94, 1], [HALL, 0.016, 0.028, 1, 0.97, 0.88]], p);
      if (p < LINE) {
        one.uExpo.value = 1.0; const e = lin(p, 0.095, 0.165) * (1 - lin(p, 0.235, 0.285)), lie = part(e, 0.05, 0.85) * (tall ? 0.22 : 1.42), run = part(p, 0.27, 0.30), up = part(p, 0.080, 0.115) * (1 - part(p, 0.262, 0.290));
        tilt.makeRotationFromQuaternion(Q.setFromAxisAngle(Z, -lie)); uTilt.value.copy(tilt); const shake = run * 0.03 * Math.sin(time * 90), turn = time * 0.5 * e + run * time * 30;
        for (const n of names) {
          const [a, b, late] = SIT[n], t = part(e, late * 0.8, 0.62 + late * 1.8), y = mix(a, b, t) * (tall && t > 0 ? mix(1, 0.86, t) : 1), m = P[n].matrix; m.copy(tilt).multiply(move(shake, y, 0));
          if (/shaft|core|copper|comm|impeller/.test(n)) m.multiply(spin.makeRotationY(-turn)); else if (t > 0) m.multiply(spin.makeRotationY(t * 0.6 + 0.25 * Math.sin(time * 0.5 + b))); if (n === "hose" || n === "rod") { m.makeTranslation(shake, a + 26 * up, 0); P[n].visible = up < 0.99; }
        }
        uGone.value = lin(p, 0.10, 0.235); dirt.visible = uGone.value > 0 && uGone.value < 1; foam.uGo.value = time; uRun.value = run;
        S.film(CAM_A, p, w, h, { sx: mx, sy: my, sway: p > 0.29 ? 0.4 : 1.5, time, aside: 0.40 * (1 - part(p, 0.028, 0.08)), drop: 0.44 * (1 - part(p, 0.028, 0.08)) - 0.20 * between(p, 0.155, 0.225, 0.03) * 0.4, wide: tall && p > 0.08 && p < 0.28 ? 1.75 : 1.5, near: 0.3, far: 200 }); gl.render(A.scene, S.eye); return;
      }
      if (p < CAT) {
        const u = p < 0.40 ? mix(0.01, 0.36, Math.pow(lin(p, LINE, 0.40), 1.35)) : mix(0.36, 0.70, lin(p, 0.40, CAT)), flash = between(p, 0.398, 0.402, 0.012); uBurn.value = part(p, 0.392, 0.404); one.uExpo.value = mix(0.92, 0.72, uBurn.value) + 1.6 * flash; uGoT.value = time * 1.2 + p * 60;
        way.getPointAt(u, at); way.getPointAt(Math.min(1, u + 0.05), aim); head.uHead.value.copy(at); head.uAim.value.copy(aim).sub(at).normalize(); streak.uGo.value = time * 1.5 + p * 40;
        S.film([[0, at.x, at.y, at.z, aim.x, aim.y, aim.z, 74], [1, at.x, at.y, at.z, aim.x, aim.y, aim.z, 74]], p, w, h, { sx: mx, sy: my, sway: 0.5, time, wide: 1.25, near: 0.05, far: 500, roll: 0.12 * Math.sin(p * 60) }); gl.render(T.scene, S.eye); return;
      }
      if (p < MUTE) {
        one.uExpo.value = mix(0.8, 1.0, part(p, 0.53, 0.56)); uHot.value = mix(0.98, 0.80, part(p, 0.47, 0.50)) * (0.97 + 0.03 * Math.sin(time * 9)); const close = part(p, 0.515, 0.535);
        S.film(CAM_K, p, w, h, { sx: mx, sy: my, sway: mix(0.8, 0.012, close), time, wide: 1.4, near: 0.01, far: 100, aside: 0.30 * between(p, 0.488, 0.532, 0.012) * (1 - close), drop: -0.2 * between(p, 0.488, 0.532, 0.012) * (1 - close), roll: 0.25 * lin(p, 0.541, 0.567) }); uPx.value = 2 * Math.tan(S.eye.fov * Math.PI / 360) / h; gl.render(K.scene, S.eye); return;
      }
      if (p < HALL) {
        one.uExpo.value = 0.95; const z = -mix(3, LONG - 16, Math.pow(lin(p, MUTE, HALL), 1.25)); S.film([[0, 0.5, 0.35, z, 0, 0, z - 30, 72], [1, 0.5, 0.35, z, 0, 0, z - 30, 72]], p, w, h, { sx: mx, sy: my, sway: 0.7, time, wide: 1.2, near: 0.05, far: 400, roll: 0.5 * lin(p, MUTE, HALL) }); gl.render(N.scene, S.eye); return;
      }
      one.uExpo.value = 1.0; const now = performance.now() / 1000, hits = uHit.value as number[], demo = between(p, 0.73, 0.915, 0.015), bt = (time / 0.27) % 40; for (let i = 0; i < 8; i++) { let v = heat(i, now); if (demo > 0) for (const [t, n, l] of beats) if (n === i && bt >= t && bt < t + l) v = Math.max(v, demo * Math.min(1, (bt - t) * 5) * Math.min(1, (t + l - bt) * 3)); hits[i] = v; }
      S.film(CAM_O, p, w, h, { sx: mx, sy: my, sway: mix(3, 16, part(p, 0.68, 0.76)), time, aside: 0.34 * between(p, 0.755, 0.815, 0.03) + 0.36 * part(p, 0.90, 0.94), drop: 0.16 * between(p, 0.755, 0.815, 0.03) * -1 + 0.46 * part(p, 0.90, 0.94), wide: 1.46, near: 2, far: 3000 }); gl.render(O.scene, S.eye);
    },
  };
}
void rnd;
