import * as THREE from "three";
import { AIR, BASE, BLOCK, DEEP, mid, RIVER, wide } from "./glsl";

/* One film: blue resin is poured between two halves of a tree and the visitor flies down that river. Resin soaks a white glass
   cloth until it vanishes and a boat is left. The boat goes on a lake at sunrise. Then the lake stops, sets, and is a block on a bench. */
const PICS = ["shop", "soft", "lake", "lakeenv", "walnut", "bark", "bark_n", "bench", "bench_n", "bed", "bed_n", "floor", "lamp", "pearl", "weave", "wave", "caustic"] as const;
type Pic = (typeof PICS)[number];
export async function load() {
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const [lamp, p] = await Promise.all([fetch("/set/lamp.bin").then((r) => r.arrayBuffer()), Promise.all(PICS.map(picture))]);
  return { lamp, pic: Object.fromEntries(PICS.map((f, i) => [f, p[i]])) as Record<Pic, ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const V3 = THREE.Vector3, val = <V,>(value: V) => ({ value }), RAD = Math.PI / 180;
const lin = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const part = (x: number, a: number, b: number) => { const t = lin(x, a, b); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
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
export const AT = { cloth: 0.24, lake: 0.49, under: 0.635, stop: 0.73, night: 0.775 };
const POUR = [3.6, mid(3.6) + 0.1] as const, LOW = -0.43;

/* place on the scroll, camera x y z, looks at x y z, lens */
const CAM = [
  [0, -4.6, 4.5, 8.6, 0.9, 0.25, 0, 30],
  [0.03, -4.6, 4.5, 8.6, 0.9, 0.25, 0, 30],
  [0.085, -7.6, 1.5, mid(-7.6) + 1.6, -3.2, -0.1, mid(-3.2), 40],
  ...[0, 1, 2, 3, 4, 5].map((i) => { const x = -5.9 + i * 1.55; return [0.12 + i * 0.0165, x, -0.2, mid(x) + (i === 5 ? 0.35 : 0), x + 1.6, -0.24 + (i > 3 ? 0.12 * (i - 3) : 0), mid(x + 1.6), 52]; }),
  [0.225, 2.55, 0.35, mid(2.55) + 0.75, 3.7, 3.4, POUR[1] - 0.4, 54],
  [0.24, 2.7, 0.9, mid(2.6) + 0.9, 3.5, 7, POUR[1] - 1.4, 54],
];
const LAKE = [
  [0.49, -46, 9, 30, 14, 5, -9, 34],
  [0.545, -40, 6.5, 26, 8, 3.4, -5, 36],
  [0.6, -30, 3.6, 25, 1, 1.4, -2, 40],
  [0.635, -23, 0.2, 21, 2, -1.2, 0, 46],
];
const SEA = [
  [0.635, -23, -0.5, 21, 2, -1.4, 0, 50],
  [0.675, -16, -8.5, 19.5, 2, -1.5, 0, 56],
  [0.73, -3, -11.5, 18.2, 1, -2, 0, 58],
  [0.775, 0, -10.5, 18.6, 0, -4, 0, 56],
  [0.815, 1, -7, 34, 0, -8, 0, 48],
  [0.875, -20, 16, 88, 1, -5, 0, 42],
  [0.94, -40, 25, 99, 5, 8.5, 0, 40],
  [1, -41, 26, 101, 5, 8.5, 0, 40],
];

const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
const PLAIN = "varying vec3 vP, vN; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }";
const still = <M extends THREE.Mesh>(m: M) => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

/** A scan: place, two spare numbers, direction, shade and place in the picture, 16 bytes a corner. */
function open(b: ArrayBuffer, scale: number) {
  const d = new DataView(b), n = d.getUint32(0, true), m = d.getUint32(4, true) * 3, p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const o = 8 + i * 16, I = (j: number) => d.getInt16(o + j, true) * scale, N = (j: number) => d.getInt8(o + j) / 127; p.set([I(0), I(4), -I(2)], i * 3); q.set([N(8), N(10), -N(9)], i * 3); u.set([d.getUint16(o + 12, true) / 65535, d.getUint16(o + 14, true) / 65535], i * 2); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(q, 3)); g.setAttribute("uv", new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(8 + n * 16, 8 + n * 16 + m * 2)), 1)); return g;
}
/** A surface from rows of points; every point also carries three numbers for the shader. */
function skin(rows: number, cols: number, at: (r: number, c: number) => [number, number, number, number, number, number], flip = false) {
  const p = new Float32Array(rows * cols * 3), k = new Float32Array(rows * cols * 3), id: number[] = [], g = new THREE.BufferGeometry();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, v = at(r, c); p.set(v.slice(0, 3), i * 3); k.set(v.slice(3), i * 3); if (r && c) { const a = i - cols - 1, b = i - cols, d = i - 1; id.push(...(flip ? [a, d, b, b, d, i] : [a, b, d, b, i, d])); } }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aK", new THREE.BufferAttribute(k, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Several meshes in one. */
function join(list: THREE.BufferGeometry[]) {
  const g = new THREE.BufferGeometry(), id: number[] = [], keep: Record<string, number[]> = { position: [], normal: [], aK: [] }; let n = 0;
  for (const m of list) { for (const k in keep) { const a = m.attributes[k].array; for (let i = 0; i < a.length; i++) keep[k].push(a[i]); } const ix = m.index!.array; for (let i = 0; i < ix.length; i++) id.push(ix[i] + n); n += m.attributes.position.count; }
  for (const k in keep) g.setAttribute(k, new THREE.Float32BufferAttribute(keep[k], 3)); g.setIndex(id); return g;
}

/* ---------- the boat: a rowing boat of four metres, stern at -x ---------- */
const beam = (u: number) => 7.4 * Math.pow(Math.max(0, 1 - Math.pow(u, 3.1)), 0.74) * mix(0.70, 1, part(u, -0.12, 0.46)), sheer = (u: number) => 3.7 + 2.3 * u ** 3 + 0.5 * (1 - u) ** 3, keel = (u: number) => -2.0 + 1.5 * u ** 6 + 0.75 * (1 - u) ** 3;
/** A point of the hull: u from stern to bow, t from keel (0) to edge (1), s which side. */
function hull(u: number, t: number, s: number, in_ = 0): [number, number, number] {
  const full = mix(0.62, 1.2, u ** 1.6), a = (t * Math.PI) / 2, h = 1 - Math.pow(Math.cos(a), mix(1.5, 1.05, u)), b = Math.max(0, beam(u) - in_);
  return [-19 + 37.4 * u + 2.6 * u ** 5 * h - 0.9 * (1 - u) ** 4 * h, mix(keel(u) + in_, sheer(u), h), s * b * Math.pow(Math.sin(a), full)];
}
function boat() {
  const R = 90, C = 65, girth: number[][] = [];
  for (let r = 0; r < R; r++) { const row = [0]; for (let c = 1; c < C; c++) { const v = (c / (C - 1)) * 2 - 1, w = ((c - 1) / (C - 1)) * 2 - 1, a = hull(r / (R - 1), Math.abs(v), Math.sign(v) || 1), b = hull(r / (R - 1), Math.abs(w), Math.sign(w) || 1); row.push(row[c - 1] + Math.hypot(a[1] - b[1], a[2] - b[2])); } const m = row[(C - 1) / 2]; girth.push(row.map((x) => x - m)); }
  const side = (in_: number, kind: number, flip: boolean) => skin(R, C, (r, c) => { const v = (c / (C - 1)) * 2 - 1, u = r / (R - 1); return [...hull(kind ? 0.012 + 0.985 * u : Math.min(u, 0.9995), Math.abs(v), Math.sign(v) || 1, in_), kind, girth[r][c], Math.abs(v)] as [number, number, number, number, number, number]; }, flip);
  // the cloth hangs over the edge, in folds
  const S = 10, skirt = (s: number) => skin(R, S, (r, c) => { const u = Math.min(0.9995, r / (R - 1)), e = hull(u, 1, s), k = c / (S - 1), f = 0.25 + k, wave = Math.sin(e[0] * 1.15 + s) * 0.42 + Math.sin(e[0] * 2.7 + 2 * s) * 0.18; return [e[0] + 0.1 * wave * f, e[1] + k * (3.6 + 0.5 * Math.sin(e[0] * 0.7 + s * 2)), e[2] + s * (0.10 + 0.55 * f * k + wave * f * k * 1.3), 3, (girth[r][C - 1] + k * 4) * s, 1 + k]; }, s > 0);
  const stern = skin(2, C, (r, c) => { const v = (c / (C - 1)) * 2 - 1, a = hull(0, Math.abs(v), Math.sign(v) || 1); return [a[0] - 0.03, r ? sheer(0) : a[1], a[2] * 1.004, 0, a[2], 0.9]; }, false), sternIn = skin(2, C, (r, c) => { const v = (c / (C - 1)) * 2 - 1, a = hull(0, Math.abs(v), Math.sign(v) || 1, 0.3); return [a[0] + 0.45, r ? sheer(0) : a[1], a[2], 1, a[2], 0.6]; }, true);
  const bar = (n: number, at: (i: number) => { p: THREE.Vector3; o: THREE.Vector3; w: number; h: number }) => { const V: [number, number, number, number, number, number][][] = []; for (let i = 0; i < n; i++) { const q = at(i), row: [number, number, number, number, number, number][] = []; [[-1, -1], [1, -1], [1, -1], [1, 1], [1, 1], [-1, 1], [-1, 1], [-1, -1]].forEach(([a, b]) => row.push([q.p.x + (q.o.x * a * q.w) / 2, q.p.y + (b * q.h) / 2, q.p.z + (q.o.z * a * q.w) / 2, 2, i, 1])); V.push(row); } return skin(n, 8, (r, c) => V[r][c]); };
  const wood: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) wood.push(bar(80, (i) => { const u = Math.min(0.998, i / 79), a = hull(u, 1, s), b = hull(Math.min(1, u + 0.004), 1, s), d = new V3(b[0] - a[0], 0, b[2] - a[2]).normalize(); return { p: new V3(a[0], a[1] + 0.02, a[2]), o: new V3(-d.z, 0, d.x), w: 0.95, h: 0.55 }; }));
  const across = (x: number, y: number, w: number, h = 0.32) => { const u = (x + 19) / 37.4; let z = beam(u) - 0.5; for (let t = 1; t > 0; t -= 0.01) { const q = hull(u, t, 1, 0.3); if (q[1] < y) { z = q[2]; break; } } return bar(2, (i) => ({ p: new V3(x, y, i ? z : -z), o: new V3(1, 0, 0), w, h })); };
  wood.push(across(-13.5, 2.0, 4.6), across(-3.2, 2.0, 2.6), across(7, 2.4, 2.5), bar(2, (i) => ({ p: new V3(-18.75, sheer(0) + 0.05, i ? 5.3 : -5.3), o: new V3(1, 0, 0), w: 0.7, h: 0.6 })));
  for (let k = -2; k <= 2; k++) wood.push(bar(2, (i) => ({ p: new V3(i ? 9 - Math.abs(k) * 3 : -14.5 + Math.abs(k) * 1.2, -0.6, k * 1.3), o: new V3(0, 0, 1), w: 1.12, h: 0.2 })));
  // a pair of oars, laid along the seats
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r0: number, blade: boolean) => skin(24, 9, (r, c) => { const t = r / 23, k = blade ? part(t, 0.80, 0.88) : 0, g = (c / 8) * Math.PI * 2, q = a.clone().lerp(b, t); return [q.x, q.y + Math.sin(g) * mix(r0, 0.09, k), q.z + Math.cos(g) * mix(r0, 0.85 * (t > 0.985 ? 0.6 : 1), k), 4, t * 20, 1]; }, true);
  wood.push(rod(new V3(-14.5, 2.45, 2.3), new V3(10.5, 3.0, 2.9), 0.2, true), rod(new V3(-14.2, 2.45, -1.6), new V3(10.8, 3.0, -2.7), 0.2, true));
  return { shell: join([side(0, 0, true), stern]), cloth: join([skirt(-1), skirt(1)]), rest: join([side(0.3, 1, false), sternIn, ...wood]) };
}

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const sharp = gl.capabilities.getMaxAnisotropy(), all: THREE.Texture[] = [];
  const tex = (f: Pic, o: { wrap?: boolean; aniso?: boolean; pano?: boolean } = {}) => {
    const t = new THREE.Texture(kit.pic[f]); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.pano) t.wrapS = THREE.RepeatWrapping; if (o.aniso) t.anisotropy = Math.min(8, sharp); t.needsUpdate = true; all.push(t); return t;
  };
  const tile = { wrap: true, aniso: true }, T = { shop: tex("shop", { pano: true }), soft: tex("soft", { pano: true }), lake: tex("lake", { pano: true }), lakeenv: tex("lakeenv", { pano: true }), walnut: tex("walnut", tile), bark: tex("bark", tile), barkN: tex("bark_n", tile), bench: tex("bench", tile), benchN: tex("bench_n", tile), bed: tex("bed", tile), bedN: tex("bed_n", tile), floor: tex("floor", tile), lamp: tex("lamp", { aniso: true }), pearl: tex("pearl", tile), weave: tex("weave", tile), wave: tex("wave", { wrap: true }), net: tex("caustic", { wrap: true }) };
  const eye = new THREE.PerspectiveCamera(30, 1, 0.02, 400), one = { uEye: val(new V3()), uFade: val(0), uVeil: val(new V3(1, 1, 1)), uTime: val(0), uFlow: val(0) };
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ vertexShader: "uniform vec3 uEye;\n" + vertexShader, fragmentShader: BASE + fragmentShader, uniforms: { ...one, ...uniforms }, side: THREE.FrontSide, ...o });
  const quad = new THREE.PlaneGeometry(2, 2), glow: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const air = () => ({ tAir: val(T.shop as THREE.Texture), uYaw: val(0), uAir: val(new V3(1, 1, 1)), uSun: val(new V3(0, 1, 0)), uSunC: val(new V3(1, 1, 1)) }), ray = val(new THREE.Matrix4());

  /* ---------- 1. the river table ---------- */
  const shop = air(), uLevel = val(LOW), uCup = val(0), first = new THREE.Scene(), pour = `const vec2 POUR = vec2(${POUR[0].toFixed(3)}, ${POUR[1].toFixed(3)});`;
  /* the soft shadow of the pot, a thick rod above the river */
  const SHADE = `float shade(vec3 p) { vec3 a = vec3(${(POUR[0] - 1.25).toFixed(2)}, 4.6, ${(POUR[1] - 0.05).toFixed(2)}) - p, L = uSun; float ax = a.x, al = dot(a, L), den = 1.0 - L.x * L.x, u = clamp((L.x * al - ax) / den, -1.0, 1.0), k = al + u * L.x; float d = length(a + vec3(u, 0.0, 0.0) - L * k); return mix(0.16, 1.0, smoothstep(0.55, 1.75, d)); }`;
  const behind = `varying vec2 vQ; uniform mat4 uRay; uniform sampler2D tSoft; ${AIR}
    vec3 soft(vec2 u) { vec2 s = vec2(512.0, 256.0), q = u * s - 0.5, f = fract(q), i = q - f; vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w3 = f * f * f / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, ca = (i - 0.5 + w1 / a) / s, cb = (i + 1.5 + w3 / b) / s; return textureLod(tSoft, ca, 1.0).rgb * a.x * a.y + textureLod(tSoft, vec2(cb.x, ca.y), 1.0).rgb * b.x * a.y + textureLod(tSoft, vec2(ca.x, cb.y), 1.0).rgb * a.x * b.y + textureLod(tSoft, cb, 1.0).rgb * b.x * b.y; }
    void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c = soft(ball(d)); gl_FragColor = show(c * c * 8.0 * uAir * 0.62); }`;
  const back = still(new THREE.Mesh(quad, mat(PASS, behind, { ...shop, uRay: ray, tSoft: val(T.soft) }, { depthWrite: false }))); back.renderOrder = 9;
  /* two halves of a trunk: from the bottom of the river up the bark, over the top, and down the outside */
  const PROFILE = [[-0.30, -0.62], [-0.27, -0.54], [-0.23, -0.47], [-0.185, -0.40], [-0.14, -0.33], [-0.10, -0.26], [-0.065, -0.19], [-0.035, -0.125], [-0.01, -0.07], [0.012, -0.03], [0.04, -0.008], [0.08, 0], [0.10, 1], [0.28, 1], [0.55, 1], [0.8, 1]], ROWS = 620, HALF = 13;
  const plank = (s: number) => skin(ROWS, PROFILE.length + 8, (r, c) => {
    const x = -HALF + (2 * HALF * r) / (ROWS - 1), e = mid(x) + s * wide(x, s), out = s * (4.5 + 0.22 * Math.sin(x * 0.7 + s) + 0.09 * Math.sin(x * 2.3 + 3 * s) + 0.04 * Math.sin(x * 6.1 + s));
    if (c < PROFILE.length) { const [f, up_] = PROFILE[c], top = up_ > 0, y = top ? 0 : up_, d = top ? 0.08 + (Math.abs(out - s * 0.9 - e) - 0.08) * f : f, b = d < 0.03 ? (Math.sin(x * 11 + y * 9 + s) * 0.018 + Math.sin(x * 23 - y * 17 + s * 2) * 0.012 + Math.sin(x * 5.2 + y * 6) * 0.02) * part(d, 0.03, -0.05) : 0; return [x, y, e + s * (d + b), 0, d, y]; }
    const k = c - PROFILE.length, [d, y] = [[-0.9, 0], [-0.4, 0], [-0.12, 0], [-0.03, -0.012], [0.03, -0.06], [0.08, -0.2], [0.06, -0.42], [-0.04, -0.62]][k]; return [x, y, out + s * d, 1, -d, y];
  }, s < 0);
  const slab = still(new THREE.Mesh(join([plank(-1), plank(1)]), mat("attribute vec3 aK; varying vec3 vP, vN, vK; void main() { vP = position; vN = normal; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }", `varying vec3 vP, vN, vK; uniform sampler2D tWalnut, tBark, tBarkN; uniform float uLevel; ${AIR}${SHADE}
    void main() {
      vec3 n = normalize(vN), v = normalize(uEye - vP); float e = vK.y, side = 1.0 - smoothstep(-0.02, 0.045, e), l; vec3 a = texture2D(tWalnut, vec2(vP.x * 0.092 + 0.13, vP.z * 0.098 + (vP.z > mid0(vP.x) ? 0.37 : 0.0))).rgb; a *= a; l = dot(a, vec3(0.3, 0.6, 0.1));
      a = mix(vec3(0.030, 0.012, 0.005), vec3(0.200, 0.088, 0.036), smoothstep(0.03, 0.42, l)); a = mix(a, vec3(0.46, 0.265, 0.115) * (0.45 + l * 1.4), smoothstep(0.40, 0.10, e + 0.09 * noise(vP.xz * 2.4)) * 0.80); a *= mix(0.25, 1.0, smoothstep(0.0, 0.045, e));
      float rough = 3.6, ao = 1.0;
      if (side > 0.0) { vec2 q = vec2(vP.x * 0.34, vP.y * 0.42 + vK.x * 0.4); vec3 b = texture2D(tBark, q.yx).rgb, m = texture2D(tBarkN, q.yx).rgb; b *= b; float g = dot(b, vec3(0.3, 0.6, 0.1)); b = mix(vec3(0.045, 0.020, 0.009), vec3(0.50, 0.27, 0.115), smoothstep(0.02, 0.40, g)); vec2 s = (m.xy * 2.0 - 1.0) * 0.9; n = normalize(n + (vec3(s.y, s.x, 0.0)) * side); a = mix(a, b * 1.5, side); ao = mix(1.0, mix(0.22, 0.95, smoothstep(-0.62, 0.0, vP.y)) * (0.5 + 0.7 * m.z), side); rough = 5.5; }
      float wet = vK.x < 0.5 ? smoothstep(uLevel + 0.05, uLevel + 0.012, vP.y + 0.012 * noise(vP.xx * vec2(9.0, 3.0))) : 0.0; a *= 1.0 - 0.55 * wet;
      vec3 r = reflect(-v, n), sh = vec3(shade(vP)), c = a * (dome(n) * ao * 0.8 * mix(1.0, sh.x, 0.35) + uSunC * sh * max(0.0, dot(n, uSun)) * mix(1.0, ao * smoothstep(-0.55, 0.0, vP.y), side)); c += a * vec3(0.05, 0.28, 0.42) * side * smoothstep(0.5, 0.0, vP.y - uLevel) * (vK.x < 0.5 ? 1.0 : 0.0) * dome(vec3(0, 1, 0)) * 0.6;
      c += air(r, rough) * fresnel(max(dot(n, v), 0.35 * side), 0.035) * mix(0.75, 0.30 * ao + wet * 0.6, side); gl_FragColor = show(c);
    }`.replace("void main() {", `float mid0(float x) { return 0.95 * sin(x * 0.36 + 0.6) + 0.34 * sin(x * 0.83 + 2.0); }\nvoid main() {`), { ...shop, tWalnut: val(T.walnut), tBark: val(T.bark), tBarkN: val(T.barkN), uLevel }))); slab.renderOrder = 1;
  /* the resin: pearl dust in slow swirls at two depths, a skin that bends up at the banks, folds where the thread lands */
  const RESIN = `${RIVER}${AIR}${SHADE}${pour} uniform sampler2D tPearl, tBark; uniform float uLevel, uCup;
    vec3 dust(vec2 p, float lod) { vec2 q = vec2(p.x * 0.105, (p.y - mid(p.x)) * 0.23 + 0.5); float t = uTime * 0.035, a = fract(t), b = fract(t + 0.5), k = abs(a - 0.5) * 2.0; vec2 f = vec2(-0.16, 0.0) + vec2(0.0, 0.05) * sin(p.x * 1.3); return mix(textureLod(tPearl, q + f * (a - 0.5), lod).rgb, textureLod(tPearl, q + 0.37 + f * (b - 0.5), lod).rgb, k); }
    vec2 folds(vec2 p, float far) { vec2 d = p - POUR; float r = length(d) + 1e-3, w = uCup * exp(-r * 1.15) * 0.34; vec2 g = d / r * cos(r * 15.0 - uTime * 5.5) * w; g += d / r * smoothstep(0.42, 0.05, r) * 0.55 * uCup; float k = 1.0 / (1.0 + far * 0.10); g += (vec2(noise(p * 1.15 + uTime * 0.12), noise(p * 1.15 + 7.7 - uTime * 0.10)) - 0.5) * 0.085 * k + (vec2(noise(p * 3.4 - uTime * 0.2), noise(p * 3.4 + 3.1 + uTime * 0.17)) - 0.5) * 0.045 * k; return g; }`;
  const liquid = still(new THREE.Mesh(skin(300, 13, (r, c) => { const x = -HALF + (2 * HALF * r) / 299, k = (c / 12) * 2 - 1, s = k < 0 ? -1 : 1; return [x, 0, mid(x) + k * (wide(x, s) + 0.06), 0, 0, 0]; }), mat("uniform float uLevel; varying vec3 vP; void main() { vP = position + vec3(0.0, uLevel, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }", `varying vec3 vP; ${RESIN}
    void main() {
      vec3 v = uEye - vP; float far = length(v); v /= far; float off = -0.30 * pow(clamp(-vP.y / 0.62, 0.0, 1.0), 1.15), e = bank(vP.xz) + off, s = vP.z < mid(vP.x) ? -1.0 : 1.0; vec2 g = folds(vP.xz, far);
      g.y -= s * -1.0 * exp(-max(e, 0.0) * 26.0) * 0.55 / (1.0 + far * 0.12); vec3 n = normalize(vec3(-g.x, 1.0, -g.y)), d = refract(-v, vec3(0, 1, 0), 1.0 / 1.5);
      vec2 p1 = vP.xz + d.xz / -d.y * 0.045 + g * 0.05, p2 = vP.xz + d.xz / -d.y * 0.19 + g * 0.12; float lod = max(0.0, log2(far * 0.55)); vec3 a = dust(p1, lod), b = dust(p2 * vec2(1.0, 0.92) + 3.3, lod + 0.7);
      float k = smoothstep(0.25, 0.95, a.r), k2 = smoothstep(0.15, 0.9, b.r); vec3 deepc = mix(vec3(0.0015, 0.022, 0.085), vec3(0.002, 0.075, 0.170), k2), c = mix(deepc, mix(vec3(0.006, 0.115, 0.330), vec3(0.018, 0.330, 0.470), a.g), k * 0.85); { vec2 z = p1 * 95.0; vec2 iz = floor(z); float mica = step(0.965, hash(iz)) * smoothstep(0.5, 0.1, length(fract(z) - 0.5)) * pow(max(0.0, sin(hash(iz + 3.0) * 40.0 + dot(v.xz, vec2(9.0, 13.0)) + uTime * 0.4)), 8.0); c += vec3(0.25, 0.55, 0.65) * mica * smoothstep(9.0, 2.0, far) * k; }
      float shallow = exp(-max(e, 0.0) * 13.0); c = mix(c, vec3(0.040, 0.075, 0.070), shallow * 0.75); vec3 L = dome(vec3(0, 1, 0)); float sh = shade(vP); c *= (L * 1.05 + uSunC * max(0.0, uSun.y) * 0.9 * sh) * mix(0.7, 1.0, sh); c *= mix(0.55, 1.0, smoothstep(0.0, 0.5, e - uLevel * 0.0));
      vec3 r = reflect(-v, n); r.y = abs(r.y) + 0.002; vec3 m = air(r, 0.6 + 2.0 * smoothstep(3.0, 14.0, far));
      if (uLevel < -0.03) { // what the skin mirrors close to a bank is the bank
        float t = 0.02, h; vec2 u = r.xz; for (int i = 0; i < 12; i++) { h = bank(vP.xz + u * t) - 0.30 * pow(clamp(-(vP.y + r.y * t) / 0.62, 0.0, 1.0), 1.15); if (h < 0.004) break; t += h * 0.8 + 0.004; } float y = vP.y + r.y * t, hit = smoothstep(0.16, 0.02, h) * smoothstep(0.015, -0.02, y); if (hit > 0.0) { vec3 w = textureLod(tBark, vec2(y * 0.42, (vP.x + u.x * t) * 0.34), 1.5 + lod).rgb; w *= w; m = mix(m, mix(vec3(0.045, 0.020, 0.009), vec3(0.50, 0.27, 0.115), smoothstep(0.02, 0.4, dot(w, vec3(0.3, 0.6, 0.1)))) * L * 0.75 * mix(0.3, 1.0, smoothstep(-0.62, 0.0, y)), hit); } }
      float f = fresnel(dot(n, v), 0.045); c = mix(c, m, f); c += uSunC * shine(n, v, uSun, 0.10) * 1.4; gl_FragColor = show(c);
    }`, { ...shop, tPearl: val(T.pearl), tBark: val(T.bark), uLevel, uCup }))); liquid.renderOrder = 2;
  /* the thread of resin and the pot it runs out of */
  const LIP = [POUR[0] + 0.02, 3.55, POUR[1] - 0.05] as const;
  const thread = still(new THREE.Mesh(skin(70, 25, (r, c) => { const t = r / 69, a = (c / 24) * Math.PI * 2; return [Math.cos(a), t, Math.sin(a), 0, 0, 0]; }, true), mat(`uniform float uLevel, uTime, uCup; varying vec3 vP, vN; ${pour} void main() { float t = position.y, y = mix(uLevel - 0.02, ${LIP[1].toFixed(2)}, t), fall = 1.0 - t, r = mix(0.155, 0.060, pow(fall, 0.45)) * (1.0 + 0.05 * sin(y * 5.0 + uTime * 7.0)); float foot = smoothstep(0.075, 0.0, t); r = mix(r, 0.17, foot * foot); vec2 o = vec2(sin(uTime * 6.0 + y * 9.0), cos(uTime * 6.0 + y * 9.0)) * 0.035 * smoothstep(0.18, 0.0, t); vec2 q = mix(vec2(${LIP[0].toFixed(3)}, ${LIP[2].toFixed(3)}), POUR, smoothstep(0.0, 0.5, fall)); vP = vec3(q.x + position.x * r * (1.0 + 0.9 * smoothstep(0.93, 1.0, t)) + o.x, y, q.y + position.z * r + o.y); vN = normalize(vec3(position.x, 0.12 * foot, position.z)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); if (uCup < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    `varying vec3 vP, vN; ${AIR} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); float k = max(0.0, dot(n, v)); vec3 r = reflect(-v, n), q = refract(-v, n, 1.0 / 1.5); q = normalize(q - 0.7 * n * k); vec3 c = air(q, 4.5) * mix(vec3(0.10, 0.50, 0.70), vec3(0.008, 0.11, 0.30), pow(k, 0.8)) * 0.9 + vec3(0.004, 0.10, 0.22) * dome(n) * 1.1; c = mix(c, air(r, 0.8), fresnel(k, 0.045)); c += uSunC * shine(n, v, uSun, 0.14); gl_FragColor = show(c); }`, { ...shop, uLevel, uCup }))); thread.renderOrder = 2;
  const potL: THREE.Vector2[] = [[0.001, 0], [0.86, 0], [0.92, 0.05], [1.12, 2.3], [1.20, 2.32], [1.21, 2.42], [1.13, 2.44], [1.07, 2.36], [0.88, 0.12], [0.001, 0.10]].map(([a, b]) => new THREE.Vector2(a, b)), potM = new THREE.Matrix4().makeTranslation(LIP[0], LIP[1] + 0.02, LIP[2]).multiply(new THREE.Matrix4().makeRotationZ(-96 * RAD)).multiply(new THREE.Matrix4().makeTranslation(1.10, -2.42, 0));
  const pot = still(new THREE.Mesh(new THREE.LatheGeometry(potL, 96), mat(PLAIN, `varying vec3 vP, vN; ${AIR} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.0) n = -n; vec3 a = vec3(0.74, 0.75, 0.73), r = reflect(-v, n); a *= mix(vec3(1.0), vec3(0.42, 0.66, 0.84), smoothstep(0.34, 0.26, vP.y - ${LIP[1].toFixed(2)} + 0.02 * vP.x) * 0.8); float drip = smoothstep(0.30, 0.18, abs(vP.z - ${LIP[2].toFixed(2)} + 0.06 * sin(vP.x * 7.0))) * smoothstep(${(LIP[1] + 0.55).toFixed(2)}, ${(LIP[1] + 0.2).toFixed(2)}, vP.y) * smoothstep(${(LIP[0] - 1.1).toFixed(2)}, ${(LIP[0] - 0.55).toFixed(2)}, vP.x + 0.5 * noise(vP.zx * 5.0)); a = mix(a, vec3(0.006, 0.15, 0.36), drip); vec3 c = a * (dome(n) * 0.95 + uSunC * max(0.0, dot(n, uSun)) * 0.8 + air(-n, 6.0) * 0.18) + air(r, 1.8) * fresnel(dot(n, v), 0.045); gl_FragColor = show(c); }`, shop, { side: THREE.DoubleSide }))); pot.matrix.copy(potM); pot.matrixWorldNeedsUpdate = true;
  const under = still(new THREE.Mesh(new THREE.PlaneGeometry(60, 26).rotateX(-Math.PI / 2).translate(0, -0.63, 2), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tBench, tBenchN; ${AIR}${SHADE} void main() { vec2 q = vP.xz * 0.12 + 0.21; vec3 a = texture2D(tBench, q).rgb, m = texture2D(tBenchN, q).rgb; a *= a; float g = dot(a, vec3(0.3, 0.6, 0.1)); a = mix(a, vec3(g), 0.55) * 0.95; vec2 s = (m.xy * 2.0 - 1.0) * 0.6; vec3 n = normalize(vec3(s.x, 1.0, -s.y)), v = normalize(uEye - vP); vec2 e = max(abs(vP.xz) - vec2(13.0, 4.6), 0.0); float o = length(e), ao = smoothstep(-0.25, 1.6, o) * 0.8 + 0.2; vec3 c = a * (dome(n) * ao + uSunC * max(0.0, dot(n, uSun)) * smoothstep(0.0, 0.5, o) * shade(vP)) + air(reflect(-v, n), 4.0) * fresnel(dot(n, v), 0.03) * ao * (1.1 - m.z); gl_FragColor = show(c); }`, { ...shop, tBench: val(T.bench), tBenchN: val(T.benchN) }))); under.renderOrder = 3;
  first.add(slab, liquid, thread, pot, under, back);

  /* ---------- 2. the boat: glass cloth, resin, gelcoat ---------- */
  const B = boat(), turn = val(new THREE.Matrix4()), hu = { ...air(), uTurn: turn, uFront: val(-30), uRag: val(0), uTrim: val(0), uCloth: val(1), uSea: val(0), uGlow: val(new V3(1, 1, 1)), uOpen: val(1), uThick: val(0.05), uBeam: val(0), tWave: val(T.wave), tNet: val(T.net), tWeave: val(T.weave), uFlip: val(1) };
  const BV = "attribute vec3 aK; varying vec3 vP, vN, vK, vL; uniform mat4 uTurn; uniform float uFlip; void main() { vL = position; vK = aK; vP = (uTurn * vec4(position, 1.0)).xyz; vN = mat3(uTurn) * normal; vP.y *= uFlip; vN.y *= uFlip; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }";
  const HULL = `varying vec3 vP, vN, vK, vL; uniform sampler2D tWeave; uniform float uFront, uTrim, uCloth, uSea, uFlip; uniform mat4 uTurn; ${AIR}${DEEP}
    const vec3 GEL = vec3(0.86, 0.105, 0.006);
    uniform float uRag; float wetAt(vec2 q) { return smoothstep(0.0, 0.03 + 0.22 * uRag, uFront - q.y + uRag * (1.6 * (noise(q * 0.55) - 0.5) + 0.5 * (noise(q * 2.3) - 0.5)) + (0.10 + 0.06 * uRag) * (noise(q * vec2(9.0, 5.0)) - 0.5) + 0.05 * (noise(q * 26.0) - 0.5)); }
    /* a boat in the sea: light from the sky above the water, the net of light and the murk below it */
    vec3 sea(vec3 a, vec3 n, vec3 v, float gloss) { float low = uFlip < 0.0 ? 0.0 : smoothstep(0.05, -0.12, vP.y), line = smoothstep(0.30, 0.0, abs(vP.y)); if (uFlip < 0.0) n.y = -n.y; vec3 sky = dome(n) + uSunC * max(0.0, dot(n, uSun)); float far = length(uEye - vP); vec3 wet = uGlow * (vec3(0.05, 0.26, 0.30) * (0.55 + 0.45 * n.y) + vec3(0.75, 0.95, 0.85) * net(vP.xz + n.xz * 2.0, max(0.0, log2(far * 0.05))) * (0.35 + 0.65 * max(0.0, n.y + 0.35)) * 0.6 + vec3(0.42, 0.42, 0.42) * 0.6); vec3 c = a * mix(sky, wet, low); vec3 r = reflect(-v, n); c += air(r, 1.0) * fresnel(dot(n, v), gloss) * (1.0 - low) + uSunC * shine(n, v, uSun, 0.16) * (1.0 - low); c *= 1.0 - 0.45 * line * (1.0 - low); return uFlip < 0.0 ? c : deep(c, vP); }`;
  const shellM = mat(BV, `${HULL}
    void main() {
      if (uFlip < 0.0 && vP.y > 0.0) discard; vec3 n = normalize(vN), v = uEye - vP; float far = length(v); v /= far; if (dot(n, v) < 0.0) n = -n;
      if (vK.x > 2.5) { if (vL.x < uTrim) discard; }
      if (uCloth < 0.001) { vec3 a = GEL; if (vL.y > 2.55 + 0.0016 * vL.x * vL.x && vL.y < 3.0 + 0.0016 * vL.x * vL.x) a = vec3(0.86, 0.84, 0.76); gl_FragColor = show(sea(a, n, v, 0.045)); return; }
      vec2 q = vec2(vK.y, vL.x), u = q * 2.55; vec3 m = texture2D(tWeave, u).rgb; vec2 cell = floor(u * 8.0); float near = 1.0 - smoothstep(0.10, 0.45, fwidth(u.x) * 8.0 + fwidth(u.y) * 8.0), up = mix(0.5, mod(cell.x + cell.y, 2.0), near), w = wetAt(q) ; if (vK.x > 2.5) w *= smoothstep(1.35, 1.1, vK.z + 0.2 * noise(q * 1.3));
      vec3 X = mat3(uTurn) * vec3(1, 0, 0), g = normalize(cross(n, X)), x = cross(g, n); vec2 s = (m.xy * 2.0 - 1.0) * near;
      vec3 nd = normalize(n - (g * s.x + x * s.y) * 0.85), nw = normalize(n - (g * s.x + x * s.y) * 0.045 * uCloth); float shade = mix(0.78, m.z, near);
      // dry: thousands of white glass threads, each one a thin mirror
      vec3 L = uSun, H = normalize(v + L), th = mix(x, g, step(0.5, up)); float tx = dot(th, H), sp = pow(max(0.0, 1.0 - tx * tx), 38.0) * near + 0.32 * (1.0 - near); vec3 white = vec3(0.86, 0.885, 0.87) * (0.50 + 0.55 * shade); vec3 dry = white * (dome(nd) * 0.95 + uSunC * (max(0.0, dot(nd, L)) * 0.8 + 0.08)) + uSunC * sp * shade * 0.34 * max(0.0, dot(n, L) + 0.2);
      // wet: the glass has gone, the colour under it shows, and the resin shines
      float ghost = (0.05 + 0.42 * near * (1.0 - shade)) * uCloth; vec3 a = mix(GEL * mix(1.0, 0.55 + 0.52 * shade, uCloth * near), vec3(0.80, 0.66, 0.42), ghost); if (vK.x > 2.5) a = mix(vec3(0.42, 0.42, 0.33), a, 0.25); vec3 r = reflect(-v, nw); vec3 wet = a * (dome(nw) + uSunC * max(0.0, dot(nw, L))) + mix(air(r, 0.9), air(r, 3.0), 0.25) * fresnel(dot(nw, v), 0.05) + uSunC * shine(nw, v, L, 0.13);
      float rim = w * (1.0 - w) * 4.0; vec3 c = mix(dry, wet, w); c *= 1.0 - 0.35 * rim; c *= mix(1.0, 0.55, smoothstep(1.0, 1.9, vK.z) * step(2.5, vK.x)); gl_FragColor = show(c);
    }`, hu, { side: THREE.DoubleSide });
  const restM = mat(BV, `${HULL} uniform sampler2D tBench;
    void main() { if (uFlip < 0.0 && vP.y > 0.0) discard; vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.0) n = -n; vec3 a = vec3(0.70, 0.69, 0.63); float o = 1.0; if (vK.x > 1.5) { vec2 q = abs(n.y) > 0.5 ? vL.xz : vL.xy; if (vL.y < 2.5 && abs(vL.z) < 9.0 && vL.y > 1.0) q = q.yx; a = texture2D(tBench, q * vec2(0.055, 0.16) + 0.3).rgb; a *= a; a *= vec3(1.9, 1.75, 1.5); if (vK.x > 3.5) a = vec3(0.50, 0.30, 0.13) * (0.8 + 0.35 * noise(vL.xz * vec2(0.6, 9.0))); o = vL.y < 0.0 ? 0.45 : 1.0; } else o = mix(0.30, 1.0, smoothstep(0.1, 1.0, vK.z)) * (vL.y < 1.9 ? 0.75 : 1.0);
      if (uSea > 0.5) { if (uFlip < 0.0) n.y = -n.y; vec3 k = uSunC; float sh = smoothstep(1.2, 3.8, vL.y); vec3 c = a * (dome(n) * o + k * max(0.0, dot(n, uSun)) * sh) + air(reflect(-v, n), 3.0) * fresnel(dot(n, v), 0.035) * o; gl_FragColor = show(vP.y < 0.0 && uOpen > 0.5 ? c : deep(c, vec3(vP.x, max(vP.y, 0.0), vP.z))); return; }
      gl_FragColor = show(a * (dome(n) * o + uSunC * max(0.0, dot(n, uSun)) * o) + air(reflect(-v, n), 3.0) * fresnel(dot(n, v), 0.035) * o); }`, { ...hu, tBench: val(T.bench) }, { side: THREE.DoubleSide });
  const shell = still(new THREE.Mesh(B.shell, shellM)), cloth = still(new THREE.Mesh(B.cloth, shellM)), rest = still(new THREE.Mesh(B.rest, restM)), second = new THREE.Scene();
  const ground = still(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tFloor; uniform float uLift; ${AIR} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 a = texture2D(tFloor, vP.xz * 0.022).rgb; a *= a; float o = length(vP.xz / vec2(23.0, 9.5)), sh = mix(0.22, 1.0, smoothstep(0.35, 1.55 + uLift * 0.02, o)); vec3 c = a * dome(vec3(0, 1, 0)) * sh * 1.15 + air(reflect(-v, vec3(0, 1, 0)), 4.5) * fresnel(v.y, 0.03) * 0.5 * sh; vec4 s = show(c); float k = smoothstep(150.0, 45.0, length(vP.xz)); gl_FragColor = vec4(s.rgb, k); }`, { ...hu, tFloor: val(T.floor), uLift: val(0) }, { transparent: true }))); ground.renderOrder = 10;
  const back2 = still(new THREE.Mesh(quad, mat(PASS, behind, { ...hu, uRay: ray, tSoft: val(T.soft) }, { depthWrite: false }))); back2.renderOrder = 9;
  // two trestles under the mould
  const leg = (x: number, z: number, x2: number, z2: number, y0: number, y1: number, w = 0.55) => { const a = new V3(x, y0, z), b = new V3(x2, y1, z2), d = b.clone().sub(a), g = new THREE.BoxGeometry(w, d.length(), w); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); g.translate((x + x2) / 2, (y0 + y1) / 2, (z + z2) / 2); g.setAttribute("aK", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(2), 3)); return g; };
  const legs: THREE.BufferGeometry[] = []; for (const x of [-11, 6]) { for (const z of [-3.6, 3.6]) for (const d of [-1.6, 1.6]) legs.push(leg(x + d, z * 1.12, x, z * 0.92, 0, 6.6)); legs.push(leg(x, -4.4, x, 4.4, 6.75, 6.7501, 0.9)); }
  const stand = still(new THREE.Mesh(join(legs), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tBench; ${AIR} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), a = texture2D(tBench, vP.xy * vec2(0.3, 0.07)).rgb; a *= a * vec3(2.2, 2.1, 1.9); gl_FragColor = show(a * dome(n) * mix(0.35, 0.9, smoothstep(7.0, 1.0, vP.y))); }`, { ...hu, tBench: val(T.bench) }))); // 2 beams, 8 legs
  second.add(shell, cloth, rest, stand, back2, ground);

  /* ---------- 3. the lake ---------- */
  const third = new THREE.Scene(), mirror = new THREE.WebGLRenderTarget(1024, 512), mirrorS = new THREE.Scene(), YAW = -14;
  const NEAR = `vec2 near_(vec2 u) { return vec2((u.x - ${(168 / 360).toFixed(5)}) / ${(112 / 360).toFixed(5)}, (u.y - 0.30) / 0.205); }`;
  const far = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform sampler2D tLake; ${AIR}${NEAR} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); d.y = max(d.y, 0.0005); vec2 u = ball(d), k = near_(u); vec3 c = air(d, 0.0), s = textureLod(tLake, k, 0.0).rgb; vec2 e = smoothstep(vec2(0.0), vec2(0.04), k) * smoothstep(vec2(1.0), vec2(0.96, 0.9999), k); c = mix(c, s * s * 8.0 * uAir, e.x * e.y); gl_FragColor = show(c); }`, { ...hu, uRay: ray, tLake: val(T.lake) }, { depthWrite: false }))); far.renderOrder = 9;
  const WAVES = `vec2 waves(vec2 p, float far) { float l = max(0.0, log2(far * 0.035)); vec2 a = textureLod(tWave, p * 0.0105 + uFlow * vec2(0.0075, 0.004), l - 1.0).rg + textureLod(tWave, p * 0.0125 - uFlow * vec2(0.004, 0.008) + 0.31, l - 1.0).rg - 1.0, b = textureLod(tWave, p.yx * 0.041 + uFlow * vec2(0.017, -0.012), l + 1.0).rg + textureLod(tWave, p * 0.047 - uFlow * vec2(0.014, 0.019), l + 1.0).rg - 1.0; return a * 0.13 + b * 0.10; }`;
  const water = still(new THREE.Mesh(new THREE.CircleGeometry(3800, 64).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tMirror; uniform vec2 uRes; uniform sampler2D tLake; ${AIR}${NEAR}${DEEP}${WAVES}
    void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec2 s = waves(vP.xz, far); vec3 n = normalize(vec3(-s.x, 1.0, -s.y)), r = reflect(-v, n); r.y = abs(r.y) + 0.003; float f = fresnel(dot(n, v), 0.02); f = mix(f, 0.62, smoothstep(60.0, 900.0, far) * 0.6);
      vec2 k = near_(ball(r)); vec3 m = k.x > 0.01 && k.x < 0.99 && k.y > 0.02 ? textureLod(tLake, k, 3.0 + 1.5 * smoothstep(40.0, 200.0, far)).rgb : textureLod(tAir, ball(r), 1.5).rgb; m = m * m * 8.0 * uAir;
      vec2 sc = gl_FragCoord.xy / uRes; vec4 b = textureLod(tMirror, sc + vec2(s.x, s.y * 1.2) * vec2(0.16, 0.42) * min(1.0, 40.0 / far), 0.0); m = mix(m, pow(b.rgb, vec3(2.2)) * 0.9, b.a);
      vec3 body = vec3(0.004, 0.040, 0.048) * uAir * 0.8 + vec3(0.02, 0.10, 0.09) * uSunC * 0.05; vec3 c = mix(body, m, f); vec3 hh = normalize(v + uSun); c += uSunC * (pow(max(0.0, dot(n, hh)), 900.0) * 16.0 + pow(max(0.0, dot(n, hh)), 120.0) * 0.9) * (1.0 - b.a); gl_FragColor = show(c); }`, { ...hu, tMirror: val(mirror.texture), uRes: val(new THREE.Vector2(1, 1)), tLake: val(T.lake) }))); water.renderOrder = 8;
  const twin = still(new THREE.Mesh(B.shell, shellM)), twinR = still(new THREE.Mesh(B.rest, restM)); mirrorS.add(twin, twinR);
  const shell3 = still(new THREE.Mesh(B.shell, shellM)), rest3 = still(new THREE.Mesh(B.rest, restM)); third.add(shell3, rest3, water, far);

  /* ---------- 4. under the water, and the block on the bench ---------- */
  const fourth = new THREE.Scene(), nu = { ...hu, uNight: val(0), uLamp: val(new V3()) }, TABLE = -BLOCK.y - 1.2;
  const NIGHT = `uniform float uNight; uniform vec3 uLamp; /* the lamp over the bench */
    vec3 lampOn(vec3 p, vec3 n) { vec3 l = uLamp - p; float d = length(l); l /= d; float cone = smoothstep(0.30, 0.75, dot(-l, normalize(vec3(-0.40, -0.90, 0.10)))); return vec3(1.0, 0.70, 0.40) * uNight * cone * max(0.0, dot(n, l)) * 9000.0 / (d * d + 700.0); }`;
  const box = new THREE.BoxGeometry(2 * BLOCK.x, BLOCK.y, 2 * BLOCK.z, 1, 1, 1).translate(0, -BLOCK.y / 2, 0);
  const inner = still(new THREE.Mesh(box, mat(PLAIN, `varying vec3 vP, vN; ${AIR}${DEEP}${NIGHT} void main() { if (vN.y > 0.5) discard; vec3 d = normalize(vP - uEye); vec3 c = murk(vP.y, d) * 0.55; c += vec3(0.02, 0.10, 0.12) * uGlow * net(vP.xy + vP.z, 1.5) * smoothstep(-18.0, 0.0, vP.y) * 0.5; gl_FragColor = show(deep(c, vP)); }`, nu, { side: THREE.BackSide }))); inner.renderOrder = 6;
  const bedG = skin(60, 80, (r, c) => { const x = (c / 79) * 2 - 1, z = (r / 59) * 2 - 1, e = Math.max(Math.abs(x), Math.abs(z)); return [x * BLOCK.x * 0.999, -BLOCK.y + 1.6 + 1.9 * Math.sin(x * 4 + z * 2.2) * 0.5 + 1.3 * Math.sin(z * 5.1 - x * 1.7) * 0.5 + (rnd(r, c) - 0.5) * 0.25 + 3.2 * part(e, 0.5, 1.3) * (0.4 + 0.6 * Math.sin(x * 3 + 1) ** 2), z * BLOCK.z * 0.999, 0, 0, 0]; }, true);
  const bed = still(new THREE.Mesh(bedG, mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tBed, tBedN; ${AIR}${DEEP} void main() { vec2 q = vP.xz * 0.042; vec3 a = texture2D(tBed, q).rgb, m = texture2D(tBedN, q).rgb; a *= a; vec2 s = (m.xy * 2.0 - 1.0) * 1.1; vec3 n = normalize(normalize(vN) + vec3(s.x, 0.0, -s.y)); float far = length(uEye - vP); vec3 c = a * (0.5 + 0.8 * m.z) * uGlow * (vec3(0.10, 0.42, 0.44) + vec3(0.45, 0.80, 0.72) * net(vP.xz, max(0.0, log2(far * 0.02))) * max(0.0, n.y) * 0.8) * vec3(1.9, 1.35, 1.05); float sh = smoothstep(0.55, 1.35, length((vP.xz + vec2(3.0, 0.0)) / vec2(21.0, 8.5))); c *= mix(0.35, 1.0, sh); gl_FragColor = show(deep(c, vP)); }`, { ...nu, tBed: val(T.bed), tBedN: val(T.bedN) }))); bed.renderOrder = 5;
  /* the skin of the water: a window to the sky from below, a wavy shining top from above */
  const roof = still(new THREE.Mesh(new THREE.PlaneGeometry(2 * BLOCK.x, 2 * BLOCK.z).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP, vN; ${AIR}${DEEP}${NIGHT}${WAVES} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec2 s = waves(vP.xz, far * 0.6) * 1.35; vec3 n = normalize(vec3(-s.x, 1.0, -s.y));
      if (uEye.y < 0.0) { n = -n; vec3 d = refract(-v, n, 1.33); float c0 = dot(n, v), f = dot(d, d) < 0.5 ? 1.0 : fresnel(c0, 0.02); vec3 up = dot(d, d) < 0.5 ? vec3(0.0) : air(d, 1.5) * 0.9 + uSunC * pow(max(0.0, dot(d, uSun)), 60.0) * 2.0 + vec3(0.10, 0.42, 0.44) * uGlow * 0.35; vec3 in_ = murk(-5.0, reflect(-v, n)) * 0.9; gl_FragColor = show(deep(mix(up, in_, f), vP)); return; }
      vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 l = normalize(uLamp - vP); float f = fresnel(dot(n, v), 0.045); vec3 c = air(r, 1.2) * f + vec3(1.0, 0.72, 0.42) * uNight * (shine(n, v, l, 0.10) * 3.2 + shine(n, v, l, 0.35) * 0.35); float crest = smoothstep(0.62, 0.9, textureLod(tWave, vP.xz * 0.0125 - uFlow * vec2(0.004, 0.008) + 0.31, 1.0).b); vec3 thin = murk(0.0, vec3(0, 1, 0)) * 0.55; float a = min(1.0, 0.16 + f + 0.20 * crest); gl_FragColor = vec4(show(c + thin * (0.25 + 0.6 * crest)).rgb, a); }`, nu, { side: THREE.DoubleSide, transparent: true }))); roof.renderOrder = 11;
  /* the sides of the finished block: polished, so they only mirror the room */
  const faces = still(new THREE.Mesh(box, mat(PLAIN, `varying vec3 vP, vN; ${AIR}${DEEP}${NIGHT} void main() { if (vN.y > 0.5) discard; vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n), l = normalize(uLamp - vP); float f = fresnel(dot(n, v), 0.045); vec3 e = min(vP - LO, HI - vP); vec2 q = abs(n.x) > 0.5 ? e.yz : e.xy; float edge = smoothstep(0.42, 0.05, min(q.x, q.y)), k = min(1.0, f + edge * 0.35); vec3 c = air(r, 1.5) * f + uGlow * vec3(0.30, 0.85, 0.85) * edge * 0.55 + vec3(1.0, 0.7, 0.4) * uNight * edge * max(0.0, l.y) * 0.25; gl_FragColor = vec4(show(c).rgb * k, k); }`, nu, glow))); faces.renderOrder = 12;
  const bubbleG = new THREE.InstancedBufferGeometry(), seeds = new Float32Array(170 * 4); for (let i = 0; i < 170; i++) seeds.set([(rnd(i, 1) - 0.5) * 50, rnd(i, 2), (rnd(i, 3) - 0.5) * 36, rnd(i, 4)], i * 4);
  bubbleG.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); bubbleG.setIndex([0, 1, 2, 0, 2, 3]); bubbleG.setAttribute("aAt", new THREE.InstancedBufferAttribute(seeds, 4)); bubbleG.instanceCount = 170;
  const bubbles = still(new THREE.Mesh(bubbleG, mat("attribute vec4 aAt; uniform float uFlow; varying vec2 vQ; varying vec3 vP; void main() { float y = -21.0 + 20.6 * fract(aAt.y + uFlow * (0.03 + 0.05 * aAt.w)); vec3 p = vec3(aAt.x + 0.25 * sin(uFlow * 2.0 + aAt.w * 40.0), y, aAt.z); vQ = position.xy; vP = p; vec4 m = viewMatrix * vec4(p, 1.0); m.xy += position.xy * (0.05 + 0.20 * aAt.w * aAt.w * aAt.w); gl_Position = projectionMatrix * m; }", `varying vec2 vQ; varying vec3 vP; ${AIR}${DEEP} void main() { float d = length(vQ); if (d > 1.0) discard; float rim = smoothstep(0.5, 0.95, d); vec3 c = murk(0.0, vec3(0, 1, 0)) * (0.8 + 1.8 * smoothstep(-0.2, 0.9, vQ.y) * rim) + uGlow * smoothstep(0.32, 0.05, length(vQ - vec2(-0.32, 0.42))) * 1.1; float a = 0.10 + 0.65 * rim + smoothstep(0.32, 0.05, length(vQ - vec2(-0.32, 0.42))); a *= smoothstep(0.6, 2.5, length(uEye - vP)); gl_FragColor = vec4(show(deep(c, vP)).rgb * a, a) * (1.0 - uFade); }`, nu, glow))); bubbles.renderOrder = 10;
  /* the bench at night, the lamp, and the four soft walls of the silicone mould */
  const back4 = still(new THREE.Mesh(quad, mat(PASS, behind, { ...nu, uRay: ray, tSoft: val(T.soft) }, { depthWrite: false }))); back4.renderOrder = 9;
  const bench = still(new THREE.Mesh(new THREE.PlaneGeometry(520, 230).rotateX(-Math.PI / 2).translate(0, TABLE, 0), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tBench, tBenchN; uniform float uPeel; ${AIR}${DEEP}${NIGHT} void main() { vec2 q = vP.zx * 0.0088 + 0.2; vec3 a = texture2D(tBench, q).rgb, m = texture2D(tBenchN, q).rgb; a *= a; vec2 s = (m.xy * 2.0 - 1.0) * 0.8; vec3 n = normalize(vec3(s.y, 1.0, -s.x)), v = normalize(uEye - vP); vec2 e = max(abs(vP.xz) - vec2(30.0, 20.0), 0.0); float o = length(e), ao = mix(0.12, 1.0, smoothstep(-2.0, 22.0, o)); vec3 l = normalize(uLamp - vP); float block = smoothstep(0.0, 7.0, o + step(0.0, vP.x) * 6.0); vec3 c = a * (dome(n) * ao + lampOn(vP, n) * mix(0.06, 1.0, block)) * 1.5; c += a * uGlow * vec3(0.05, 0.42, 0.46) * exp(-o * 0.085) * 1.5 * uNight; vec3 r = reflect(-v, n); float f = fresnel(dot(n, v), 0.035) * (1.15 - m.z); c += air(r, 4.0) * f * ao; vec2 h = (LO.xz * sign(-r.xz) * -1.0 - vP.xz); c += uGlow * vec3(0.03, 0.34, 0.38) * f * 2.2 * exp(-o * 0.10); gl_FragColor = show(c); }`, { ...nu, tBench: val(T.bench), tBenchN: val(T.benchN) }))); bench.renderOrder = 3;
  const lampG = open(kit.lamp, 1 / 30000), lampM4 = new THREE.Matrix4(), lamp = still(new THREE.Mesh(lampG, mat(`varying vec2 vU; ${PLAIN.replace("void main() {", "void main() { vU = uv;")}`, `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D tLamp; ${AIR}${DEEP}${NIGHT} void main() { vec3 a = texture2D(tLamp, vU).rgb; a *= a; vec3 n = normalize(vN), v = normalize(uEye - vP); float near = length(vP - uLamp), in_ = smoothstep(16.0, 5.0, near); if (dot(n, v) < 0.0) n = -n; vec3 c = a * (dome(n) + uGlow * vec3(0.03, 0.22, 0.24) * max(0.0, 0.4 - n.x) * uNight * 0.6 + vec3(1.0, 0.7, 0.4) * uNight * (0.10 * max(0.0, -n.y) + max(0.0, dot(n, normalize(uLamp - vP))) * in_ * 3.0)); float white = smoothstep(0.35, 0.6, min(a.r, min(a.g, a.b))); c += vec3(1.0, 0.78, 0.48) * uNight * white * in_ * 7.0; c += air(reflect(-v, n), 2.5) * fresnel(dot(n, v), 0.045); gl_FragColor = show(c); }`, { ...nu, tLamp: val(T.lamp) }, { side: THREE.DoubleSide })));
  const wallG = (w: number) => { const g = new THREE.BoxGeometry(w, 26.5, 2.6, 24, 14, 2).translate(0, 13.25, 1.3); return g; };
  const wallM = (uPeel: THREE.IUniform) => mat(`uniform float uPeel; varying vec3 vP, vN, vL; void main() { float a = uPeel * 1.55, y = position.y, bend = a * (0.55 + 0.45 * min(1.0, y / 9.0)), L = 9.0, k = min(y, L), up = y - k; vec3 p = position; float th = bend * k / L; vec2 c = th > 0.001 ? vec2((1.0 - cos(th)) * k / th, sin(th) * k / th) : vec2(0.0, k); c += vec2(sin(th), cos(th)) * up; vec2 o = vec2(cos(th), -sin(th)) * p.z; p = vec3(p.x, c.y + o.y, c.x + o.x); p.y = max(p.y, 0.05 + position.z * 0.0); vec3 n = vec3(normal.x, normal.y * cos(th) - normal.z * sin(th), normal.y * sin(th) + normal.z * cos(th)); vL = position; vP = (modelMatrix * vec4(p, 1.0)).xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, `varying vec3 vP, vN, vL; ${AIR}${DEEP}${NIGHT} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); vec3 a = vec3(0.86, 0.20, 0.30); vec3 l = uLamp - vP; float d = length(l); l /= d; float wrap = max(0.0, (dot(n, l) + 0.55) / 1.55); vec3 c = a * (dome(n) * 0.9 + vec3(1.0, 0.70, 0.40) * uNight * wrap * 9000.0 / (d * d + 700.0) * smoothstep(0.30, 0.75, dot(-l, normalize(vec3(-0.40, -0.90, 0.10)))) * 0.85 + uGlow * vec3(0.10, 0.30, 0.32) * exp(-max(0.0, length(max(abs(vP.xz) - vec2(30.0, 20.0), 0.0))) * 0.08) * 0.8); c += vec3(0.5, 0.05, 0.08) * uNight * 0.05; c += air(reflect(-v, n), 4.0) * fresnel(dot(n, v), 0.04) * 0.6 + vec3(1.0, 0.75, 0.45) * uNight * shine(n, v, l, 0.42) * 0.8; gl_FragColor = show(c); }`, { ...nu, uPeel });
  const peel = [val(0), val(0)], walls = [[0, BLOCK.z, 0, 60], [0, -BLOCK.z, 180, 60], [BLOCK.x, 0, 90, 40], [-BLOCK.x, 0, -90, 40]].map(([x, z, a, w], i) => { const m = still(new THREE.Mesh(wallG(w), wallM(peel[i ? 1 : 0]))); m.matrix.makeTranslation(x, TABLE, z).multiply(new THREE.Matrix4().makeRotationY(a * RAD)); m.matrixWorldNeedsUpdate = true; m.renderOrder = 2; return m; });
  const plinth = still(new THREE.Mesh(new THREE.BoxGeometry(60.02, 1.2, 40.02).translate(0, TABLE + 0.6, 0), mat(PLAIN, `varying vec3 vP, vN; ${AIR}${DEEP} void main() { gl_FragColor = show(uGlow * vec3(0.004, 0.05, 0.08)); }`, nu)));
  const shell4 = still(new THREE.Mesh(B.shell, shellM)), rest4 = still(new THREE.Mesh(B.rest, restM));
  const S4 = 128; { const size = 92; lampM4.makeTranslation(44, TABLE, -8).multiply(new THREE.Matrix4().makeRotationY(101 * RAD)).multiply(new THREE.Matrix4().makeScale(size, size, size)); lamp.matrix.copy(lampM4); lamp.matrixWorldNeedsUpdate = true; }
  fourth.add(shell4, rest4, bed, inner, bench, lamp, ...walls, plinth, back4, bubbles, roof, faces);
  return { peel, inner, roof, bed, eye, one, first, second, third, fourth, mirrorS, mirror, shop, hu, nu, uLevel, uCup, T, all, ray: ray.value, turn: turn.value, pot, lamp, walls, bench, back4, faces, plinth, stand, cloth, rest, uLift: (ground.material as THREE.ShaderMaterial).uniforms.uLift, uRes: (water.material as THREE.ShaderMaterial).uniforms.uRes.value as THREE.Vector2, last: -1, flow: 0, S4, YAW };
}

const aim = new V3(), up = new V3(0, 1, 0), ex = new V3(), ey = new V3(), M = new THREE.Matrix4();
const dir = (v: THREE.Vector3, az: number, el: number) => v.set(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD));
/** The cloth stretch: from a hand's width above the threads back to the whole boat, upside down on its trestles, then turned over. */
const SPOT = (() => { const a = hull(0.60, 0.40, -1), b = hull(0.601, 0.40, -1), c = hull(0.60, 0.41, -1), n = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new V3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); if (n.y > 0) n.negate(); return { p: new V3(a[0], 11 - a[1], -a[2]), n: new V3(n.x, -n.y, -n.z) }; })();
const CLOTH = (() => { const { p, n } = SPOT, at = (d: number, sx: number) => [p.x + n.x * d + sx, p.y + n.y * d, p.z + n.z * d]; return [
  [0.24, ...at(0.62, -0.25), p.x + 0.05, p.y, p.z, 32], [0.275, ...at(0.8, 0.15), p.x + 0.3, p.y, p.z, 32], [0.325, ...at(3.4, -2.2), p.x + 0.4, p.y - 0.2, p.z - 0.5, 34],
  [0.375, -26, 19, 41, 0, 9.4, 0, 36], [0.43, -33, 21, 40, 0, 11, 0, 38], [0.49, -36, 23, 38, 1, 13, 0, 38]] as number[][]; })();

/** Sets everything for one place on the scroll and draws it. */
export function act(F: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, hgt: number, sx: number, sy: number) {
  const { eye, one, hu } = F, K = p < AT.cloth ? CAM : p < AT.lake ? CLOTH : p < AT.under ? LAKE : SEA, v = (c: number) => along(K, p, c), tall = w / hgt < 1;
  const sway = p < AT.cloth ? 0.14 * (1 - part(p, 0.03, 0.1)) + 0.02 : p < AT.lake ? 0.03 + 1.2 * part(p, 0.31, 0.375) : p < AT.under ? 0.8 : 0.5 + 2.2 * part(p, 0.82, 0.92);
  eye.position.set(v(1), v(2), v(3)); aim.set(v(4), v(5), v(6)); const wideK = p < 0.09 ? 1.45 : p < 0.33 ? 1.2 : p < AT.under ? 1.7 : p < 0.8 ? 1.25 : mix(1.25, 1.95, part(p, 0.8, 0.9)); eye.fov = Math.min(100, v(7) * (tall ? wideK : 1)); eye.aspect = w / hgt; eye.near = p < AT.cloth ? 0.02 : p < 0.33 ? 0.05 : p < AT.under ? 0.4 : 0.2; eye.far = p < AT.cloth ? 60 : p > AT.lake && p < AT.under ? 4000 : 420; eye.up.copy(up); eye.lookAt(aim); eye.updateMatrix();
  ex.setFromMatrixColumn(eye.matrix, 0); ey.setFromMatrixColumn(eye.matrix, 1); eye.position.addScaledVector(ex, sx * sway).addScaledVector(ey, -sy * sway * 0.6); eye.lookAt(aim); eye.updateMatrixWorld(true); eye.updateProjectionMatrix();
  // the thing to look at stands beside the words on wide screens and under them on tall ones
  const aside = p < AT.cloth ? 1 - part(p, 0.04, 0.085) : p > 0.8 ? part(p, 0.86, 0.95) * 0.75 : 0; if (!tall) eye.projectionMatrix.elements[8] -= 0.40 * aside; else eye.projectionMatrix.elements[9] += 0.34 * aside;
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); one.uEye.value.copy(eye.position); one.uTime.value = time; F.ray.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert();
  // the lake has its own clock, which runs down and stops when the resin sets
  const dt = F.last < 0 ? 0 : Math.min(0.05, Math.max(0, time - F.last)); F.last = time; F.flow += dt * (1 - part(p, AT.stop - 0.045, AT.stop)); one.uFlow.value = F.flow;
  const cut = (at: number, a: number, b: number) => (p < at ? part(p, at - a, at - 0.001) : 1 - part(p, at, at + b)), v1 = cut(AT.cloth, 0.016, 0.018), v2 = cut(AT.lake, 0.022, 0.028), v3 = cut(AT.under, 0.006, 0.014);
  one.uFade.value = Math.max(v1, v2, v3); if (v3 >= v1 && v3 >= v2) one.uVeil.value.set(0.42, 0.72, 0.72); else if (v2 > v1) one.uVeil.value.set(1, 0.93, 0.80); else one.uVeil.value.set(0.95, 0.97, 0.97);
  gl.autoClear = false; gl.clear();
  const day = (o: typeof F.shop, yaw: number, gain: number) => { o.tAir.value = F.T.shop; o.uYaw.value = yaw * RAD; o.uAir.value.setScalar(gain); dir(o.uSun.value, -24 - yaw, 48); o.uSunC.value.set(1, 0.99, 0.96).multiplyScalar(gain * 2.1); };
  if (p < AT.cloth) {
    day(F.shop, 0, 0.92); F.uCup.value = 1; F.uLevel.value = mix(-0.20, LOW, part(p, 0.03, 0.09)); gl.render(F.first, eye);
  } else if (p < AT.lake) {
    day(hu, 6, 1.0); const flip = part(p, 0.415, 0.475), lift = part(p, 0.40, 0.44); hu.uSea.value = 0; hu.uFlip.value = 1; hu.uCloth.value = Math.max(0.002, 1 - part(p, 0.36, 0.40)); hu.uTrim.value = mix(-24, 24, lin(p, 0.382, 0.41)); hu.uFront.value = p < 0.325 ? mix(SPOT.p.x - 0.75, SPOT.p.x + 1.1, lin(p, 0.245, 0.325) ** 1.2) : mix(SPOT.p.x + 1.1, 26, part(p, 0.325, 0.38) ** 1.3); hu.uRag.value = part(p, 0.32, 0.35);
    F.turn.makeRotationX(Math.PI * (1 - flip)).premultiply(M.makeTranslation(0, 11 + 5.5 * lift - 0.5 * flip, 0)); F.uLift.value = 40 * lift; F.cloth.visible = p < 0.412; F.rest.visible = p > 0.41; gl.render(F.second, eye);
  } else {
    const on = part(p, AT.night, AT.night + 0.035), dusk = 1 - part(p, AT.stop + 0.004, AT.night - 0.004), bob = F.flow, sea = p < AT.under; hu.uSea.value = 1; hu.uCloth.value = 0; hu.uTrim.value = 99; hu.uFlip.value = 1; hu.uOpen.value = p < 0.773 ? 1 : 0; { const o = part(p, 0.785, 0.82); hu.uThick.value = mix(0.040, 0.034, o); hu.uBeam.value = (sea ? 0 : 1 - 0.75 * o) * (p < AT.night ? dusk : on); }
    F.turn.makeRotationX(0.022 * Math.sin(bob * 0.9)).multiply(M.makeRotationZ(0.012 * Math.sin(bob * 0.7 + 1))).premultiply(M.makeTranslation(0, 0.08 * Math.sin(bob * 1.1), 0));
    if (p < AT.night) { hu.tAir.value = F.T.lakeenv; hu.uYaw.value = F.YAW * RAD; hu.uAir.value.set(1, 1, 1).multiplyScalar(0.33 * (sea ? 1 : dusk)); dir(hu.uSun.value, 36 - F.YAW, 7); hu.uSunC.value.set(1.0, 0.62, 0.30).multiplyScalar(2.6 * (sea ? 1 : dusk)); hu.uGlow.value.setScalar(0.03 + 0.95 * dusk); }
    else { hu.tAir.value = F.T.shop; hu.uYaw.value = 20 * RAD; hu.uAir.value.set(0.55, 0.75, 1).multiplyScalar(0.085 * on); hu.uSun.value.copy(F.nu.uLamp.value).normalize(); hu.uSunC.value.set(1, 0.72, 0.42).multiplyScalar(5.5 * on); hu.uGlow.value.set(1, 1, 1).multiplyScalar(0.04 + 1.0 * on); }
    if (sea) {
      // the boat upside down, for the water to mirror
      const was = gl.getRenderTarget(), fade = one.uFade.value; one.uFade.value = 0; hu.uFlip.value = -1; gl.setRenderTarget(F.mirror); gl.setClearAlpha(0); gl.clear(); gl.render(F.mirrorS, eye); gl.setClearAlpha(1); gl.setRenderTarget(was); hu.uFlip.value = 1; one.uFade.value = fade; gl.getDrawingBufferSize(F.uRes); if (was) F.uRes.set(was.width, was.height); gl.render(F.third, eye);
    } else {
      const out = p > 0.773; for (const m of [F.inner, F.roof]) { if (out) m.matrix.identity(); else m.matrix.makeScale(6, m === F.inner ? 3 : 1, 6); m.matrixWorldNeedsUpdate = true; } F.bed.visible = out; F.nu.uNight.value = on; F.nu.uLamp.value.set(22, 44.5, -4); F.peel[0].value = part(p, 0.755, 0.782); F.peel[1].value = part(p, 0.785, 0.865); for (const m of [F.lamp, F.bench, F.plinth, F.back4, F.faces, ...F.walls]) m.visible = out; gl.render(F.fourth, eye);
    }
  }
}
