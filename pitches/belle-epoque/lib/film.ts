import * as THREE from "three";
import { AIR, BASE, BUMP, SOFT, TORN } from "./glsl";
import { ROWS, fold, straight } from "./dough";

/* One film, and in it time runs backwards. A croissant on the counter is torn in two and the camera flies through the honeycomb
   inside. Then it is four in the morning: the dough unfolds, 27 layers of butter become one block. The dough turns to flour, the
   flour to mist over a wheat field. The sun of that field is the morning light on the full counter, where the page began. */
const PICS = ["croissant", "croissant_n", "cake", "cake_n", "carrot", "carrot_n", "marble", "bench", "bench_n", "flour", "flour_n", "flourmac", "flourmac_n", "light", "shade", "cafe", "cafesoft", "field", "fieldenv", "ears", "row1", "row2"] as const;
const MESHES = ["croissant", "row", "cake", "carrot", "crumb_left", "crumb_right"] as const;
type Pic = (typeof PICS)[number]; type Body = (typeof MESHES)[number];
export async function load() {
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const body = async (f: string) => new Response((await fetch(`/set/${f}.bin`)).body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [m, p] = await Promise.all([Promise.all(MESHES.map(body)), Promise.all(PICS.map(picture))]);
  return { body: Object.fromEntries(MESHES.map((f, i) => [f, m[i]])) as Record<Body, ArrayBuffer>, pic: Object.fromEntries(PICS.map((f, i) => [f, p[i]])) as Record<Pic, ImageBitmap> };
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
export const AT = { dough: 0.335, field: 0.665, back: 0.9 };
/** How often the dough has been opened at a place on the scroll: 0 is the finished block, 3 is one slab of butter in its dough. */
const opened = (p: number) => { const K = [[0.355, 0], [0.425, 0.5], [0.455, 1], [0.495, 1.5], [0.515, 2], [0.545, 2.5], [0.56, 3]]; return p <= K[0][0] ? 0 : p >= 0.56 ? 3 : along(K, p, 1); };
/** Butter layers to be seen at a place on the scroll. */
export const layers = (p: number) => 27 / 3 ** Math.floor(opened(p) + 0.5);

/* The way through the croissant: its middle every half centimetre, from the cut to the tip. */
const CY = [-0.83, -0.8, -0.73, -0.63, -0.52, -0.39, -0.26, -0.13, -0.03, 0.04, 0.11, 0.22, 0.35, 0.49, 0.62, 0.76, 0.92], CZ = [2.93, 2.94, 2.94, 2.91, 2.87, 2.84, 2.82, 2.81, 2.76, 2.69, 2.61, 2.56, 2.54, 2.51, 2.45, 2.36, 2.25];
function inside(d: number): [number, number, number] {
  const i = Math.min(15, Math.max(0, Math.floor(d * 2))), f = Math.max(0, d * 2) - i, k = Math.min(1, Math.max(0, d * 0.4 + 0.16));
  return [-0.6 + d, mix(CZ[i], CZ[i + 1], f) + 0.18 * Math.sin(d * 1.3 + 1) * k, -(mix(CY[i], CY[i + 1], f) + 0.35 * Math.sin(d * 0.9) * k)];
}
/* place on the scroll, camera x y z, looks at x y z, lens */
const OPEN = [
  [0, -7, 8.6, 33, 0.3, 2.6, 0, 27],
  [0.025, -7, 8.6, 33, 0.3, 2.6, 0, 27],
  [0.085, -15, 7.2, 17, -1.2, 2.6, 0, 34],
  [0.125, -8.6, 4.2, 5.2, 0.6, 2.9, 0.6, 44],
  ...Array.from({ length: 13 }, (_, i) => { const d = -0.9 + i * 0.6, a = inside(d), b = inside(d + 1); return [0.155 + i * 0.0145, a[0], a[1], a[2], b[0], b[1], b[2], 74]; }),
];
const DOUGH = [
  [0.335, -4.4, 2.7, 15.6, -1.4, 1.75, 10, 30],
  [0.36, -3.2, 3.4, 18.5, 0.2, 1.7, 10, 32],
  [0.4, -15, 17, 46, 0.5, 1, 0, 32],
  [0.46, -8, 21, 47, 0.5, 1, 0, 32],
  [0.52, 6, 19, 46, 0, 1, 0, 32],
  [0.565, 5, 14, 38, 0.6, 1.4, 0, 32],
  [0.61, -2, 17, 34, 0.4, 1, 0, 32],
  [0.645, -1, 8, 13, 0, 1, 1, 38],
  [0.665, -0.5, 4, 5, 0, 1, 0, 44],
];
const FIELD = [
  [0.665, 0, 78, 20, 6, 76, -300, 46],
  [0.72, 4, 80, -90, 10, 78, -500, 44],
  [0.79, 0, 86, -240, -10, 84, -700, 42],
  [0.86, 0, 150, -380, 0, 138, -1500, 44],
  [0.9, 0, 175, -470, 0, 215, -1600, 42],
];
const BACK = [
  [0.9, -20, 13, 26, 3, 5, -10, 34],
  [0.965, -9, 33, 47, 1, 0.5, -7, 38],
  [1, -8, 34, 48, 1, 0.5, -7, 38],
];

const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
const PLAIN = "varying vec3 vP, vN; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }";
const still = <M extends THREE.Mesh>(m: M) => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

/** A scan with its light: head, places, directions, one or two lights, place in the picture, corners. Written by web.py. */
function open(b: ArrayBuffer) {
  const h = new DataView(b), n = h.getUint32(0, true), t = h.getUint32(4, true) * 3, c = h.getUint32(8, true), uv = h.getUint32(12, true), lo = [16, 20, 24].map((o) => h.getFloat32(o, true)), s = h.getFloat32(28, true), g = new THREE.BufferGeometry(); let o = 32;
  const q = new Uint16Array(b, o, n * 4), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = lo[k] + (q[i * 4 + k] / 65535) * s; o += n * 8;
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(b, o, n * 4), 4, true)); o += n * 4;
  for (let k = 0; k < c; k++) { g.setAttribute(k ? "aB" : "aA", new THREE.BufferAttribute(new Uint8Array(b, o, n * 4), 4, true)); o += n * 4; }
  if (uv) { g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(b, o, n * 2), 2, true)); o += n * 4; }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, t), 1)); return g;
}

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const sharp = gl.capabilities.getMaxAnisotropy(), all: THREE.Texture[] = [];
  const tex = (f: Pic, o: { wrap?: boolean; aniso?: boolean; pano?: boolean } = {}) => {
    const t = new THREE.Texture(kit.pic[f]); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.pano) t.wrapS = THREE.RepeatWrapping; if (o.aniso) t.anisotropy = Math.min(8, sharp); t.needsUpdate = true; all.push(t); return t;
  };
  const skin = { aniso: true }, tile = { wrap: true, aniso: true }, pano = { pano: true };
  const T = { croissant: tex("croissant", skin), croissantN: tex("croissant_n", skin), cake: tex("cake", skin), cakeN: tex("cake_n", skin), carrot: tex("carrot", skin), carrotN: tex("carrot_n", skin), marble: tex("marble", tile), bench: tex("bench", tile), benchN: tex("bench_n", tile), flour: tex("flour", tile), flourN: tex("flour_n", tile), mac: tex("flourmac", tile), macN: tex("flourmac_n", tile), light: tex("light"), shade: tex("shade"), cafe: tex("cafe", pano), cafesoft: tex("cafesoft", pano), field: tex("field", pano), fieldenv: tex("fieldenv", pano), ears: tex("ears"), row1: tex("row1", pano), row2: tex("row2", pano) };
  const eye = new THREE.PerspectiveCamera(30, 1, 0.02, 400), one = { uEye: val(new V3()), uFade: val(0), uVeil: val(new V3(1, 1, 1)), uTime: val(0) }, ray = val(new THREE.Matrix4());
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ vertexShader: "uniform vec3 uEye; uniform float uTime;\n" + vertexShader, fragmentShader: BASE + fragmentShader, uniforms: { ...one, ...uniforms }, side: THREE.FrontSide, ...o });
  const quad = new THREE.PlaneGeometry(2, 2), over: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const air = (t: THREE.Texture, yaw: number, gain: number) => ({ tAir: val(t), uYaw: val(yaw * RAD), uAir: val(new V3(gain, gain, gain)), uSun: val(new V3(0, 1, 0)), uSunC: val(new V3(1, 1, 1)) });

  /* ---------- 1. the counter in the morning ---------- */
  const first = new THREE.Scene(), day = air(T.cafe, 28, 1); day.uSun.value.set(-0.62, 0.5, -0.6).normalize(); day.uSunC.value.set(1, 0.8, 0.55).multiplyScalar(7);
  const uR = val(new THREE.Matrix4()), uL = val(new THREE.Matrix4()), uIn = val(0);
  const back = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform sampler2D tSoft; uniform float uIn; ${AIR}${SOFT} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c = soft(tSoft, ball(d)); c = c * c * 8.0 * vec3(0.52, 0.42, 0.33) * uAir * mix(0.55, 1.0, smoothstep(0.5, -0.5, d.x)); gl_FragColor = show(mix(c, vec3(0.62, 0.30, 0.09), uIn)); }`, { ...day, uIn, uRay: ray, tSoft: val(T.cafesoft) }, { depthWrite: false }))); back.renderOrder = 9;
  const slab = still(new THREE.Mesh(new THREE.PlaneGeometry(150, 90).rotateX(-Math.PI / 2).translate(0, 0, -12), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tMarble, tLight, tShade, tSoft; uniform mat4 uR, uL; ${AIR}${SOFT}
    float half_(mat4 m, bool left) { vec2 q = (m * vec4(vP, 1.0)).xz; vec2 u = vec2((q.x + 75.0) / 150.0, (q.y + 57.0) / 90.0); vec2 s = texture2D(tShade, u).rg; return min(1.0, (left ? s.g : s.r) * 1.2); }
    void main() { vec2 u = vec2((vP.x + 75.0) / 150.0, (vP.z + 57.0) / 90.0); vec3 l = texture2D(tLight, u).rgb; l = l * l * 4.0; l *= half_(uR, false) * half_(uL, true); vec3 a = texture2D(tMarble, vP.xz * 0.0105 + vec2(0.31, 0.42)).rgb; a *= a; a *= vec3(0.98, 0.95, 0.91);
      vec3 v = normalize(uEye - vP), r = reflect(-v, vec3(0, 1, 0)), c = a * l * 0.62; vec3 m = soft(tSoft, ball(r)); c += m * m * 8.0 * vec3(0.55, 0.47, 0.40) * fresnel(v.y, 0.04) * 0.8; gl_FragColor = show(c); }`, { ...day, tMarble: val(T.marble), tLight: val(T.light), tShade: val(T.shade), tSoft: val(T.cafesoft), uR, uL }))); slab.renderOrder = 0;
  /* scans: the light was worked out once and lies in their points */
  const SCAN = `attribute vec4 aA; uniform float uFlip; varying vec3 vP, vN, vL, vO; varying vec2 vU; void main() { vO = position; vec4 p = modelMatrix * vec4(position, 1.0); p.y *= uFlip; vP = p.xyz; vN = mat3(modelMatrix) * normal; vN.y *= uFlip; vL = aA.rgb * aA.rgb * 4.0; vU = uv; gl_Position = projectionMatrix * viewMatrix * p; }`.replace("attribute vec4 aA;", "attribute vec4 aA;");
  const scanF = `varying vec3 vP, vN, vL, vO; varying vec2 vU; uniform sampler2D tSkin, tSkinN; uniform float uSide, uRough, uFlip, uWarm, uIn; ${AIR}${BUMP}${TORN}
    void main() { if (uSide * torn(vO) < 0.0) discard; vec3 a = texture2D(tSkin, vU).rgb, m = texture2D(tSkinN, vU).rgb; a *= a; vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.0) n = -n; n = bump(n, vP, vU, m.xy * 2.0 - 1.0, 0.9); float r = clamp(m.z * uRough, 0.18, 1.0), lit = smoothstep(0.55, 1.6, dot(vL, vec3(0.3, 0.6, 0.1)));
      vec3 c = a * vL * uWarm * mix(vec3(1.0), 0.65 + 0.35 * vec3(dot(n, normalize(vN)) * 1.0), 1.0); c *= 1.0 + 0.55 * (dot(n, uSun) - dot(normalize(vN), uSun)) * lit; c += uSunC * shine(n, v, uSun, r) * lit * 0.30; c += air(reflect(-v, n), 2.0 + r * 5.0) * vec3(0.8, 0.68, 0.55) * fresnel(max(dot(n, v), 0.0), 0.04) * (1.0 - r * 0.7) * clamp(dot(vL, vec3(0.5)), 0.25, 1.0); if (uSide != 0.0 && !gl_FrontFacing) c = max(c, vec3(0.30, 0.15, 0.05)); c = mix(c, vec3(1.0, 0.60, 0.24) * 0.9, uIn * 0.9); gl_FragColor = show(c);
      if (uFlip < 0.0) { float k = fresnel(abs(v.y), 0.05) * 0.8 * exp(vP.y * 0.35); gl_FragColor = vec4(gl_FragColor.rgb * k, k); } }`;
  const look = (a: THREE.Texture, b: THREE.Texture, rough: number, warm: number, side = 0) => ({ ...day, tSkin: val(a), tSkinN: val(b), uRough: val(rough), uSide: val(side), uFlip: val(1), uWarm: val(warm), uIn: side ? uIn : val(0) });
  const G = { croissant: open(kit.body.croissant), row: open(kit.body.row), cake: open(kit.body.cake), carrot: open(kit.body.carrot), left: open(kit.body.crumb_left), right: open(kit.body.crumb_right) };
  const place = (g: THREE.BufferGeometry, u: ReturnType<typeof look>, m = new THREE.Matrix4(), mirrored = true) => {
    const a = still(new THREE.Mesh(g, mat(SCAN, scanF, u, { side: THREE.DoubleSide }))); a.matrix.copy(m); a.renderOrder = 3; first.add(a);
    if (mirrored) { const b = still(new THREE.Mesh(g, mat(SCAN, scanF, { ...u, uFlip: val(-1) }, { ...over, transparent: false, side: THREE.BackSide, depthFunc: THREE.GreaterDepth }))); b.matrix = a.matrix; b.renderOrder = 1; first.add(b); }
    return a;
  };
  const at = (x: number, z: number, a: number) => new THREE.Matrix4().makeRotationY(a).setPosition(x, 0, z);
  const whole = place(G.croissant, look(T.croissant, T.croissantN, 0.75, 0.78)), halfR = place(G.croissant, look(T.croissant, T.croissantN, 0.75, 0.78, 1)), halfL = place(G.croissant, look(T.croissant, T.croissantN, 0.75, 0.78, -1));
  place(G.cake, look(T.cake, T.cakeN, 0.7, 0.85), at(17, -17, 0.3)); place(G.carrot, look(T.carrot, T.carrotN, 1, 0.85), at(-19, -25, 1.1));
  const rows = [[33, -9, 1.301], [33, 10.5, 1.348], [33, 30, 1.526], [42.2, -7, 1.457], [42.2, 12.5, 1.304], [42.2, 32, 1.41], [51.4, -9, 1.425], [51.4, 10.5, 1.324], [51.4, 30, 1.505], [-34, -2, 1.589], [-34, 18, 1.676], [-43.5, -2, 1.716], [-43.5, 18, 1.689]];
  const pile = new THREE.InstancedMesh(G.row, mat(SCAN.replace("modelMatrix * vec4(position, 1.0)", "instanceMatrix * vec4(position, 1.0)").replace("mat3(modelMatrix)", "mat3(instanceMatrix)"), scanF, look(T.croissant, T.croissantN, 0.75, 0.78), { side: THREE.DoubleSide }), rows.length); rows.forEach(([x, y, a], i) => pile.setMatrixAt(i, at(x, -y, a))); pile.frustumCulled = false; pile.renderOrder = 3; first.add(pile);
  /* the honeycomb: light from the window (A) and through the crust (B) */
  const crumbU = { ...day, uIn, tGrain: val(T.macN) }, crumbM = mat(`attribute vec4 aA, aB; varying vec3 vP, vN, vA, vB, vO; varying float vK; void main() { vO = position; vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; vA = aA.rgb * aA.rgb * 4.0; vB = aB.rgb * aB.rgb * 4.0; vK = aA.a * 2.6; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vN, vA, vB, vO; varying float vK; uniform float uIn; uniform sampler2D tGrain; ${AIR} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 n = normalize(vN); if (dot(n, v) < 0.0) n = -n; vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; vec3 q = vO * 0.55; vec3 g = texture2D(tGrain, q.yz).rgb * w.x + texture2D(tGrain, q.xz).rgb * w.y + texture2D(tGrain, q.xy).rgb * w.z; n = normalize(n + (vec3(g.x, g.y, g.x) - 0.5) * 0.7);
      vec3 c = mix(vA * 0.95, pow(vB, vec3(1.35)) * vec3(0.82, 0.80, 0.78), uIn) * (0.50 + 0.95 * g.z); float l = dot(c, vec3(0.3, 0.6, 0.1)); vec3 h = normalize(vec3(0.5, 0.7, 0.3)); c += vec3(1.0, 0.80, 0.5) * pow(max(0.0, dot(reflect(-v, n), h)), 22.0) * 0.30 * smoothstep(0.05, 0.5, l); c += vec3(1.0, 0.72, 0.36) * fresnel(max(0.0, dot(n, v)), 0.03) * l * 0.6;
      float fog = 1.0 - exp(-max(0.0, far - 0.6) * 0.20 * uIn); c = mix(c, vec3(1.0, 0.60, 0.24) * 0.95, fog); c *= mix(1.0, smoothstep(0.03, 0.35, far), uIn * 0.75); gl_FragColor = show(c); }`, crumbU, { side: THREE.DoubleSide });
  const crumbR = still(new THREE.Mesh(G.right, crumbM)), crumbL = still(new THREE.Mesh(G.left, crumbM)); crumbR.matrix = halfR.matrix; crumbL.matrix = halfL.matrix; crumbR.renderOrder = crumbL.renderOrder = 2; first.add(back, slab, crumbR, crumbL);

  /* ---------- 2. four in the morning: the dough ---------- */
  const second = new THREE.Scene(), casts = new THREE.Scene(), night = air(T.cafe, 28, 0.035); night.uAir.value.set(0.026, 0.034, 0.05); const lampP = new V3(-34, 40, -30), sunCam = new THREE.PerspectiveCamera(62, 1, 8, 140); sunCam.position.copy(lampP); sunCam.lookAt(2, 0, 2); sunCam.updateMatrixWorld(true);
  const map = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), lampU = { ...night, uLamp: val(lampP), uFrom: val(new THREE.Matrix4().multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse)), tMap: val(map.texture) };
  const LAMP = `uniform vec3 uLamp; uniform mat4 uFrom; uniform highp sampler2D tMap;
    float open_(vec3 p, vec3 n) { vec4 h = uFrom * vec4(p + n * 0.12, 1.0); vec2 u = h.xy / h.w * 0.5 + 0.5; float d = (length(p - uLamp) - 0.30) / 140.0, a = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))), s = 0.0, near = 0.0, k = 0.0; for (int i = 0; i < 6; i++) { float t = a + float(i) * 2.4, r = sqrt((float(i) + 0.5) / 6.0) * 0.030; float m = texture2D(tMap, u + r * vec2(cos(t), sin(t))).r; if (m < d - r * d * 1.3) { near += m; k += 1.0; } } if (k < 0.5) return 1.0; float w = clamp((d - near / k) / d * 0.16, 0.0012, 0.030); for (int i = 0; i < 14; i++) { float t = a + float(i) * 2.4, r = sqrt((float(i) + 0.5) / 14.0) * w; s += step(d - r * d * 1.3, texture2D(tMap, u + r * vec2(cos(t), sin(t))).r); } return s / 14.0; }
    vec3 lamp(vec3 p, vec3 n, float wrap) { vec3 l = uLamp - p; float d = length(l); l /= d; float cone = smoothstep(0.52, 0.86, dot(-l, normalize(vec3(0.60, -0.62, 0.50)))); return vec3(1.0, 0.77, 0.52) * 6300.0 / (d * d) * cone * max(0.0, (dot(n, l) + wrap) / (1.0 + wrap)); }
    vec3 dim(vec3 n) { return vec3(0.10, 0.125, 0.18) * (0.55 + 0.45 * n.y) + vec3(0.30, 0.235, 0.165) * max(0.0, dot(n, normalize(vec3(0.4, 0.15, 0.9)))); }`;
  const floor2 = still(new THREE.Mesh(new THREE.PlaneGeometry(400, 260).rotateX(-Math.PI / 2), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tBench, tBenchN, tFlour, tFlourN; uniform float uDust; ${AIR}${LAMP} void main() { vec2 wq = vP.zx * 0.0088 + 0.2; vec3 a = texture2D(tBench, wq).rgb, wm = texture2D(tBenchN, wq).rgb; a *= a; a = mix(vec3(dot(a, vec3(0.33))), a, 0.85) * 1.9; vec3 f = texture2D(tFlour, vP.xz * 0.055).rgb, m = texture2D(tFlourN, vP.xz * 0.055).rgb; float r = length(vP.xz * vec2(0.036, 0.062)), k = noise(vP.xz * 0.16) * 0.5 + noise(vP.xz * 0.5 + 7.0) * 0.3 + noise(vP.xz * 1.9) * 0.2, d = smoothstep(0.62, 0.30, abs(r - 0.35) + (k - 0.5) * 1.3 - uDust * 0.5) * (0.35 + 0.65 * m.z); vec3 n = normalize(vec3((m.x - 0.5) * d + (wm.y - 0.5) * 0.7 * (1.0 - d), 1.0, (0.5 - m.y) * d - (wm.x - 0.5) * 0.7 * (1.0 - d))), v = normalize(uEye - vP); a = mix(a, vec3(0.86, 0.82, 0.75), d * 0.85);
      float s = open_(vP, vec3(0, 1, 0)); vec3 c = a * (lamp(vP, n, 0.0) * s + dim(n)); vec3 l = normalize(uLamp - vP), z = reflect(-v, vec3(0, 1, 0)); c += vec3(1.0, 0.70, 0.40) * shine(n, v, l, 0.45) * 1.2 * s * (1.0 - d); gl_FragColor = show(c); }`, { ...lampU, tBench: val(T.bench), tBenchN: val(T.benchN), tFlour: val(T.flour), tFlourN: val(T.flourN), uDust: val(0) })));
  const dark = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform sampler2D tSoft; ${AIR}${SOFT} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c = soft(tSoft, ball(d)); gl_FragColor = show(c * c * 8.0 * uAir); }`, { ...night, uRay: ray, tSoft: val(T.cafesoft) }, { depthWrite: false }))); dark.renderOrder = 9;
  /* the strip of dough: rows along it, round it five faces; where it lies is worked out in dough.ts */
  const W = 10, stripG = (() => { const g = new THREE.BufferGeometry(), a: number[] = [], id: number[] = [], C = 13; const face = (f: (c: number) => [number, number, number], n: number) => { const b = a.length / 4; for (let r = 0; r < ROWS; r++) for (let c = 0; c < C; c++) { const [z, v] = f(c / (C - 1)); a.push(r, z, v, n); } for (let r = 1; r < ROWS; r++) for (let c = 1; c < C; c++) { const i = b + r * C + c; id.push(i - C - 1, i - 1, i - C, i - C, i - 1, i); } }; face((t) => [1 - 2 * t, 0.5, 0], 0); face((t) => [2 * t - 1, -0.5, 0], 1); face((t) => [1, t - 0.5, 0], 2); face((t) => [-1, 0.5 - t, 0], 3);
    for (const e of [0, 1]) { const b = a.length / 4; for (const [z, v] of [[-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5]]) a.push(e ? ROWS - 1 : 0, z, v, 4 + e); id.push(...(e ? [b, b + 2, b + 1, b, b + 3, b + 2] : [b, b + 1, b + 2, b, b + 2, b + 3])); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(a.flatMap((_, i) => (i % 4 ? [] : [a[i], a[i + 1], a[i + 2]])), 3)); g.setAttribute("aF", new THREE.Float32BufferAttribute(a.filter((_, i) => i % 4 === 3), 1)); g.setIndex(id); return g; })();
  const strip = `attribute float aF; uniform vec4 uLine[${ROWS}]; uniform float uWide, uHalf; varying vec3 vP, vN, vS; varying float vF; float wob(float x) { return sin(x) * 0.5 + sin(x * 2.3 + 1.0) * 0.3 + sin(x * 5.1 + 2.0) * 0.2; }
    vec3 put() { vec4 l = uLine[int(position.x + 0.5)]; vec2 t = vec2(cos(l.z), sin(l.z)), n = vec2(-t.y, t.x); float v = position.z, z = position.y, e = 1.0 - pow(abs(v) * 2.0, 4.0) * 0.10 * l.w; vS = vec3(position.x, z * uWide, v); vF = aF; vN = aF < 0.5 ? vec3(n, 0.0) : aF < 1.5 ? vec3(-n, 0.0) : aF < 2.5 ? vec3(0.0, 0.0, 1.0) : aF < 3.5 ? vec3(0.0, 0.0, -1.0) : aF < 4.5 ? vec3(-t, 0.0) : vec3(t, 0.0); if (aF > 1.5 && aF < 3.5) vN = normalize(vN + vec3(n * v * 1.1, 0.0));
      vec3 p = vec3(l.xy + n * v * l.w, z * uWide * e + z * abs(z) * uHalf * 0.22 * wob(position.x * 0.34 + z)); p.xy += n * step(0.0, v) * 0.05 * wob(position.x * 0.5 + z * 3.0); p.y = max(p.y, 0.02); return p; }`;
  const doughF = `varying vec3 vP, vN, vS; varying float vF; uniform float uCount, uMush, uFat; uniform sampler2D tFlour, tFlourN, tMac, tMacN; ${AIR}${LAMP}
    void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); float side = step(1.5, vF); vec2 q = side > 0.5 ? vec2(vP.x + vP.z * 0.7, vP.y) : vec2(vS.x * 0.42 + vP.z * 0.02, vS.y); vec3 m = texture2D(tFlourN, q * 0.11).rgb; float g = noise(q * 0.5) * 0.6 + noise(q * 1.7) * 0.4;
      vec3 dough = mix(vec3(0.76, 0.60, 0.38), vec3(0.84, 0.70, 0.48), g), butter = mix(vec3(0.88, 0.53, 0.10), vec3(0.96, 0.66, 0.20), noise(q * 0.8 + 3.0)); float y = vS.z + 0.5 + (noise(vec2(q.x * 0.55, vS.z * 3.0)) - 0.5) * 0.30 * uFat / max(uCount, 1.0), f = y * uCount, d = abs(fract(f) - 0.5) * 2.0, aa = fwidth(f) * 2.0 + 0.02, b = side * (1.0 - smoothstep(0.36 - aa, 0.36 + aa, d)); if (uFat > 1.5) b = 1.0;
      vec3 a = mix(dough, butter, b); float dust = (1.0 - side) * step(uFat, 1.5) * smoothstep(0.42, 0.72, noise(q * 0.33) * 0.55 + m.z * 0.55 + 0.05); a = mix(a, vec3(0.80, 0.74, 0.64), dust * 0.6); a = mix(a, vec3(0.94, 0.76, 0.40), (1.0 - side) * (1.0 - dust) * 0.22 * smoothstep(0.45, 0.8, noise(q * 0.21 + 9.0)));
      n = normalize(n + (m.x - 0.5) * 0.35 * vec3(1, 0, 0) * (1.0 - side) + (0.5 - m.y) * 0.35 * vec3(0, 0, 1) * (1.0 - side) + side * vec3(m.x - 0.5, m.y - 0.5, 0.0) * 0.5 + side * vec3(0.0, (fract(f) - 0.5) * (1.0 - b) * 0.8, 0.0) * smoothstep(0.5, 0.05, fwidth(f)));
      if (uMush > 0.0) { float w = smoothstep(0.0, 0.25, uMush * 1.5 - 0.25 - noise(vP.xz * 0.45) * 0.55 - length(vP.xz) * 0.03 - noise(vP.xz * 2.6) * 0.2); vec3 p = texture2D(tMac, vP.xz * 0.085).rgb, o = texture2D(tMacN, vP.xz * 0.085).rgb; a = mix(a, p * p * vec3(1.06, 1.0, 0.90) * 1.25, w); n = normalize(mix(n, normalize(vec3((o.x - 0.5) * 2.0, 1.0, (0.5 - o.y) * 2.0)), w * step(0.3, vN.y))); }
      float s = open_(vP, vN), top = smoothstep(-2.4, 0.0, vP.y - 3.6) * 0.0; vec3 l = lamp(vP, n, 0.28) * mix(0.10, 1.0, s) + dim(n); vec3 c = a * l; c += a * mix(vec3(0.20, 0.155, 0.10), a * vec3(0.52, 0.36, 0.16), b) * side; vec3 L = normalize(uLamp - vP); c += vec3(1.0, 0.72, 0.42) * shine(n, v, L, mix(0.55, 0.32, b)) * s * mix(0.5, 1.3, b); c += air(reflect(-v, n), 5.0) * fresnel(max(0.0, dot(n, v)), 0.04) * 0.6; gl_FragColor = show(c); }`;
  const doughU = (count: number, fat: number) => ({ ...lampU, uLine: val(Array.from({ length: ROWS }, () => new THREE.Vector4())), uWide: val(W), uHalf: val(1), uCount: val(count), uFat: val(fat), uMush: val(0), tFlour: val(T.flour), tFlourN: val(T.flourN), tMac: val(T.mac), tMacN: val(T.macN) });
  const DEPTH = "varying vec3 vP; uniform vec3 uLamp; void main() { gl_FragColor = vec4(length(vP - uLamp) / 140.0, 0.0, 0.0, 1.0); }", dU = doughU(9, 1), bU = doughU(1, 2); bU.uWide.value = W - 0.7; bU.uHalf.value = 0.3;
  const sheetV = `${strip} void main() { vP = put(); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, sheet = still(new THREE.Mesh(stripG, mat(sheetV, doughF, dU, { side: THREE.DoubleSide }))), butter = still(new THREE.Mesh(stripG, mat(sheetV, doughF, bU, { side: THREE.DoubleSide })));
  const shadowOf = (u: object) => still(new THREE.Mesh(stripG, new THREE.ShaderMaterial({ vertexShader: sheetV, fragmentShader: DEPTH, uniforms: { ...(u as Record<string, THREE.IUniform>) }, side: THREE.DoubleSide }))), sheetS = shadowOf(dU), butterS = shadowOf(bU);
  /* the rolling pin, turned from one piece of beech */
  const R = 2.7, turned = [[0, -22], [0.9, -22], [1.45, -21.5], [1.6, -20.4], [1.35, -19], [1.05, -17.6], [1.05, -16.6], [2.3, -16.5], [2.62, -16.3], [R, -15.9], [R, 15.9], [2.62, 16.3], [2.3, 16.5], [1.05, 16.6], [1.05, 17.6], [1.35, 19], [1.6, 20.4], [1.45, 21.5], [0.9, 22], [0, 22]].map(([a, b]) => new THREE.Vector2(a, b)), pinG = new THREE.LatheGeometry(turned, 48).rotateX(Math.PI / 2);
  const pinV = "varying vec3 vP, vN, vO; void main() { vO = position; vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }", pin = still(new THREE.Mesh(pinG, mat(pinV, `varying vec3 vP, vN, vO; uniform sampler2D tFlourN; ${AIR}${LAMP} void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); float w = atan(vO.y, vO.x), k = vO.x * 1.3 + 0.35 * noise(vec2(vO.z * 0.11, vO.y * 0.9)) + vO.y * 0.12, g = noise(vec2(k * 6.0, vO.z * 0.13)) * 0.6 + noise(vec2(k * 19.0, vO.z * 0.35)) * 0.4, fl = noise(vec2(w * 26.0, vO.z * 1.1)); vec3 a = mix(vec3(0.40, 0.205, 0.085), vec3(0.62, 0.37, 0.175), g) * (0.9 + 0.2 * smoothstep(0.72, 0.8, fl)); float d = smoothstep(0.55, 0.85, texture2D(tFlourN, vec2(w * 0.7, vO.z * 0.06)).b * 0.6 + noise(vec2(w * 2.0, vO.z * 0.4)) * 0.55); a = mix(a, vec3(0.88, 0.83, 0.75), d * 0.65 * step(abs(vO.z), 16.0));
    float s = open_(vP, n); vec3 l = normalize(uLamp - vP), c = a * (lamp(vP, n, 0.05) * s + dim(n)) + vec3(1.0, 0.7, 0.4) * shine(n, v, l, 0.42) * s * 1.3 * (1.0 - d); c += a * vec3(0.9, 0.55, 0.25) * 0.25 * max(0.0, -n.y) * exp(-max(0.0, vP.y) * 0.25); c += air(reflect(-v, n), 4.0) * fresnel(max(0.0, dot(n, v)), 0.04) * 1.5; gl_FragColor = show(c); }`, { ...lampU, tFlourN: val(T.flourN) }))), pinS = still(new THREE.Mesh(pinG, new THREE.ShaderMaterial({ vertexShader: PLAIN, fragmentShader: DEPTH, uniforms: { uLamp: val(lampP) } }))); pinS.matrix = pin.matrix;
  casts.add(sheetS, butterS, pinS); second.add(floor2, dark, sheet, butter, pin);
  /* flour in the air */
  const PUFFS = 46, puffG = new THREE.InstancedBufferGeometry(), seeds = new Float32Array(PUFFS * 4); for (let i = 0; i < PUFFS; i++) seeds.set([rnd(i, 1), rnd(i, 2), rnd(i, 3), rnd(i, 4)], i * 4);
  puffG.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); puffG.setIndex([0, 1, 2, 0, 2, 3]); puffG.setAttribute("aAt", new THREE.InstancedBufferAttribute(seeds, 4)); puffG.instanceCount = PUFFS;
  const uPuff = val(0), puffs = still(new THREE.Mesh(puffG, mat("attribute vec4 aAt; uniform float uPuff; varying vec2 vQ; varying vec4 vI; void main() { float u = max(0.0, uPuff * 1.5 - aAt.w * 0.5), a = aAt.x * 6.2832, r = sqrt(aAt.y) * 5.0 + u * 7.0 * aAt.y; vec3 p = vec3(cos(a) * r, 0.8 + (4.0 + 6.0 * aAt.z) * pow(u, 0.6) * step(0.001, u), sin(a) * r * 0.7); float s = (0.6 + 3.2 * aAt.z) * (0.3 + 2.4 * sqrt(u)); vQ = position.xy; vI = vec4(aAt.x * 40.0, aAt.y * 40.0, smoothstep(0.0, 0.12, u), aAt.z); vec4 m = viewMatrix * vec4(p, 1.0); m.xy += position.xy * s; gl_Position = projectionMatrix * m; }", "varying vec2 vQ; varying vec4 vI; void main() { float d = length(vQ), k = noise(vQ * 1.7 + vI.xy + uTime * 0.12) * 0.55 + noise(vQ * 4.1 + vI.yx - uTime * 0.1) * 0.3 + noise(vQ * 9.0 + vI.xy) * 0.15, a = smoothstep(1.0, 0.15, d + (k - 0.5) * 0.9) * vI.z * 0.62 * (0.4 + 0.9 * k); vec3 c = vec3(1.0, 0.86, 0.68) * (0.75 + 0.6 * smoothstep(0.7, -0.7, vQ.x - vQ.y)); gl_FragColor = vec4(show(c).rgb * a, a) ; }", { uPuff }, over))); puffs.renderOrder = 12; second.add(puffs);

  /* ---------- 3. the wheat field ---------- */
  const third = new THREE.Scene(), gold = air(T.fieldenv, 34, 1), uLow = val(new V3()), uMist = val(0); gold.uSun.value.set(Math.sin(2.3 * RAD), Math.sin(10.3 * RAD), -Math.cos(10.3 * RAD)).normalize();
  const MIST = `uniform float uMist; uniform vec3 uSun; vec3 haze(vec3 c, vec3 p) { vec3 d = p - uEye; float l = length(d); d /= l; float s = max(0.0, dot(d, uSun)); vec3 h = mix(vec3(0.86, 0.62, 0.38), vec3(2.2, 1.35, 0.62), pow(s, 6.0)); return mix(c, h, 1.0 - exp(-l * (0.00016 + 0.012 * uMist))); }`;
  const sky = still(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; uniform sampler2D tField; uniform float uYaw, uMist; uniform vec3 uSun; void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); float c0 = cos(uYaw), s0 = sin(uYaw), s = max(0.0, dot(d, uSun)); vec3 e = vec3(c0 * d.x - s0 * d.z, d.y, s0 * d.x + c0 * d.z); vec2 u = vec2(atan(e.x, -e.z) / (2.0 * PI) + 0.5, (0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI - 0.18) / 0.37); vec3 c = textureLod(tField, vec2(u.x, clamp(u.y, 0.004, 0.996)), 0.0).rgb; c = c * c * 8.0 * 0.85; c += vec3(1.0, 0.62, 0.26) * (pow(s, 900.0) * 9.0 + pow(s, 90.0) * 0.9 + pow(s, 14.0) * 0.32); vec3 h = mix(vec3(0.95, 0.80, 0.62), vec3(2.2, 1.45, 0.75), pow(s, 6.0)); gl_FragColor = show(mix(c, h, min(1.0, uMist * 1.15))); }`, { uRay: ray, tField: val(T.field), uYaw: gold.uYaw, uSun: gold.uSun, uMist }, { depthWrite: false }))); sky.renderOrder = 9;
  const ground = still(new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2).translate(0, 46, -4300), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tRow; ${MIST} void main() { float n = noise(vP.xz * 0.09) * 0.5 + noise(vP.xz * 0.31) * 0.5; gl_FragColor = show(haze(vec3(0.40, 0.23, 0.070) * (0.5 + n), vP)); }`, { uMist, uSun: gold.uSun }))); ground.renderOrder = 8;
  const card = (n: number, at_: (i: number) => number[]) => { const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(at_(i), i * 4); const v: number[] = [], id: number[] = []; for (let r = 0; r < 6; r++) { v.push(-0.5, r / 5, 0, 0.5, r / 5, 0); if (r) { const b = r * 2; id.push(b - 2, b - 1, b, b, b - 1, b + 1); } } g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(id); g.setAttribute("aAt", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g; };
  const EDGE: Partial<THREE.ShaderMaterialParameters> = { side: THREE.DoubleSide, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; // soft edges, but the page never shines through
  const SWAY = "vec2 sway(vec2 p, float h) { float k = h * h, a = sin(p.x * 0.013 + p.y * 0.018 + uTime * 1.35) * 0.6 + sin(p.x * 0.05 - p.y * 0.03 + uTime * 2.3) * 0.25 + sin(p.x * 0.9 + p.y * 0.7 + uTime * 3.1) * 0.15; return vec2(a, 0.4 * a) * k * 5.0; }", CUT = "a = clamp((a * (1.0 + max(0.0, l) * 0.30) - 0.42) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0); if (a < 0.03) discard;";
  const NEAR = 760, near = (() => { const list = Array.from({ length: NEAR }, (_, i) => { const z = 6 - 720 * Math.pow(i / NEAR, 1.25) - rnd(i, 5) * 8, s = rnd(i, 1) * 2 - 1, wide = 34 + Math.max(0, -z) * 0.16 + 150 * rnd(i, 6) * rnd(i, 7), x = Math.sign(s) * (z > -330 ? 9 : 3) + s * wide; return [x, z, 0.88 + 0.22 * rnd(i, 2), Math.floor(rnd(i, 3) * 8) + (rnd(i, 4) < 0.5 ? 0 : 8)]; }); return card(NEAR, (i) => list[i]); })();
  const ears = still(new THREE.Mesh(near, mat(`attribute vec4 aAt; ${SWAY} varying vec3 vP; varying vec2 vU; varying float vH; void main() { float k = mod(aAt.w, 8.0), h = position.y; vec3 p = vec3(aAt.x + position.x * 12.5 * aAt.z * (aAt.w > 7.5 ? -1.0 : 1.0), 90.0 * aAt.z - 49.0 + h * 50.0, aAt.y); p.xz += sway(aAt.xy, h); vU = vec2((k + position.x + 0.5) / 8.0, 1.0 - h); vH = h; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, `varying vec3 vP; varying vec2 vU; varying float vH; uniform sampler2D tEars; ${MIST} void main() { vec4 t = texture2D(tEars, vU); float a = t.a, l = 0.0; ${CUT} vec3 c = t.rgb * t.rgb * vec3(1.55, 1.32, 1.05); c *= mix(0.30, 1.0, smoothstep(0.25, 0.75, vH)); vec3 d = normalize(vP - uEye); c *= 1.0 + 1.6 * pow(max(0.0, dot(d, uSun)), 10.0); gl_FragColor = vec4(show(haze(c, vP)).rgb, a); }`, { tEars: val(T.ears), uMist, uSun: gold.uSun }, EDGE))); ears.renderOrder = 1;
  const strips = [T.row1, T.row2].map((t, q) => { const n = 40, m = still(new THREE.Mesh(card(n, (i) => { const k = (i + q * 0.5) / n; return [rnd(i, q + 8) * 200, -70 - 6000 * Math.pow(k, 3.0) - 26 * i, 0.94 + 0.10 * rnd(i, q + 2), i + q * 0.5]; }), mat(`attribute vec4 aAt; ${SWAY} varying vec3 vP; varying vec2 vU; varying float vH, vFar; void main() { float h = position.y, w = 700.0 + (uEye.z - aAt.y) * 2.2; vec3 p = vec3(position.x * w, 92.0 * aAt.z - 49.0 + h * 50.0, aAt.y); vU = vec2((p.x + aAt.x) / 200.0, 1.0 - h); p.z += p.x * (fract(aAt.x * 0.37) - 0.5) * 0.22; p.y += 7.0 * (fract(aAt.x * 0.71) - 0.5) + 2.5 * sin(p.x * 0.011 + aAt.x); vFar = uEye.z - aAt.y; p.xz += sway(vec2(aAt.x * 3.0, aAt.y), h) * 0.5; vH = h; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, `varying vec3 vP; varying vec2 vU; varying float vH; varying float vFar; uniform sampler2D tRow; ${MIST} void main() { vec2 e = vU * vec2(2048.0, 512.0); float l = 0.5 * log2(max(dot(dFdx(e), dFdx(e)), dot(dFdy(e), dFdy(e)))); vec4 t = texture2D(tRow, vU); float a = t.a; ${CUT} a *= smoothstep(70.0, 150.0, vFar); if (a < 0.03) discard; vec3 c = t.rgb * t.rgb * vec3(1.55, 1.30, 1.02); c *= mix(0.42, 1.0, smoothstep(0.30, 0.80, vH)); vec3 d = normalize(vP - uEye); c *= 1.0 + 1.6 * pow(max(0.0, dot(d, uSun)), 10.0); gl_FragColor = vec4(show(haze(c, vP)).rgb, a); }`, { tRow: val(t), uMist, uSun: gold.uSun }, EDGE))); m.renderOrder = 2 + q; return m; });
  /* chaff in the low sun */
  const MOTES = 150, moteG = new THREE.InstancedBufferGeometry(), sd = new Float32Array(MOTES * 4); for (let i = 0; i < MOTES; i++) sd.set([rnd(i, 11), rnd(i, 12), rnd(i, 13), rnd(i, 14)], i * 4); moteG.setAttribute("position", puffG.attributes.position); moteG.setIndex(puffG.index); moteG.setAttribute("aAt", new THREE.InstancedBufferAttribute(sd, 4)); moteG.instanceCount = MOTES;
  const motes = still(new THREE.Mesh(moteG, mat("attribute vec4 aAt; varying vec2 vQ; varying float vA; void main() { vec3 p = vec3((aAt.x - 0.5) * 160.0, 74.0 + 40.0 * aAt.y + 5.0 * sin(uTime * 0.4 + aAt.w * 30.0), 0.0); float z = fract(aAt.z + uEye.z * 0.0025 + uTime * 0.01) * 400.0; p.z = uEye.z - 8.0 - z; p.x += uEye.x + 6.0 * sin(uTime * 0.3 + aAt.x * 40.0); vQ = position.xy; vA = smoothstep(0.0, 30.0, z) * smoothstep(400.0, 250.0, z); vec4 m = viewMatrix * vec4(p, 1.0); m.xy += position.xy * (0.12 + 0.35 * aAt.w * aAt.w); gl_Position = projectionMatrix * m; }", "varying vec2 vQ; varying float vA; void main() { float a = smoothstep(1.0, 0.1, length(vQ)) * vA * 0.8 * (1.0 - uFade); gl_FragColor = vec4(vec3(1.0, 0.82, 0.5) * a, a * 0.3); }", {}, over))); motes.renderOrder = 12;
  /* the glare of the sun, over everything */
  const uGlare = val(new THREE.Vector4()), glare = still(new THREE.Mesh(quad, mat("varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }", "varying vec2 vQ; uniform vec4 uGlare; void main() { vec2 d = (vQ - uGlare.xy) * vec2(uGlare.z, 1.0); float l = length(d), g = exp(-l * 1.7) * 0.42 + exp(-l * 7.0) * 0.45; vec3 c = vec3(1.0, 0.70, 0.36) * g * uGlare.w; gl_FragColor = vec4(c * (1.0 - uFade), 0.0); }", { uGlare }, { ...over, depthTest: false }))); glare.renderOrder = 20;
  third.add(sky, ground, ears, ...strips, motes, glare);
  return { eye, one, first, second, third, casts, map, sunCam, all, ray: ray.value, day, night, gold, uR: uR.value, uL: uL.value, uIn, whole, halfR, halfL, crumbR, crumbL, dU, bU, butter, butterS, pin, pinS, uPuff, puffs, uMist, uGlare: uGlare.value, uLow, R };
}

const aim = new V3(), up = new V3(0, 1, 0), ex = new V3(), ey = new V3(), M = new THREE.Matrix4();
/** Moves a half of the croissant; the shadow on the counter needs the way back. */
const move = (m: THREE.Matrix4, inv: THREE.Matrix4, x: number, z: number, a: number, px: number) => { m.makeTranslation(px + x, 0, z).multiply(M.makeRotationY(a)).multiply(M.makeTranslation(-px, 0, 0)); inv.copy(m).invert(); };

/** Sets everything for one place on the scroll and draws it. */
export function act(F: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, hgt: number, sx: number, sy: number) {
  const { eye, one } = F, K = p < AT.dough ? OPEN : p < AT.field ? DOUGH : p < AT.back ? FIELD : BACK, v = (c: number) => along(K, p, c), tall = w / hgt < 1;
  const sway = p < AT.dough ? mix(0.7, 0.015, part(p, 0.03, 0.15)) : p < AT.field ? mix(0.25, 1.2, part(p, 0.36, 0.4)) * (1 - 0.8 * part(p, 0.62, 0.66)) : p < AT.back ? 4 : 1.2;
  eye.position.set(v(1), v(2), v(3)); aim.set(v(4), v(5), v(6)); const wideK = p < 0.1 ? 1.75 : p < AT.dough ? 1.2 : p < 0.37 ? 1.3 : p < 0.62 ? 2 : p < AT.back ? 1.35 : 1.7;
  eye.fov = Math.min(100, v(7) * (tall ? wideK : 1)); eye.aspect = w / hgt; eye.near = p < AT.dough ? (p < 0.13 ? 0.4 : 0.02) : p < AT.field ? 0.5 : p < AT.back ? 6 : 2; eye.far = p < AT.dough ? 300 : p < AT.field ? 400 : p < AT.back ? 20000 : 400; eye.up.copy(up); eye.lookAt(aim); eye.updateMatrix();
  ex.setFromMatrixColumn(eye.matrix, 0); ey.setFromMatrixColumn(eye.matrix, 1); eye.position.addScaledVector(ex, sx * sway).addScaledVector(ey, -sy * sway * 0.6); eye.lookAt(aim); eye.updateMatrixWorld(true); eye.updateProjectionMatrix();
  // the thing to look at stands beside the words on wide screens and under them on tall ones
  const aside = p < AT.dough ? 1 - part(p, 0.03, 0.085) : p > AT.back ? 0.8 * part(p, 0.93, 0.97) : p < AT.field ? 0.35 * part(p, 0.37, 0.4) * (1 - part(p, 0.6, 0.64)) : 0; if (!tall) eye.projectionMatrix.elements[8] -= 0.40 * aside; else eye.projectionMatrix.elements[9] += 0.34 * aside;
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); one.uEye.value.copy(eye.position); one.uTime.value = time; F.ray.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert();
  const cut = (at: number, a: number, b: number) => (p < at ? part(p, at - a, at - 0.001) : 1 - part(p, at, at + b)), v1 = cut(AT.dough, 0.03, 0.016), v2 = cut(AT.field, 0.022, 0.02), v3 = cut(AT.back, 0.02, 0.022);
  one.uFade.value = Math.max(v1, v2, v3); if (v1 >= v2 && v1 >= v3) one.uVeil.value.set(0.99, 0.86, 0.62); else if (v2 >= v3) one.uVeil.value.set(0.985, 0.955, 0.91); else one.uVeil.value.set(1, 0.90, 0.72);
  gl.autoClear = false; gl.clear();
  if (p < AT.dough || p >= AT.back) {
    const tear = p >= AT.back ? 0 : part(p, 0.03, 0.1), apart = tear > 0.0005; F.whole.visible = !apart; F.halfR.visible = F.halfL.visible = F.crumbR.visible = F.crumbL.visible = apart; if (p > 0.15 && p < AT.dough) F.halfL.visible = F.crumbL.visible = false;
    move(F.halfR.matrix, F.uR, 0.5 * tear, 0, 0, 0); move(F.halfL.matrix, F.uL, -5.5 * tear - 1.5 * tear * tear, -5.5 * tear * tear, -1.15 * tear * tear, -4.5); for (const m of [F.halfR, F.halfL, F.crumbR, F.crumbL]) m.matrixWorldNeedsUpdate = true;
    F.uIn.value = p < AT.dough ? part(p, 0.135, 0.2) : 0; if (p > 0.13 && p < AT.dough) { eye.position.x += 0.5; eye.updateMatrixWorld(true); one.uEye.value.copy(eye.position); }
    gl.render(F.first, eye);
  } else if (p < AT.field) {
    const q = opened(p), k = Math.min(2, Math.floor(q)), f = q - k, end = q >= 3; F.dU.uCount.value = end ? 0.001 : 9 / 3 ** k; const flap = part(p, 0.564, 0.594), gone = part(p, 0.585, 0.613), mush = part(p, 0.598, 0.642);
    const roll = end ? straight(F.dU.uLine.value, 0, 0, flap, mush) : fold(F.dU.uLine.value, f); F.butter.visible = F.butterS.visible = end && gone < 1; if (end) straight(F.bU.uLine.value, 1, gone, 0, 0); F.dU.uMush.value = mush; F.pin.visible = F.pinS.visible = roll !== null;
    if (roll) { F.pin.matrix.makeTranslation(roll.x, roll.y + F.R, 0).multiply(M.makeRotationZ(roll.a)); F.pin.matrixWorldNeedsUpdate = true; F.pinS.matrixWorldNeedsUpdate = true; }
    F.uPuff.value = part(p, 0.625, 0.672); F.puffs.visible = p > 0.625;
    const was = gl.getRenderTarget(); gl.setRenderTarget(F.map); gl.setClearColor(0xffffff, 1); gl.clear(); gl.render(F.casts, F.sunCam); gl.setRenderTarget(was); gl.render(F.second, eye);
  } else {
    F.uMist.value = 1 - part(p, 0.668, 0.735); aim.copy(F.gold.uSun.value).multiplyScalar(1e4).add(eye.position).project(eye); F.uGlare.set(aim.x, aim.y, w / hgt, 0.55 + 3.4 * part(p, 0.86, 0.9)); gl.render(F.third, eye);
  }
}
