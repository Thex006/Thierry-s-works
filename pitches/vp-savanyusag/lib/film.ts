import * as THREE from "three";
import { BASE, BRINE, JAR, SKY } from "./glsl";

/* One film: a big jar of cucumbers stands on a table at the edge of a field. Days race past and pickle it, the visitor goes through
   the glass into the brine, rises out of it, and stands in a dark room where 27 jars fill a window like stained glass. */
const HOURS = ["sunrise", "morning", "mid_morning", "noon", "afternoon", "late_afternoon", "sunset", "dusk_2", "moonrise", "moon_noon", "dawn"] as const;
const PICS = [...HOURS.map((h) => `q_${h}` as const), "veg", "wood", "wood_n", "under", "caustic", "stone", "stone_n", "wall", "jars"] as const;
const MESHES = ["jar", "props", "gherkin", "garlic", "chili"] as const;
type Pic = (typeof PICS)[number];
export async function load() {
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const [m, p] = await Promise.all([Promise.all(MESHES.map((f) => fetch(`/set/${f}.bin`).then((r) => r.arrayBuffer()))), Promise.all(PICS.map(picture))]);
  return { bin: Object.fromEntries(MESHES.map((f, i) => [f, m[i]])) as Record<(typeof MESHES)[number], ArrayBuffer>, pic: Object.fromEntries(PICS.map((f, i) => [f, p[i]])) as Record<Pic, ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, val = <V,>(value: V) => ({ value }), RAD = Math.PI / 180;
const lin = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const part = (x: number, a: number, b: number) => { const t = lin(x, a, b); return t * t * (3 - 2 * t); };
const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h));
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}

/** Where everything happens on the scroll, 0 to 1. */
export const AT = { days: [0.035, 0.335], dive: 0.408, rise: 0.655 };
/* Sun and moon in every picture: degrees round the horizon, height, colour, strength. */
const LAMPS: [number, number, number[], number][] = [
  [115, 5, [1, 0.5, 0.2], 1.1], [103, 20, [1, 0.8, 0.55], 2.6], [81, 40, [1, 0.94, 0.82], 3.2], [36, 50, [1, 0.97, 0.9], 3.4], [1, 41, [1, 0.94, 0.8], 3.2], [-23, 19, [1, 0.78, 0.48], 2.8], [-32, 6, [1, 0.45, 0.16], 1.7], [-35, 6, [1, 0.5, 0.5], 0],
  [133, 14, [0.55, 0.72, 1], 0.5], [123, 60, [0.6, 0.75, 1], 0.5], [116, 5, [1, 0.6, 0.5], 0],
];
const GAIN = [0.42, 0.42, 0.44, 0.46, 0.44, 0.42, 0.42, 0.36, 0.22, 0.18, 0.32];

/* place on the scroll, camera x y z, looks at x y z, lens */
const CAM = [
  [0, 0.25, 1.95, 7.6, 0, 1.36, 0, 30],
  [0.035, 0.25, 1.95, 7.6, 0, 1.36, 0, 30],
  [0.12, -1.5, 2.25, 6.6, 0, 1.3, 0, 31],
  [0.22, 0.9, 1.7, 5.9, 0, 1.32, 0, 32],
  [0.3, 1.2, 1.55, 5.2, 0, 1.3, 0, 33],
  [0.345, 0.55, 1.4, 4.4, 0, 1.28, 0, 34],
  [0.408, 0.03, 1.3, 0.9, 0, 1.25, 0, 46],
];
const DEEP = [
  [0.408, 0, 0.2, 7.4, 0, 0.2, 0, 52],
  [0.46, 0.35, 0.05, 4.2, -0.6, 0.2, -3, 52],
  [0.52, -0.5, 0.35, 0.8, 0.7, 0.5, -5, 54],
  [0.575, 0.3, 1.0, -2.2, 0.1, 2.3, -7.5, 56],
  [0.62, 0.2, 2.9, -4.2, 0.3, 7.5, -6.6, 58],
  [0.655, 0.25, 5.9, -5.2, 0.35, 12, -5.9, 60],
];
const ROOM = [
  [0.655, 0.35, 1.5, 2.1, 0.5, 1.3, 0, 44],
  [0.7, 0.5, 1.5, 3.1, 0.5, 1.4, 0, 44],
  [0.78, 1.4, 1.7, 8.2, 0.3, 1.5, 0, 46],
  [0.87, 0.8, 2.6, 15.5, -0.2, -0.3, 0, 50],
  [0.94, -1.4, 5.0, 19.6, -1.6, -2.6, 2, 52],
  [1, -1.5, 5.3, 20.2, -1.7, -2.8, 2, 52],
];

const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
const PLAIN = "varying vec3 vP, vN; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }";
const still = (m: THREE.Mesh) => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

/** A mesh from Blender: place, sort of vegetable, its own number, direction, daylight and place in the picture, 16 bytes a corner. */
function open(b: ArrayBuffer, scale: number) {
  const d = new DataView(b), n = d.getUint32(0, true), m = d.getUint32(4, true) * 3, p = new Float32Array(n * 3), q = new Float32Array(n * 3), k = new Float32Array(n * 3), u = new Float32Array(n * 2), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    const o = 8 + i * 16, I = (j: number) => d.getInt16(o + j, true) * scale, N = (j: number) => d.getInt8(o + j) / 127;
    p.set([I(0), I(4), -I(2)], i * 3); q.set([N(8), N(10), -N(9)], i * 3); k.set([d.getUint8(o + 6), d.getUint8(o + 7) / 255, d.getUint8(o + 11) / 255], i * 3); u.set([d.getUint16(o + 12, true) / 65535, d.getUint16(o + 14, true) / 65535], i * 2);
  }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(q, 3)); g.setAttribute("aK", new THREE.BufferAttribute(k, 3)); g.setAttribute("uv", new THREE.BufferAttribute(u, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(8 + n * 16, 8 + n * 16 + m * 2)), 1)); return g;
}

/** Dill, the way it grows: a stem, arms on both sides, threads on the arms. Every piece is a line with a thickness at both ends. */
function dill(out: number[], from: THREE.Vector3, dir: THREE.Vector3, long: number, seed: number, wrap?: (v: THREE.Vector3) => THREE.Vector3) {
  const line = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const p = wrap ? wrap(a.clone()) : a, q = wrap ? wrap(b.clone()) : b; out.push(p.x, p.y, p.z, r0, q.x, q.y, q.z, r1); };
  const side = new V3(-dir.z + 0.01, 0.1 * (rnd(seed, 1) - 0.5), dir.x).normalize(), up = new V3().crossVectors(side, dir).normalize(), n = 15; let at = from.clone(), d = dir.clone();
  for (let i = 0; i < n; i++) {
    d = d.clone().addScaledVector(side, (rnd(seed, i) - 0.5) * 0.16).addScaledVector(up, (rnd(i, seed) - 0.45) * 0.14).normalize(); const to = at.clone().addScaledVector(d, long / n), k = i / n, r = long * 0.0075 * (1 - k * 0.75); line(at, to, r, r * 0.94);
    if (i > 2) for (const s of [-1, 1]) {
      const arm = long * 0.34 * Math.sin(Math.PI * Math.min(1, 0.25 + k * 0.8)) * (0.8 + 0.4 * rnd(i, seed + s)), a = d.clone().multiplyScalar(0.75).addScaledVector(side, s * 0.75).addScaledVector(up, (rnd(seed + s, i) - 0.5) * 0.7).normalize(); let q = to.clone();
      for (let j = 0; j < 6; j++) {
        const e = q.clone().addScaledVector(a, arm / 6); line(q, e, r * 0.42, r * 0.36);
        for (const z of [-1, 1]) { const t = a.clone().multiplyScalar(0.8).addScaledVector(d, z * 0.55).addScaledVector(up, (rnd(j + z, i * s + seed) - 0.5) * 0.9).normalize(), l = arm * 0.30 * (1 - j / 8) * (0.7 + 0.6 * rnd(j, i + z)); line(e, e.clone().addScaledVector(t, l), r * 0.30, r * 0.12); }
        q = e; a.addScaledVector(d, 0.05).normalize();
      }
    }
    at = to;
  }
}
const threads = (list: number[]) => {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.InstancedInterleavedBuffer(new Float32Array(list), 8);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("aA", new THREE.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute("aB", new THREE.InterleavedBufferAttribute(b, 4, 4)); g.instanceCount = list.length / 8; return g;
};

/* The window of the last room: 10, 10 and 7 jars under an arch. */
const PITCH = 1.12, ROWS = [-2.62, -0.55, 1.52], ARCH = { w: 5.85, foot: -2.75, spring: 1.75 };
const FLOOR = -5.6, WALLX = 15;
/** What the twelve pictures show, in the order they stand in the file. */
export const ORDER = ["kaposzta", "kovaszos", "csemege", "ecetes", "alma", "gyufa", "dinnye", "karfiol", "toltott", "cekla", "vegyes", "hagyma"];
const SHELF = [[1, 9, 4, 0, 10, 5, 3, 7, 9, 2], [7, 5, 2, 9, 11, 1, 8, 4, 0, 6], [6, 11, 9, 4, 5, 3, 10]];

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const sharp = gl.capabilities.getMaxAnisotropy(), all: THREE.Texture[] = [];
  const tex = (f: Pic, o: { wrap?: boolean; aniso?: boolean; pano?: boolean } = {}) => {
    const t = new THREE.Texture(kit.pic[f]); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.pano) t.wrapS = THREE.RepeatWrapping; if (o.aniso) t.anisotropy = Math.min(8, sharp); t.needsUpdate = true; all.push(t); return t;
  };
  const hours = HOURS.map((h) => tex(`q_${h}`, { pano: true })), T = { veg: tex("veg", { aniso: true }), wood: tex("wood", { wrap: true, aniso: true }), woodN: tex("wood_n", { wrap: true, aniso: true }), under: tex("under"), net: tex("caustic", { wrap: true }), stone: tex("stone", { wrap: true, aniso: true }), stoneN: tex("stone_n", { wrap: true, aniso: true }), wall: tex("wall", { wrap: true, aniso: true }), jars: tex("jars", { aniso: true }) };
  const eye = new THREE.PerspectiveCamera(30, 1, 0.02, 120), one = { uEye: val(new V3()), uFade: val(0), uVeil: val(new V3(1, 1, 1)), uTime: val(0) };
  const day = { tSkyA: val(hours[0]), tSkyB: val(hours[1]), uMix: val(0), uYaw: val(0), uGain: val(1), uSun: val(new V3(0, 1, 0)), uSunC: val(new V3(1, 1, 1)) }, jarU = { uDone: val(0), uLens: val(1), tVeg: val(T.veg) };
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ vertexShader: "uniform vec3 uEye;\n" + vertexShader, fragmentShader: BASE + fragmentShader, uniforms: { ...one, ...uniforms }, side: THREE.FrontSide, ...o });
  const quad = new THREE.PlaneGeometry(2, 2), glow: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

  /* ---------- 1. the table at the edge of the field ---------- */
  const table = new THREE.Scene(), wide = { ...day, ...jarU };
  /* What a fresh or a pickled vegetable looks like: the photo of the scan, its colour pulled from garden green to olive. */
  const SKIN = `uniform sampler2D tVeg; vec3 skin(vec2 uv, vec3 k, float done) { vec3 t = texture2D(tVeg, uv).rgb; t *= t; if (k.x > 1.5) return k.x < 2.5 ? mix(t, vec3(0.62, 0.52, 0.30) * (0.5 + t.g), done * 0.5) * (0.9 + 0.2 * k.y) : t * 1.6; float l = dot(t, vec3(0.25, 0.65, 0.10)); vec3 to = k.x < 0.5 ? vec3(0.80, 0.82, 0.12) : vec3(0.52, 0.56, 0.11);
    return mix(t * (k.x < 0.5 ? 1.7 : 0.85), to * pow(l, 0.72) * (k.x < 0.5 ? 0.95 : 0.80), done * 0.92) * (0.82 + 0.36 * k.y); }`;
  /* What the jar lets through of the sun on its way to p: a bright line in the middle of its shadow, as behind every round bottle. */
  const CAST = `vec3 rays(vec3 p) { float h = length(uSun.xz); vec2 l = uSun.xz / h; float s = -dot(p.xz, l), b = p.x * l.y - p.z * l.x, y = p.y + s * uSun.y / h, soft = 0.012 + max(s, 0.0) * 0.022; if (s < -0.8) return vec3(1.0);
      vec2 q = p.xz + uSun.xz * (2.84 - p.y) / max(uSun.y, 0.02); float plate = smoothstep(0.99 + soft * 1.5, 0.99 - soft * 1.5, length(q)), R = outer(clamp(y, 0.0, TALL)), in_ = smoothstep(R + soft, R - soft, abs(b)) * (1.0 - smoothstep(TALL - soft, TALL + soft, y)) * smoothstep(-0.8, -0.3, s);
      float w = R * (abs(1.0 - s / 1.75) * 0.85 + 0.09), g = exp(-pow(b / w, 2.0) * 1.5) * R / w, full = 1.0 - smoothstep(LEVEL - soft, LEVEL + soft, y); vec3 tint = mix(vec3(0.72, 0.92, 0.30), vec3(1.0, 0.68, 0.12), uDone); float lumps = 0.25 + 1.5 * noise(vec2(b / w * 1.4 + 3.0, y * 3.1)) * noise(vec2(b * 6.0, y * 7.0 + 5.0));
      vec3 brine_ = tint * min(g * lumps * 1.15, 3.2) * mix(1.0, 0.55, uDone), empty = vec3(0.55) + 0.8 * smoothstep(R * 0.80, R * 0.95, abs(b)); return mix(vec3(1.0), mix(empty, brine_, full), in_) * (1.0 - plate * 0.94); }`;
  const lie = [[-1.35, 0.17, 0.35, 0.87, 0.50, 0.42], [-1.76, 0.15, -0.16, 0.52, 0.85, 0.38], [1.42, 0.16, -0.38, 0.84, -0.54, 0.40], [-1.06, 0.24, 0.96, 1, 0, 0.05], [1.28, 0.22, 0.54, 0.3, 0.9, 0.06]], thick = [0.165, 0.15, 0.155, 0.26, 0.24];
  const LUMPS = `float lumps(vec3 p) { float o = 1.0; vec3 a, d, c; vec3 L = uSun; float r, m; ${lie.map((c, i) => `a = vec3(${c[0]}, ${c[1]}, ${c[2]}) - p; d = vec3(${c[3]}, 0.0, ${c[4]}) * ${c[5].toFixed(2)}; { float dl = dot(d, L), dd = dot(d, d), al = dot(a, L), ad = dot(a, d), den = max(dd - dl * dl, 1e-5), u = clamp((dl * al - ad) / den, -1.0, 1.0), t = al + u * dl; r = length(a + d * u - L * t); m = 0.02 + max(t, 0.0) * 0.03; o *= 1.0 - smoothstep(${thick[i]} + m, ${thick[i]} - m * 1.4, r) * step(0.0, t); }`).join("\n")} return o; }`;
  const board = still(new THREE.Mesh(new THREE.PlaneGeometry(44, 15).rotateX(-Math.PI / 2).translate(0, 0, 3.1), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWood, tWoodN, tUnder; ${SKY}${JAR}${CAST}${LUMPS}
    void main() {
      vec2 q = vP.zx * vec2(1.0, 1.0) * 0.158 + vec2(0.36, 0.13); vec3 a = texture2D(tWood, q).rgb, m = texture2D(tWoodN, q).rgb; a = a * a * vec3(1.25, 1.05, 0.80) * 1.25; vec2 s = (m.xy * 2.0 - 1.0) * 0.9; vec3 n = normalize(vec3(s.y, 1.0, -s.x)), v = normalize(uEye - vP);
      vec2 u = vP.xz / 4.8 + 0.5; float ao = texture2D(tUnder, u).r; vec2 far = smoothstep(vec2(0.0), vec2(0.06), u) * smoothstep(vec2(1.0), vec2(0.94), u); ao = mix(1.0, ao, far.x * far.y);
      vec3 through = rays(vP) * lumps(vP); vec3 c = a * (dome(n) * ao * 1.05 + uSunC * max(0.0, dot(n, uSun)) * through * 1.35); vec3 r = reflect(-v, n); r.y = abs(r.y); c += sky(r, 5.0) * fresnel(dot(n, v), 0.03) * (1.0 - m.z) * 1.3 * ao; c += uSunC * shine(n, v, uSun, 0.45) * through * 0.6;
      gl_FragColor = show(c);
    }`, { ...wide, tWood: val(T.wood), tWoodN: val(T.woodN), tUnder: val(T.under) })));
  const back = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; ${SKY} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); gl_FragColor = show(sky(normalize(a.xyz / a.w - uEye), 0.0)); }`, { ...day, uRay: val(new THREE.Matrix4()) }, { depthWrite: false }))); back.renderOrder = 9;
  const VEGV = "attribute vec3 aK; varying vec3 vP, vN, vK; varying vec2 vU;", things = still(new THREE.Mesh(open(kit.bin.props, 1e-4), mat(`${VEGV} void main() { vP = position; vN = normal; vK = aK; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, `varying vec3 vP, vN, vK; varying vec2 vU; ${SKY}${JAR}${CAST}${SKIN}
    void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), a = skin(vU, vK, 0.0); float ao = vK.z; vec3 r = reflect(-v, n), through = rays(vP), c = a * (dome(n) * ao * 1.25 + vec3(0.30, 0.25, 0.18) * dome(vec3(0, 1, 0)) * (0.7 - 0.3 * n.y) * ao + uSunC * (max(0.0, dot(n, uSun)) + 0.10 * max(0.0, 0.6 - dot(n, uSun))) * through * 1.3); c += sky(r, 4.5) * fresnel(dot(n, v), 0.035) * ao * 0.7 + uSunC * shine(n, v, uSun, 0.33) * through * 0.7; gl_FragColor = show(c); }`, wide)));
  /* The jar: what shines through its brine, the cucumbers, the dill, the bubbles, and the glass in front. */
  const wall: THREE.Vector2[] = [[0.001, 0], [0.66, 0], [0.74, 0.012], [0.81, 0.055], [0.845, 0.13], [0.85, 0.22]].map(([a, b]) => new V2(a, b)); for (let y = 0.4; y < 2.44; y += y < 1.9 ? 0.25 : 0.04) { const t = part(y, 2.05, 2.42); wall.push(new V2(0.85 - 0.16 * t, y)); }
  wall.push(new V2(0.69, 2.56), new V2(0.722, 2.6), new V2(0.728, 2.66), new V2(0.715, 2.71), new V2(0.69, 2.72), new V2(0.665, 2.71)); const body = new THREE.LatheGeometry(wall, 144);
  const through = still(new THREE.Mesh(body, mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWood; ${SKY}${JAR}${BRINE}
    void main() {
      if (vP.y > LEVEL) discard; vec3 d = normalize(vP - uEye), n = normalize(vec3(vP.x, 0.0, vP.z)), r = refract(d, n, 1.0 / NW); float t = -2.0 * dot(vP.xz, r.xz) / max(dot(r.xz, r.xz), 1e-4); vec3 q = vP + r * t; float cut = 1.0;
      if (q.y < 0.05) { cut = (vP.y - 0.05) / max(vP.y - q.y, 1e-4); t *= cut; q = vP + r * t; }
      vec3 o = refract(r, -normalize(vec3(q.x, 0.0, q.z)), NW), c; if (dot(o, o) < 0.5) o = reflect(r, -normalize(vec3(q.x, 0.0, q.z)));
      if (cut < 1.0) c = vec3(0.16, 0.12, 0.07) * dome(vec3(0, 1, 0)); else if (o.y < -0.01) { vec3 g = q + o * (q.y / -o.y); vec3 w = textureLod(tWood, g.zx * 0.158 + vec2(0.36, 0.13), 3.0).rgb; c = -g.z < 4.4 ? w * w * vec3(1.55, 1.3, 1.0) * (dome(vec3(0, 1, 0)) + uSunC * uSun.y) : sky(o, 1.0); } else c = sky(o, 0.5);
      gl_FragColor = show(brine(c, t, d, vP.y));
    }`, { ...wide, tWood: val(T.wood) }, { depthWrite: false }))); through.renderOrder = 2;
  const INJAR = `vec3 lit(vec3 a, vec3 n, float ao, vec3 p) { float in_ = length(p.xz) / 0.8; vec3 back = dome(-n) * 0.35 + dome(n) * 0.75; float s = dot(n, uSun); return a * (back * (0.35 + 0.65 * ao) * (0.55 + 0.6 * in_) * 1.5 + uSunC * (max(0.0, s) * 0.75 + max(0.0, -s) * 0.22 + 0.10) * (0.25 + 0.75 * ao) * (0.35 + 0.8 * in_ * in_)); }`;
  const cukes = still(new THREE.Mesh(open(kit.bin.jar, 1e-4), mat(`${VEGV} varying float vS, vD; varying vec3 vW; ${JAR} void main() { vW = position; vP = seem(position, vS, vD); vN = normal; vK = aK; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, `varying vec3 vP, vN, vK, vW; varying vec2 vU; varying float vS, vD; ${SKY}${JAR}${BRINE}${SKIN}${INJAR}
    void main() { if (abs(vS) > 0.975) discard; vec3 n = normalize(vN), v = normalize(uEye - vW); vec3 a = skin(vU, vK, uDone), c = lit(a, n, vK.z, vW); c += dome(reflect(-v, n)) * fresnel(dot(n, v), 0.015) * vK.z * 0.35; gl_FragColor = show(brine(c, vD, -v, vW.y)); }`, wide))); cukes.renderOrder = 3;
  const herb: number[] = [];
  for (let i = 0; i < 7; i++) { const a0 = 0.55 + i * 0.93, y0 = 0.15 + 0.75 * rnd(i, 3); dill(herb, new V3(0, y0, 0), new V3(0.35 * (rnd(i, 5) - 0.5), 1, 0.001).normalize(), 1.0 + 0.45 * rnd(i, 8), i + 1, (v) => { const a = a0 + v.x / 0.78, y = Math.min(v.y, 2.24), t = part(y, 2.05, 2.42), r = 0.785 - 0.16 * t - Math.min(0.10, Math.abs(v.z) * 0.35); return new V3(Math.cos(a) * r, y, Math.sin(a) * r); }); }
  const LINEV = "attribute vec4 aA, aB; varying vec3 vP, vN; varying float vT;";
  const green = still(new THREE.Mesh(threads(herb), mat(`${LINEV} varying float vS, vD; varying vec3 vW; ${JAR} void main() { float s; vec3 a = seem(aA.xyz, s, vD), b = seem(aB.xyz, vS, vD), t = normalize(b - a + 1e-5), v = normalize(uEye - a), l = normalize(cross(t, v)); vW = mix(aA.xyz, aB.xyz, position.x); vP = mix(a, b, position.x) + l * position.y * mix(aA.w, aB.w, position.x) * 1.15; vN = l; vT = position.y; vS = mix(s, vS, position.x); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vN, vW; varying float vT, vS, vD; ${SKY}${JAR}${BRINE}${INJAR} void main() { if (abs(vS) > 0.975) discard; vec3 v = normalize(uEye - vW), n = normalize(vN * vT + v * sqrt(max(0.0, 1.0 - vT * vT))); vec3 a = mix(vec3(0.13, 0.26, 0.035), vec3(0.23, 0.22, 0.045), uDone); gl_FragColor = show(brine(lit(a, n, 0.85, vW), vD, -v, vW.y)); }`, wide, { side: THREE.DoubleSide }))); green.renderOrder = 3;
  /* Bubbles: gas from the fermentation climbs up the glass. */
  const fizz = new THREE.InstancedBufferGeometry(), seeds = new Float32Array(260 * 4); for (let i = 0; i < 260; i++) { const a = rnd(i, 1) * 6.283, r = 0.80 * Math.sqrt(0.25 + 0.75 * rnd(i, 2)); seeds.set([Math.cos(a) * r, rnd(i, 3), Math.sin(a) * r, rnd(i, 4)], i * 4); }
  fizz.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); fizz.setIndex([0, 1, 2, 0, 2, 3]); fizz.setAttribute("aAt", new THREE.InstancedBufferAttribute(seeds, 4)); fizz.instanceCount = 260;
  const fizzU = { ...wide, uFizz: val(0) }, bubbles = still(new THREE.Mesh(fizz, mat(`attribute vec4 aAt; uniform float uFizz, uTime; varying vec2 vQ; varying float vS, vD; ${JAR} void main() { float y = 0.08 + 2.2 * fract(aAt.y + uTime * (0.05 + 0.09 * aAt.w)), r = 0.006 + 0.011 * aAt.w * aAt.w; float k = min(1.0, (inner(y) - 0.02) / 0.80); vec3 p = vec3(aAt.x * k + 0.012 * sin(uTime * 3.0 + aAt.w * 40.0), y, aAt.z * k), q = seem(p, vS, vD); vQ = position.xy; vec4 m = viewMatrix * vec4(q, 1.0); m.xy += position.xy * r * step(aAt.w * 0.999, uFizz); gl_Position = projectionMatrix * m; }`,
    `varying vec2 vQ; varying float vS, vD; ${SKY} void main() { float d = length(vQ); if (d > 1.0 || abs(vS) > 0.96) discard; vec3 n = vec3(vQ, sqrt(1.0 - d * d)); float rim = smoothstep(0.55, 0.95, d); vec3 c = dome(vec3(n.x, 0.3 + n.y, -0.8)) * (0.35 + 1.2 * smoothstep(0.2, -0.9, vQ.y) * d) + uSunC * 0.8 * smoothstep(0.35, 0.05, length(vQ - vec2(-0.35, 0.45))); float a = (0.18 + 0.6 * rim) * exp(-vD * 0.9); gl_FragColor = vec4(show(c).rgb * a, a) * (1.0 - uFade); }`, fizzU, glow))); bubbles.renderOrder = 4;
  const top = still(new THREE.Mesh(new THREE.CircleGeometry(0.735, 72).rotateX(-Math.PI / 2).translate(0, 2.30, 0), mat(PLAIN, `varying vec3 vP, vN; ${SKY}${JAR} void main() { vec3 d = normalize(vP - uEye); float up = step(0.0, d.y), r = length(vP.xz); vec3 n = vec3(0.0, 1.0 - 2.0 * up, 0.0), m = reflect(d, n); float f = mix(fresnel(abs(d.y), 0.03), 0.75, up); vec3 c = mix(sky(m, 2.0), mix(vec3(0.75, 0.80, 0.36), vec3(0.85, 0.72, 0.26), uDone) * dome(vec3(0, 0.6, -0.8)) * 0.8, up * 0.75); float ring = smoothstep(0.70, 0.735, r); float a = min(1.0, f + ring * 0.4); gl_FragColor = vec4(show(c * (1.0 + ring)).rgb * a, a) * (1.0 - uFade); }`, wide, { ...glow, side: THREE.DoubleSide }))); top.renderOrder = 4;
  const glass = still(new THREE.Mesh(body, mat(PLAIN, `varying vec3 vP, vN; ${SKY}${JAR}
    float pane(vec2 q, vec2 lo, vec2 hi) { vec2 a = smoothstep(lo - 0.05, lo + 0.05, q) * smoothstep(hi + 0.05, hi - 0.05, q); return a.x * a.y; }
    void main() { vec3 v = normalize(uEye - vP), n = normalize(vN), r = reflect(-v, n); float c0 = max(0.0, dot(n, v)), f = min(1.0, fresnel(c0, 0.045) * 1.35);
      vec3 room = sky(r, 1.5) * mix(1.0, 0.30, smoothstep(-0.1, 0.5, r.z)); if (r.z > 0.02) { vec2 q = r.xy / r.z + vec2(1.25, 0.0); room += (dome(vec3(0, 0.5, 1)) * 2.4 + 0.5 * uGain) * (pane(q, vec2(-0.62, -0.35), vec2(-0.05, 0.55)) + pane(q, vec2(0.05, -0.35), vec2(0.62, 0.55)) + pane(q, vec2(-0.62, 0.65), vec2(-0.05, 1.5)) + pane(q, vec2(0.05, 0.65), vec2(0.62, 1.5))) * 1.6; }
      float edge = pow(1.0 - c0, 3.5), a = clamp(edge * 0.62, 0.0, 0.85) + (vP.y > 2.58 ? 0.12 : 0.0); vec3 bent = sky(normalize(-v + n * 1.1 * sign(0.5 - fract(vP.y * 0.0 + c0 * 3.0))), 2.0); vec3 c = room * f + bent * vec3(0.80, 0.95, 0.82) * a * 0.85 + uSunC * shine(n, v, uSun, 0.09) * 0.8;
      gl_FragColor = vec4(show(c).rgb - show(vec3(0.0)).rgb, a) * (1.0 - uFade); }`, wide, glow))); glass.renderOrder = 6;
  /* An enamel plate lies on top, the way it is done at home. */
  const plate = still(new THREE.Mesh(new THREE.LatheGeometry([[0.001, 2.735], [0.60, 2.735], [0.72, 2.765], [0.95, 2.845], [0.985, 2.862], [0.992, 2.876], [0.98, 2.882], [0.94, 2.872], [0.72, 2.792], [0.60, 2.762], [0.001, 2.762]].map(([a, b]) => new V2(a, b)), 128), mat(PLAIN, `varying vec3 vP, vN; ${SKY}${JAR}
    void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n); float d = length(vP.xz), rim = smoothstep(0.945, 0.952, d); vec3 a = mix(vec3(0.80, 0.79, 0.74), vec3(0.018, 0.045, 0.19), rim); float low = n.y < 0.0 ? 0.45 + 0.55 * smoothstep(0.68, 0.98, d) : 1.0; vec3 bounce = vec3(0.22, 0.16, 0.10) * dome(vec3(0, 1, 0)) * max(0.0, -n.y);
      vec3 c = a * ((dome(n) + bounce) * low + uSunC * max(0.0, dot(n, uSun))) + sky(r, 1.0) * fresnel(dot(n, v), 0.045) * low + uSunC * shine(n, v, uSun, 0.12) * 0.9; gl_FragColor = show(c); }`, wide, { side: THREE.DoubleSide }))); plate.renderOrder = 5;
  table.add(board, back, things, through, cukes, green, bubbles, top, plate, glass);

  /* ---------- 2. inside the brine ---------- */
  const sea = new THREE.Scene(), TOP = 6, wet = { ...jarU, tNet: val(T.net) };
  const HAZE = `uniform sampler2D tNet; const vec3 LAMP = vec3(0.24, 0.86, -0.45); uniform float uDone;
    vec3 haze(vec3 d) { float u = d.y * 0.5 + 0.5, s = max(0.0, dot(d, normalize(LAMP))); return mix(vec3(0.014, 0.026, 0.004), vec3(0.50, 0.52, 0.10), pow(smoothstep(0.10, 1.0, u), 1.5)) + vec3(1.9, 1.50, 0.46) * (pow(s, 4.0) * 0.55 + pow(s, 30.0) * 1.3); }
    float ripple(vec2 q, float k) { float a = textureLod(tNet, q * 0.21 + uTime * vec2(0.012, 0.008), k).r, b = textureLod(tNet, q.yx * 0.17 - uTime * vec2(0.009, 0.013) + 0.37, k).r, c = min(a, b); return c * c * 5.0; }
    vec3 into(vec3 c, float far, vec3 d) { return mix(haze(d), c, exp(-max(0.0, far - 0.6) * vec3(0.125, 0.115, 0.25))); }`;
  const gherkin = open(kit.bin.gherkin, 1 / 30000), garlic = open(kit.bin.garlic, 1 / 30000), chili = open(kit.bin.chili, 1 / 30000);
  const flock = (g: THREE.BufferGeometry, at: number[][]) => { const m = new THREE.InstancedBufferGeometry(); m.index = g.index; for (const k of ["position", "normal", "aK", "uv"]) m.setAttribute(k, g.attributes[k]); const a = new Float32Array(at.length * 4), q = new Float32Array(at.length * 4), e = new THREE.Euler(), o = new THREE.Quaternion(); at.forEach((v, i) => { a.set([v[0], v[1], v[2], v[3]], i * 4); o.setFromEuler(e.set(v[4], v[5], v[6])); q.set([o.x, o.y, o.z, o.w], i * 4); }); m.setAttribute("aAt", new THREE.InstancedBufferAttribute(a, 4)); m.setAttribute("aQ", new THREE.InstancedBufferAttribute(q, 4)); m.instanceCount = at.length; return m; };
  const GIANTV = `${VEGV} attribute vec4 aAt, aQ; varying vec3 vL; uniform float uTime; vec3 spin(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); } void main() { vL = position; float s = sin(uTime * 0.35 + aAt.x * 3.0) * 0.045; vec3 at = aAt.xyz + vec3(0.0, s, 0.0); vP = at + spin(position, aQ) * aAt.w; vN = spin(normal, aQ); vK = vec3(aK.x, fract(aAt.x * 7.3 + aAt.z), aK.z); vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
  const giantM = mat(GIANTV, `varying vec3 vP, vN, vK, vL; varying vec2 vU; ${SKIN}${HAZE}
    float cells(vec2 p) { vec2 i = floor(p), f = fract(p); float d = 1.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 g = vec2(float(x), float(y)); d = min(d, length(g + vec2(hash(i + g), hash(i + g + 9.1)) - f)); } return d; }
    void main() { vec3 n = normalize(vN), v = uEye - vP; float far = length(v); v /= far; vec3 L = normalize(LAMP); vec3 a = skin(vU, vK, 0.50) * 1.25;
      // close to: fine pores and streaks on the skin, sharper than the photo
      float near = smoothstep(4.5, 1.2, far); vec2 q = vec2(atan(vL.y, vL.x) * 9.0, vL.z * 60.0); if (near > 0.0 && vK.x < 1.5) { float p = cells(q * vec2(2.2, 1.0)), s = noise(vec2(q.x * 3.0, q.y * 0.22)); a *= mix(1.0, 0.72 + 0.42 * smoothstep(0.05, 0.45, p) + 0.22 * (s - 0.5), near); n = normalize(n + (vec3(noise(q * 1.7), noise(q * 1.7 + 5.0), noise(q * 1.7 + 9.0)) - 0.5) * 0.22 * near); }
      float s = dot(n, L), net = ripple(vP.xz + L.xz / L.y * (6.0 - vP.y), max(0.0, log2(far * 0.8))); vec3 c = a * (mix(vec3(0.05, 0.06, 0.012), vec3(0.85, 0.80, 0.36), n.y * 0.5 + 0.5) + vec3(4.6, 4.1, 2.5) * max(0.0, s) * (0.30 + net) + vec3(0.75, 0.78, 0.18) * max(0.0, -s) * 0.55) * (0.5 + 0.5 * vK.z);
      c += haze(reflect(-v, n)) * fresnel(dot(n, v), 0.03) * 0.8 + vec3(1.0, 0.92, 0.6) * shine(n, v, L, 0.30) * (0.3 + net) * 1.1; c += vec3(0.60, 0.62, 0.12) * pow(1.0 - max(0.0, dot(n, v)), 3.0) * smoothstep(-0.4, 0.8, dot(-v, L)) * 0.8; gl_FragColor = show(into(c, far, -v)); }`, wet);
  const giants = still(new THREE.Mesh(flock(gherkin, [
    [-1.55, -0.1, 3.6, 3.4, 1.45, 0.2, 0.25], [1.75, 0.35, 2.7, 3.5, 1.75, 1.1, -0.2], [-1.8, 1.0, 0.2, 3.7, 1.25, 2.0, 0.5], [1.35, -0.9, -0.3, 3.3, 1.0, 2.6, -0.7], [2.5, 1.5, -2.2, 3.9, 1.6, 0.6, 0.3], [-1.7, -0.4, -3.2, 3.6, 1.7, 3.0, -0.3], [1.5, 0.6, -5.4, 3.4, 1.35, 4.0, 0.1], [-2.6, 2.4, -5.8, 3.8, 1.5, 5.0, 0.5], [0.4, -2.0, -6.6, 3.5, 0.3, 1.0, 1.2], [-3.4, 0.4, 1.7, 3.6, 1.65, 1.4, 0.1], [3.5, -0.4, 0.8, 3.6, 1.5, 3.4, 0.35], [3.2, 3.0, -6.4, 3.8, 1.4, 2.2, -0.4], [-0.2, 0.9, -9.6, 4.0, 1.6, 0.8, 0.2],
  ]), giantM)), hot = still(new THREE.Mesh(flock(chili, [[0.62, 0.95, 1.7, 1.15, 1.3, 0.7, 0.9], [-0.95, 1.75, -2.9, 1.3, 1.9, 2.2, -0.6], [1.9, 3.6, -7.4, 1.4, 0.9, 4.1, 0.5], [1.15, -0.5, -4.4, 1.3, 0.6, 1.2, -0.9]]), giantM)), bulbs = still(new THREE.Mesh(flock(garlic, [[0.95, 1.55, -3.1, 1.25, 0.5, 0.4, 0.7], [-0.75, -1.05, 1.4, 1.15, 0.2, 2.4, -0.5], [-1.2, 3.4, -7.6, 1.2, 2.2, 1.0, 0.3]]), giantM));
  const weed: number[] = []; for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, z = 4.2 - i * 0.92; dill(weed, new V3(s * (0.75 + 0.9 * rnd(i, 2)), -2.9 + 2.2 * rnd(i, 7), z), new V3(-s * 0.18 * rnd(i, 4), 1, 0.25 * (rnd(i, 6) - 0.5)).normalize(), 2.8 + 1.6 * rnd(i, 9), i + 20); }
  const forest = still(new THREE.Mesh(threads(weed), mat(`${LINEV} uniform float uTime; vec3 sway(vec3 p) { float h = max(0.0, p.y + 3.0); return p + vec3(sin(uTime * 0.7 + p.z * 1.3 + h * 0.5), 0.0, cos(uTime * 0.55 + p.x * 2.0 + h * 0.4)) * 0.02 * h; } void main() { vec3 a = sway(aA.xyz), b = sway(aB.xyz), m = mix(a, b, position.x), t = normalize(b - a + 1e-5), v = normalize(uEye - m), l = normalize(cross(t, v)); vP = m + l * position.y * mix(aA.w, aB.w, position.x) * 0.72; vN = l; vT = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vN; varying float vT; ${HAZE} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 L = normalize(LAMP), n = normalize(vN * vT + v * sqrt(max(0.0, 1.0 - vT * vT))); float s = dot(n, L), net = ripple(vP.xz + L.xz / L.y * (6.0 - vP.y), 1.0); vec3 a = mix(vec3(0.10, 0.20, 0.02), vec3(0.24, 0.27, 0.035), noise(vP.xy * 3.0)); vec3 c = a * (mix(vec3(0.15, 0.16, 0.03), vec3(1.0, 0.95, 0.35), n.y * 0.5 + 0.5) + vec3(3.4, 3.1, 1.4) * (max(0.0, s) + 0.45 * max(0.0, -s)) * (0.35 + net)); c += vec3(1.0, 0.95, 0.6) * shine(n, v, L, 0.35) * 0.6; gl_FragColor = show(into(c, far, -v)); }`, wet, { side: THREE.DoubleSide })));
  const pepper = new THREE.InstancedBufferGeometry(), ball = new THREE.IcosahedronGeometry(1, 3), corns = new Float32Array(46 * 4); pepper.setAttribute("position", ball.attributes.position); for (let i = 0; i < 46; i++) corns.set([(rnd(i, 11) - 0.5) * 6.4, -1.8 + 6 * rnd(i, 12), 4.5 - 13 * rnd(i, 13), 0.07 + 0.045 * rnd(i, 14)], i * 4); pepper.setAttribute("aAt", new THREE.InstancedBufferAttribute(corns, 4)); pepper.instanceCount = 46;
  const corn = still(new THREE.Mesh(pepper, mat(`attribute vec4 aAt; varying vec3 vP, vN, vL; uniform float uTime; void main() { vL = position; vec3 at = aAt.xyz + vec3(0.0, 0.12 * sin(uTime * 0.4 + aAt.x * 9.0), 0.0); vP = at + position * aAt.w; vN = position; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vN, vL; ${HAZE} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 L = normalize(LAMP); vec2 q = vL.xy * 4.0 + vL.z * 2.3; float w = noise(q) + 0.5 * noise(q * 2.3 + 4.0); vec3 n = normalize(vN + (vec3(noise(q + 1.7), noise(q + 5.3), noise(q + 8.8)) - 0.5) * 1.3), a = mix(vec3(0.010, 0.006, 0.004), vec3(0.075, 0.045, 0.022), smoothstep(0.5, 1.1, w)); vec3 c = a * (vec3(0.5, 0.45, 0.15) + vec3(3.4, 3.0, 1.6) * max(0.0, dot(n, L))) + vec3(1.0, 0.9, 0.6) * shine(n, v, L, 0.4) * 0.5 + haze(reflect(-v, n)) * fresnel(dot(n, v), 0.03) * 0.5; gl_FragColor = show(into(c, far, -v)); }`, wet)));
  const pearls = new THREE.InstancedBufferGeometry(), drops = new Float32Array(240 * 4); pearls.setAttribute("position", fizz.attributes.position); pearls.index = fizz.index; for (let i = 0; i < 240; i++) { const s = i % 9, x = i < 170 ? [-1.1, 1.25, -1.3, 0.9, 1.9, -1.2, 1.1, -0.6, 0.5][s] + (rnd(i, 1) - 0.5) * 0.12 : (rnd(i, 1) - 0.5) * 6, z = i < 170 ? [3.2, 2.5, 0.4, -0.2, -1.8, -3, -5, -2.4, -4.4][s] + (rnd(i, 2) - 0.5) * 0.12 : 5 - 13 * rnd(i, 2); drops.set([x, rnd(i, 3), z, rnd(i, 4)], i * 4); } pearls.setAttribute("aAt", new THREE.InstancedBufferAttribute(drops, 4)); pearls.instanceCount = 240;
  const pearl = still(new THREE.Mesh(pearls, mat(`attribute vec4 aAt; varying vec2 vQ; varying vec3 vP; uniform float uTime; void main() { float y = -2.5 + 8.4 * fract(aAt.y + uTime * (0.035 + 0.05 * aAt.w)), r = 0.018 + 0.055 * aAt.w * aAt.w; vP = vec3(aAt.x + 0.05 * sin(uTime * 2.0 + aAt.w * 40.0 + y * 2.0), y, aAt.z); vQ = position.xy; vec4 m = viewMatrix * vec4(vP, 1.0); m.xy += position.xy * r; gl_Position = projectionMatrix * m; }`,
    `varying vec2 vQ; varying vec3 vP; ${HAZE} void main() { float d = length(vQ); if (d > 1.0) discard; vec3 v = uEye - vP; float far = length(v); v /= far; float rim = pow(d, 5.0); vec3 c = haze(normalize(vec3(vQ.x, 0.9, vQ.y - 0.4))) * (0.25 + 1.5 * rim) + vec3(1.6, 1.5, 1.0) * (smoothstep(0.26, 0.06, length(vQ - vec2(0.22, 0.52))) + 0.5 * smoothstep(0.75, 0.95, d) * smoothstep(0.1, -0.9, vQ.y)); float a = (0.10 + 0.75 * rim) * smoothstep(0.15, 0.7, far); vec3 s = show(into(c, far, -v)).rgb; gl_FragColor = vec4(s * a, a) * (1.0 - uFade); }`, wet, glow))); pearl.renderOrder = 5;
  const lid = still(new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(Math.PI / 2).translate(0, TOP, 0), mat(PLAIN, `varying vec3 vP, vN; ${SKY}${HAZE} void main() { vec3 d = vP - uEye; float far = length(d); d /= far; vec2 q = vP.xz; vec2 g = vec2(0.0); float t = uTime * 0.35; for (int i = 0; i < 4; i++) { float k = i == 0 ? 0.55 : i == 1 ? 1.4 : i == 2 ? 3.7 : 9.0, e = 0.04 / k; vec2 p = q * k + vec2(t, -t * 0.7) * sqrt(k) + float(i) * 7.0; float o = noise(p); g += vec2(noise(p + vec2(0.04 * 2.5, 0.0)) - o, noise(p + vec2(0.0, 0.04 * 2.5)) - o) * (i < 2 ? 0.8 : 0.75); }
      vec3 n = normalize(vec3(g.x, -1.0, g.y)), l = normalize(LAMP); float c0 = max(0.0, -dot(d, n)), k2 = 1.0 - 1.34 * 1.34 * (1.0 - c0 * c0), c1 = sqrt(max(k2, 0.0)), f = k2 <= 0.0 ? 1.0 : 0.02 + 0.98 * pow(1.0 - c1, 4.0); vec3 r = refract(d, n, 1.34), sky_ = sky(normalize(r + vec3(0.0, 0.02, 0.0)), 1.0) * 1.5 * vec3(1.0, 0.97, 0.86) + vec3(5.0, 4.2, 2.6) * pow(max(0.0, dot(r, l)), 60.0); vec3 c = mix(sky_, haze(reflect(d, n)) * 1.15, f); gl_FragColor = show(into(c, far * 0.75, d)); }`, { ...day, ...wet }, { side: THREE.DoubleSide })));
  const hazy = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; ${HAZE} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); gl_FragColor = show(haze(normalize(a.xyz / a.w - uEye))); }`, { ...wet, uRay: (back.material as THREE.ShaderMaterial).uniforms.uRay }, { depthWrite: false }))); hazy.renderOrder = 9;
  const beams = new THREE.BufferGeometry(); { const p: number[] = [], n: number[] = []; for (let i = 0; i < 10; i++) { const x = -3.5 + 7 * rnd(i, 31), z = 3.4 - i * 1.15, w = 0.5 + 0.7 * rnd(i, 32), dx = -0.28 * 9, dz = 0.52 * 9; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { p.push(x + a * w + b * dx, TOP - b * 9, z + b * dz); n.push(i, a, b); } } beams.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); beams.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); }
  const shafts = still(new THREE.Mesh(beams, mat("varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", `varying vec3 vP, vN; ${HAZE} void main() { float s = texture2D(tNet, vec2(vN.x * 0.17 + vN.y * 0.12, uTime * 0.012)).r, a = sin(PI * vN.y) * s * s * (1.0 - vN.z) * smoothstep(0.4, 2.2, distance(uEye, vP)) * 0.55; gl_FragColor = vec4(vec3(1.0, 0.90, 0.38) * a * (1.0 - uFade), 0.0); }`, wet, { ...glow, side: THREE.DoubleSide }))); shafts.renderOrder = 6;
  sea.add(hazy, giants, bulbs, hot, forest, corn, pearl, lid, shafts);

  /* ---------- 3. the window of 27 jars ---------- */
  const room = new THREE.Scene(), view = new THREE.Scene(), pane = new THREE.WebGLRenderTarget(1024, 768, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), sunR = new V3(0.30, 0.42, -0.86).normalize();
  const winU = { ...day, tJars: val(T.jars), tWin: val(pane.texture), tWall: val(T.wall), tStone: val(T.stone), tStoneN: val(T.stoneN), tWood: val(T.wood), uFlat: val(0), uGlow: val(1) };
  const HOLE = `const float AW = ${ARCH.w}, FOOT = ${ARCH.foot}, SPRING = ${ARCH.spring}; float hole(vec2 p) { float up = max(0.0, p.y - SPRING); vec2 q = vec2(p.x, up * 1.95); return max(length(q) - AW, FOOT - p.y); }
    vec3 outside(vec2 p, vec3 d) { vec3 s = sky(normalize(vec3(d.x * 0.6 + p.x * 0.02, 0.06 + d.y * 0.8 + p.y * 0.020, -1.0)), 1.5); return s * 0.95 + vec3(1.0, 0.70, 0.34) * (0.16 + 1.5 * exp(-dot(p - vec2(1.2, 1.3), p - vec2(1.2, 1.3)) * 0.05)); }`;
  const placeJ: number[] = []; SHELF.forEach((row, r) => row.forEach((k, i) => placeJ.push((i - (row.length - 1) / 2) * PITCH + (rnd(i, r) - 0.5) * 0.05, ROWS[r], k, rnd(r, i))));
  const rack = new THREE.InstancedBufferGeometry(); rack.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)); rack.setIndex([0, 1, 2, 0, 2, 3]); rack.setAttribute("aJ", new THREE.InstancedBufferAttribute(new Float32Array(placeJ), 4)); rack.instanceCount = placeJ.length / 4;
  const jarsM = mat(`attribute vec4 aJ; varying vec2 vU; varying vec3 vP; varying float vR; void main() { vU = vec2((mod(aJ.z, 6.0) + mix(0.5 + position.x, 0.5 - position.x, step(0.5, aJ.w))) / 6.0, (floor(aJ.z / 6.0) + 1.0 - position.y) / 2.0); vR = aJ.w; vP = vec3(aJ.x + position.x * ${(1.9 * 560 / 880).toFixed(4)}, aJ.y - 0.075 + position.y * 1.9, 0.02 + aJ.w * 0.05); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec2 vU; varying vec3 vP; varying float vR; uniform sampler2D tJars; uniform float uFlat, uGlow; ${SKY}${HOLE} void main() { vec4 t = texture2D(tJars, vU); if (t.a < 0.5) discard; float a = smoothstep(0.5, 0.85, t.a), lidd = smoothstep(0.835, 0.845, 1.0 - fract(vU.y * 2.0)); vec3 c = pow(t.rgb, vec3(2.2)); vec3 d = normalize(vP - uEye); if (uFlat > 0.5) { float g = dot(c, vec3(0.3, 0.6, 0.1)); gl_FragColor = vec4(max(mix(vec3(g), c, 1.7), 0.0) * (1.0 - lidd), 1.0); return; }
      float g = dot(c, vec3(0.3, 0.6, 0.1)); c = max(mix(vec3(g), c, 1.35), 0.0); c = pow(c, vec3(1.25)); vec3 lit = outside(vP.xy, d) * 1.15 * uGlow; c = mix(c * lit * (0.9 + 0.2 * vR), c * vec3(0.10, 0.085, 0.07) * 1.6 + c * c * 0.35, lidd); gl_FragColor = vec4(show(c).rgb, 1.0); }`, winU);
  const jars = still(new THREE.Mesh(rack, jarsM)); jars.renderOrder = 2;
  const planks = new THREE.BufferGeometry(); { const p: number[] = [], n: number[] = []; ROWS.forEach((y) => { const b = new THREE.BoxGeometry(12.4, 0.13, 1.1).translate(0, y - 0.065, 0.05).toNonIndexed(); p.push(...(b.attributes.position.array as Float32Array)); n.push(...(b.attributes.normal.array as Float32Array)); }); planks.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); planks.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); }
  const shelves = still(new THREE.Mesh(planks, mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWood, tWin; uniform float uFlat; ${SKY}${HOLE} void main() { if (hole(vP.xy) > 0.0) discard; if (uFlat > 0.5) { gl_FragColor = vec4(vec3(0.0), 1.0); return; } vec2 q = abs(vN.y) > 0.5 ? vP.zx : vP.yx; vec3 a = texture2D(tWood, q * vec2(0.5, 0.17)).rgb; a *= a; float up = max(0.0, vN.y), front = max(0.0, vN.z); vec3 l = vec3(0.10, 0.075, 0.055) * (0.5 + front) + outside(vP.xy, vec3(0, 0, -1)) * (up * 0.55 * smoothstep(0.5, -0.5, vP.z) + max(0.0, -vN.y) * 0.05 + front * 0.03); gl_FragColor = show(a * l * vec3(1.2, 0.95, 0.7)); }`, winU))); shelves.renderOrder = 1;
  const field = still(new THREE.Mesh(new THREE.PlaneGeometry(13, 9).translate(0, 0.6, -0.9), mat(PLAIN, `varying vec3 vP, vN; uniform float uFlat, uGlow; ${SKY}${HOLE} void main() { if (uFlat > 0.5) { gl_FragColor = vec4(vec3(step(hole(vP.xy), 0.0)), 1.0); return; } gl_FragColor = show(outside(vP.xy, normalize(vP - uEye)) * uGlow); }`, winU)));
  /* the stone wall round the window and the splay of the arch, then the floor and the side walls */
  const LIGHTIN = `uniform sampler2D tWin; const vec3 SUNR = vec3(${sunR.x.toFixed(4)}, ${sunR.y.toFixed(4)}, ${sunR.z.toFixed(4)}); /* colour of the sun that comes through the jars and lands on p */
    vec3 patch_(vec3 p, float lod) { vec2 q = p.xy - SUNR.xy / SUNR.z * p.z; vec2 u = vec2(q.x / 13.0 + 0.5, (q.y - 0.6) / 9.0 + 0.5); if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) return vec3(0.0); return textureLod(tWin, u, lod).rgb; }
    vec3 bounce(vec3 p, vec3 n) { vec3 k = vec3(0.0, 0.3, 0.0) - p; float r = dot(k, k); k /= sqrt(r); return textureLod(tWin, vec2(0.5 + clamp(p.x, -4.0, 4.0) * 0.03, 0.5), 7.0).rgb * max(0.0, dot(n, k) * 0.5 + 0.35) * max(0.12, k.z < 0.0 ? -k.z : 0.12) * 26.0 / (r + 16.0); }`;
  const front = still(new THREE.Mesh(new THREE.PlaneGeometry(2 * WALLX, 26).translate(0, 7, 0.75), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWall; ${SKY}${HOLE}${LIGHTIN} void main() { float h = hole(vP.xy); if (h < 0.45) discard; vec3 a = texture2D(tWall, vP.xy * 0.085 + 0.21).rgb; a *= a; float rim = smoothstep(0.95, 0.45, h); vec3 l = vec3(0.045, 0.038, 0.032) + vec3(0.9, 0.62, 0.36) * exp(-(h - 0.45) * 0.55) * 0.14 + rim * vec3(0.12, 0.09, 0.06); gl_FragColor = show(a * l * 4.2); }`, winU)));
  const arch: number[] = [], archN: number[] = []; { const pts: number[][] = [[-ARCH.w, ARCH.foot]]; for (let i = 0; i <= 40; i++) { const a = Math.PI - (i / 40) * Math.PI; pts.push([Math.cos(a) * ARCH.w, ARCH.spring + (Math.sin(a) * ARCH.w) / 1.95]); } pts.push([ARCH.w, ARCH.foot], [-ARCH.w, ARCH.foot]); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], g = (p: number[]) => { const l = Math.hypot(p[0], p[1] - 0.2); return [p[0] + (p[0] / l) * 0.75, p[1] + (p[1] <= ARCH.foot ? -0.55 : ((p[1] - 0.2) / l) * 0.7)]; }, A = g(a), B = g(b), nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny); for (const v of [[...a, -0.9], [...b, -0.9], [...B, 0.76], [...a, -0.9], [...B, 0.76], [...A, 0.76]]) { arch.push(...v); archN.push(nx / l * -1 * -1, ny / l, 0.3); } } }
  const splay = new THREE.BufferGeometry(); splay.setAttribute("position", new THREE.Float32BufferAttribute(arch, 3)); splay.setAttribute("normal", new THREE.Float32BufferAttribute(archN, 3));
  const reveal = still(new THREE.Mesh(splay, mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWall; ${SKY}${HOLE} void main() { vec3 a = texture2D(tWall, vec2(atan(vP.x, vP.y + 2.0) * 0.6, vP.z * 0.12 + 0.3)).rgb; a *= a; float k = smoothstep(0.8, -0.9, vP.z); vec3 l = outside(vP.xy, vec3(0, 0, -1)) * (0.02 + 0.30 * k * k) + 0.06; gl_FragColor = show(a * l * 3.2); }`, winU, { side: THREE.DoubleSide })));
  const ground = still(new THREE.Mesh(new THREE.PlaneGeometry(2 * WALLX, 40).rotateX(-Math.PI / 2).translate(0, FLOOR, 20.7), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tStone, tStoneN; ${SKY}${HOLE}${LIGHTIN}
    void main() { vec2 q = vP.xz * 0.092 + 0.13; vec3 a = texture2D(tStone, q).rgb, m = texture2D(tStoneN, q).rgb; a *= a; vec2 s = (m.xy * 2.0 - 1.0) * 0.8; vec3 n = normalize(vec3(s.x, 1.0, -s.y)), v = normalize(uEye - vP); float far = vP.z * 0.30;
      vec3 sunny = patch_(vP + vec3(s.x, 0.0, s.y) * 0.05, 2.2 + far * 0.35); vec3 c = a * (sunny * vec3(1.0, 0.88, 0.70) * 4.6 * max(0.0, dot(n, SUNR)) * 1.9 + bounce(vP, n) * 0.9 + vec3(0.012, 0.010, 0.010));
      vec3 r = reflect(-v, n); if (r.z < -0.01) { float t = -vP.z / r.z; vec3 h = vP + r * t; vec2 u = vec2(h.x / 13.0 + 0.5, (h.y - 0.6) / 9.0 + 0.5); vec2 in_ = smoothstep(vec2(0.0), vec2(0.03), u) * smoothstep(vec2(1.0), vec2(0.97), u); c += textureLod(tWin, u, 3.0 + 3.0 * m.z).rgb * in_.x * in_.y * vec3(1.0, 0.8, 0.55) * 3.0 * fresnel(dot(n, v), 0.03) * (1.25 - m.z); }
      gl_FragColor = show(c); }`, winU)));
  const flank = new THREE.BufferGeometry(); { const p: number[] = [], n: number[] = []; for (const s of [-1, 1]) for (const [y, z] of [[FLOOR, 0.7], [FLOOR, 41], [21, 41], [FLOOR, 0.7], [21, 41], [21, 0.7]]) { p.push(s * WALLX, y, z); n.push(-s, 0, 0); } flank.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); flank.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); }
  const sides = still(new THREE.Mesh(flank, mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tWall; ${SKY}${HOLE}${LIGHTIN} void main() { vec3 a = texture2D(tWall, vP.zy * 0.085 + 0.4).rgb; a *= a; vec3 c = a * (bounce(vP, normalize(vN)) * 3.4 + patch_(vP, 4.5) * vec3(1.0, 0.86, 0.66) * 3.0 + 0.012) * 1.6; gl_FragColor = show(c); }`, winU, { side: THREE.DoubleSide })));
  room.add(field, shelves, jars, reveal, front, ground, sides);
  /* Dust in the coloured sun, worked out small and laid over the room. */
  const dust = new THREE.WebGLRenderTarget(640, 320), rayU = (back.material as THREE.ShaderMaterial).uniforms.uRay, dustS = new THREE.Scene(), veilS = new THREE.Scene();
  dustS.add(still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; ${LIGHTIN} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c = vec3(0.0); float t1 = min(d.z < -0.001 ? (0.8 - uEye.z) / d.z : 40.0, d.y < -0.001 ? (${FLOOR.toFixed(1)} - uEye.y) / d.y : 40.0); t1 = min(t1, d.x > 0.001 ? (${WALLX.toFixed(1)} - uEye.x) / d.x : d.x < -0.001 ? (-${WALLX.toFixed(1)} - uEye.x) / d.x : 40.0); t1 = max(t1, 0.0);
      float j = hash(gl_FragCoord.xy); for (int i = 0; i < 14; i++) { vec3 p = uEye + d * t1 * (float(i) + j) / 14.0; float s = 0.65 + 0.7 * noise(p.xy * 0.7 + vec2(p.z * 0.5, uTime * 0.05)); c += patch_(p, 3.2 + p.z * 0.12) * s * smoothstep(22.0, 6.0, p.z); } gl_FragColor = vec4(sqrt(c / 14.0 * t1 * 0.016), 1.0); }`, { ...winU, uRay: rayU }, { depthTest: false }))));
  const lay = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform sampler2D tDust; void main() { vec2 e = vec2(1.0 / 640.0, 1.0 / 320.0), u = vQ * 0.5 + 0.5; vec3 c = (texture2D(tDust, u).rgb * 2.0 + texture2D(tDust, u + e * vec2(1.5, 0.6)).rgb + texture2D(tDust, u + e * vec2(-1.5, -0.6)).rgb + texture2D(tDust, u + e * vec2(-0.6, 1.5)).rgb + texture2D(tDust, u + e * vec2(0.6, -1.5)).rgb) / 6.0; gl_FragColor = vec4(c * vec3(1.0, 0.88, 0.70) * (1.0 - uFade), 0.0); }`, { tDust: val(dust.texture) }, { ...glow, depthTest: false }))); veilS.add(lay);
  view.add(field.clone(), shelves.clone(), jars.clone()); for (const m of view.children) { m.matrixAutoUpdate = false; m.frustumCulled = false; }
  /* the window seen straight on, once: every coloured patch in the room is looked up in it */
  const lens = new THREE.OrthographicCamera(-6.5, 6.5, 5.1, -3.9, 0.1, 30); lens.position.z = 10; lens.updateMatrixWorld(true); lens.updateProjectionMatrix();
  const stain = () => { const was = gl.getRenderTarget(); winU.uFlat.value = 1; one.uFade.value = 0; gl.setRenderTarget(pane); gl.clear(); gl.render(view, lens); gl.setRenderTarget(was); winU.uFlat.value = 0; };

  return { eye, one, table, sea, room, dustS, veilS, dust, back, day, jarU, fizzU, winU, hours, all, stain, stained: false, ray: rayU.value as THREE.Matrix4 };
}

const aim = new V3(), up = new V3(0, 1, 0), ex = new V3(), ey = new V3(), cA = new V3(), cB = new V3();
/** Which of the fourteen days it is, for the note on the page. */
export const dayOf = (p: number) => 1 + Math.round(13 * lin(p, AT.days[0], AT.days[1]));

/** Sets the time of day: h runs through the hours, every eleven are one day. */
function clock(F: Film, h: number, yaw: number) {
  const n = HOURS.length, i = Math.floor(h), t = h - i, a = ((i % n) + n) % n, b = (a + 1) % n, A = LAMPS[a], B = LAMPS[b], D = F.day, m = t * t * (3 - 2 * t);
  D.tSkyA.value = F.hours[a]; D.tSkyB.value = F.hours[b]; D.uMix.value = m; D.uGain.value = GAIN[a] + (GAIN[b] - GAIN[a]) * m; D.uYaw.value = yaw * RAD;
  const same = A[3] > 0 && B[3] > 0, az = (same ? A[0] + (B[0] - A[0]) * t : A[3] > 0 ? A[0] : B[0]) - yaw, el = Math.max(5, same ? A[1] + (B[1] - A[1]) * t : A[3] > 0 ? A[1] : B[1]);
  D.uSun.value.set(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD));
  cA.fromArray(A[2]).multiplyScalar(A[3] * 0.72); cB.fromArray(B[2]).multiplyScalar(B[3] * 0.72); D.uSunC.value.copy(cA.lerp(cB, m));
}

/** Sets everything for one place on the scroll and draws it. */
export function act(F: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, hgt: number, sx: number, sy: number) {
  const { eye, one } = F, K = p < AT.dive ? CAM : p < AT.rise ? DEEP : ROOM, v = (c: number) => along(K, p, c), tall = w / hgt < 1, sway = p < AT.dive ? 0.10 * (1 - part(p, 0.33, 0.4)) : p < AT.rise ? 0.10 : 0.25;
  eye.position.set(v(1), v(2), v(3)); aim.set(v(4), v(5), v(6)); eye.fov = v(7) * (tall ? (p > AT.rise ? 1.75 : p < AT.dive ? 1.35 + 0.3 * (1 - part(p, 0.02, 0.1)) : 1.35) : 1); eye.aspect = w / hgt; eye.near = p < AT.dive ? 0.03 : 0.05; eye.up.copy(up); eye.lookAt(aim); eye.updateMatrix();
  ex.setFromMatrixColumn(eye.matrix, 0); ey.setFromMatrixColumn(eye.matrix, 1); eye.position.addScaledVector(ex, sx * sway).addScaledVector(ey, -sy * sway * 0.6); eye.lookAt(aim); eye.updateMatrixWorld(true); eye.updateProjectionMatrix();
  // the jar stands beside the words on wide screens and under them on tall ones
  const aside = p < AT.dive ? 1 - part(p, 0.335, 0.385) : p > AT.rise ? part(p, 0.86, 0.95) * 0.62 : 0; if (!tall) eye.projectionMatrix.elements[8] -= 0.42 * aside; else if (p < AT.dive) eye.projectionMatrix.elements[9] += (0.30 + 0.16 * (1 - part(p, 0.02, 0.1))) * aside;
  one.uEye.value.copy(eye.position); one.uTime.value = time; F.ray.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert();
  const wet = Math.max(part(p, AT.dive - 0.022, AT.dive - 0.002) * (1 - part(p, AT.dive, AT.dive + 0.02)), 0), dry = part(p, AT.rise - 0.012, AT.rise - 0.001) * (1 - part(p, AT.rise, AT.rise + 0.022));
  one.uFade.value = Math.max(wet, dry); if (wet > 0) one.uVeil.value.set(0.80, 0.74, 0.36); else one.uVeil.value.set(1, 0.96, 0.82);
  gl.autoClear = false; gl.clear();
  if (p < AT.dive) {
    const d = lin(p, AT.days[0], AT.days[1]); clock(F, 5.3 + 22.15 * d + 0.12 * lin(p, 0, 0.035) * (1 - d), -40 + 42 * part(d, 0, 1)); F.jarU.uDone.value = part(d, 0.08, 0.95); F.fizzU.uFizz.value = 0.10 + 0.9 * part(d, 0.05, 0.4) * (1 - 0.5 * part(d, 0.7, 1)); F.jarU.uLens.value = 1; gl.render(F.table, eye);
  } else if (p < AT.rise) { clock(F, 5.45, 2); F.jarU.uDone.value = 1; gl.render(F.sea, eye); }
  else {
    clock(F, 5.35, -18); if (!F.stained) { const f = one.uFade.value; F.stain(); one.uFade.value = f; F.stained = true; }
    F.winU.uGlow.value = 0.30 + 0.45 * part(p, 0.72, 0.92); const was = gl.getRenderTarget(), fade = one.uFade.value; one.uFade.value = 0; gl.setRenderTarget(F.dust); gl.clear(); gl.render(F.dustS, eye); gl.setRenderTarget(was); one.uFade.value = fade; gl.render(F.room, eye); gl.render(F.veilS, eye);
  }
}
