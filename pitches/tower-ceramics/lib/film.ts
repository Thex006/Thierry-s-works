import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BASE, GLAZE, HALLG, PEER, POOL, FLOORL, HALL } from "./glsl";

/* One film: a tile is missing from a wall. The visitor flies through the gap into a hall where a floor lays itself,
   dives through a gap in that floor into a pool, follows a mosaic fish through a gap in the pool, and lands in the warehouse,
   where the missing tile comes along and closes the wall. */
const PICS = ["b_market", "e_hall", "l_hall", "e_pool", "e_shed", "floor", "screed", "sea", "caustic", "box"] as const;
export async function load() {
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none" });
  const [bass, ...p] = await Promise.all([fetch("/set/bass.bin").then((r) => r.arrayBuffer()), ...PICS.map(picture)]);
  return { bass, pic: Object.fromEntries(PICS.map((f, i) => [f, p[i]])) as Record<(typeof PICS)[number], ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, val = <V,>(value: V) => ({ value });
export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lin = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h));
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}

/* The hall (metres), the outer face of the wall, the missing tile in it. */
const FACE = 5.72, HOLE = { y: 1.32, z: 0.3, w: 0.153, h: 0.078 };
/* The hall floor: 56 by 24 tiles, one of them missing. */
const NX = 56, NZ = 24, PX = (HALL.x1 - HALL.x0) / NX, PZ = (HALL.z1 - HALL.z0) / NZ, MISS = [25, 12], GAP = [HALL.x0 + (MISS[0] + 0.5) * PX, HALL.z0 + (MISS[1] + 0.5) * PZ];
const TOP = -0.75, BED = -4.1, SEA = [GAP[0] - 2.75, GAP[1]], OUT = [GAP[0] - 7.2, GAP[1]];
/** Where everything happens on the scroll, 0 to 1. */
export const AT = { through: 0.1, lay: [0.12, 0.33], dive: 0.436, splash: 0.456, wake: [0.505, 0.585], swim: [0.52, 0.745], drop: 0.752, tile: [0.872, 0.925], home: 0.927 };

/* place on the scroll, camera x y z, looks at x y z, lens. The market street and the hall share one world with the pool. */
const CAM = [
  [0, FACE + 0.31, 1.352, 0.62, FACE - 0.02, 1.306, 0.235, 34],
  [0.02, FACE + 0.31, 1.352, 0.62, FACE - 0.02, 1.306, 0.235, 34],
  [0.062, FACE + 0.17, 1.325, 0.325, FACE - 0.2, 1.318, 0.3, 36],
  [0.1, FACE - 0.08, 1.32, 0.3, FACE - 1.4, 1.316, 0.3, 40],
  [0.13, 5.0, 1.34, 0.32, 0.0, 0.92, 0.3, 46],
  [0.22, 3.6, 1.55, 0.55, -1.5, 0.5, 0.15, 46],
  [0.31, 2.1, 1.5, 0.62, -2.2, 0.15, 0.12, 44],
  [0.375, 0.75, 1.12, 0.42, GAP[0] - 0.28, 0, GAP[1], 42],
  [0.415, GAP[0] + 0.12, 0.52, GAP[1] + 0.01, GAP[0] - 0.02, 0, GAP[1], 44],
  [0.436, GAP[0], 0.02, GAP[1], GAP[0] - 0.06, -0.6, GAP[1], 48],
  [0.456, GAP[0] - 0.02, TOP, GAP[1], GAP[0] - 0.3, TOP - 1, GAP[1], 50],
];
const DEEPCAM = [
  [0.456, GAP[0] - 0.02, TOP, GAP[1], GAP[0] - 0.35, TOP - 1, GAP[1], 50],
  [0.485, GAP[0] + 0.55, TOP - 0.85, GAP[1] + 0.1, GAP[0] - 1.25, BED, GAP[1], 50],
  [0.53, GAP[0] + 0.95, TOP - 1.35, GAP[1] + 0.1, GAP[0] - 1.6, BED + 0.1, GAP[1], 48],
  [0.572, GAP[0] + 0.7, BED + 0.95, GAP[1] - 0.15, GAP[0] - 1.6, BED + 1.0, GAP[1] + 0.1, 50],
  [0.61, GAP[0] - 0.4, BED + 0.72, GAP[1] - 0.3, GAP[0] - 2.5, BED + 1.95, GAP[1] + 0.1, 56],
  [0.65, GAP[0] - 1.9, BED + 0.9, GAP[1] - 0.35, GAP[0] - 4.6, BED + 1.55, GAP[1], 52],
  [0.695, GAP[0] - 3.9, BED + 1.25, GAP[1] - 0.1, GAP[0] - 7.0, BED + 0.55, GAP[1], 48],
  [0.73, OUT[0] + 0.55, BED + 0.95, OUT[1], OUT[0] - 0.05, BED, OUT[1], 48],
  [0.752, OUT[0], BED + 0.03, OUT[1], OUT[0] - 0.04, BED - 1, OUT[1], 52],
];
/* The warehouse is a world of its own: the bright door is at +x, the visitor flies down one aisle. */
const LANE = 1.71, PICK = [0.35, 1.262, 0.86];
const SHEDCAM = [
  [0.752, -13.2, 7.2, 4.2, -11.2, 0, 3.2, 52],
  [0.785, -12.2, 6.8, 4.0, -4.4, 0.6, 1.9, 50],
  [0.825, -9.6, 3.6, 2.3, 0.5, 1.5, 1.6, 48],
  [0.855, -5.6, 1.62, LANE + 0.05, 2.5, 1.5, 1.45, 46],
  [0.885, -0.95, 1.5, LANE + 0.1, 0.42, 1.27, 0.98, 42],
  [0.905, -0.18, 1.44, LANE + 0.02, 0.4, 1.3, 0.9, 40],
  [0.927, -0.16, 1.44, LANE, 0.4, 1.31, 0.9, 40],
];
const ENDCAM = [
  [0.927, FACE + 0.055, 1.32, 0.3, FACE, 1.32, 0.3, 40],
  [0.95, FACE + 0.3, 1.33, 0.36, FACE, 1.32, 0.3, 38],
  [0.985, FACE + 0.74, 1.36, 1.02, FACE - 0.02, 1.318, 0.16, 36],
  [1, FACE + 0.78, 1.36, 1.08, FACE - 0.02, 1.318, 0.14, 36],
];
/* Which way the tall window lies that the wall reflects, at the start and at the end. */
const TURN = [-0.17, -0.17];
/* The fish: place on the scroll, x y z of its middle. It starts lying in the floor with its head towards +z. */
const FLAT = [SEA[0] + (235 / 268 - 0.5) * 4.288, BED, SEA[1] + (0.5 - 190 / 300) * 4.8];
const WAY = [
  [0.505, FLAT[0], FLAT[1] + 0.004, FLAT[2]],
  [0.545, FLAT[0], BED + 0.75, FLAT[2] + 0.3],
  [0.575, GAP[0] - 1.6, BED + 1.2, GAP[1] + 0.6],
  [0.605, GAP[0] - 2.9, BED + 1.6, GAP[1] + 0.95],
  [0.635, GAP[0] - 4.0, BED + 1.65, GAP[1]],
  [0.665, GAP[0] - 4.8, BED + 1.45, GAP[1] - 1.0],
  [0.69, GAP[0] - 6.1, BED + 1.15, GAP[1] - 0.95],
  [0.715, OUT[0] + 0.1, BED + 0.5, OUT[1] - 0.2],
  [0.745, OUT[0], BED - 1.6, OUT[1]],
];

const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
const PLAIN = "varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }";
/** Flat pieces from corner lists: four corners each, one direction they look. */
function sheets(list: [number[], number[], number[], number[], number[]][]) {
  const g = new THREE.BufferGeometry(), p: number[] = [], n: number[] = [];
  for (const [a, b, c, d, m] of list) for (const v of [a, b, c, a, c, d]) { p.push(...v); n.push(...m); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); return g;
}
const still = (m: THREE.Mesh) => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const sharp = gl.capabilities.getMaxAnisotropy(), all: THREE.Texture[] = [];
  const tex = (f: (typeof PICS)[number], o: { wrap?: boolean; near?: boolean; aniso?: boolean; pano?: boolean } = {}) => {
    const t = new THREE.Texture(kit.pic[f]); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter;
    if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.pano) t.wrapS = THREE.RepeatWrapping; if (o.aniso) t.anisotropy = Math.min(8, sharp); t.needsUpdate = true; all.push(t); return t;
  };
  const T = { bokeh: tex("b_market", { pano: true }), hall: tex("e_hall", { pano: true }), light: tex("l_hall"), sky: tex("e_pool", { pano: true }), shed: tex("e_shed", { pano: true }), floor: tex("floor", { aniso: true }), screed: tex("screed", { wrap: true }), sea: tex("sea", { near: true }), net: tex("caustic", { wrap: true }), box: tex("box", { aniso: true }) };
  const eye = new THREE.PerspectiveCamera(36, 1, 0.012, 70), one = { uEye: val(new V3()), uFade: val(0), uVeil: val(new V3(1, 1, 1)), uTime: val(0), uRaw: val(0) };
  const glazed = { tMarket: val(T.hall), tShedE: val(T.shed), uPlace: val(0), uTurn: val(0), uDull: val(0) };
  const rooms = { tHall: val(T.hall), uLoH: val(new V3(HALL.x0, 0, HALL.z0)), uHiH: val(new V3(HALL.x1, HALL.top, HALL.z1)) };
  const wet = { tSea: val(T.sea), tNet: val(T.net), tSky: val(T.sky), uBox: val(new V4(OUT[0] - 3.2, GAP[0] + 3.4, GAP[1], 4.6)), uGap2: val(new V4(OUT[0], OUT[1], SEA[0], SEA[1])) };
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader: BASE + fragmentShader, uniforms: { ...one, ...uniforms }, side: THREE.DoubleSide, ...o });

  /* ---------- 1. the street: a glazed wall, a gap in it, the market behind ---------- */
  const street = new THREE.Scene(), hz0 = HOLE.z - HOLE.w / 2, hz1 = HOLE.z + HOLE.w / 2, hy0 = HOLE.y - HOLE.h / 2, hy1 = HOLE.y + HOLE.h / 2, X = [1, 0, 0], zl = -5.2, zr = 6, yl = -0.4, yh = 4.4;
  const face = (z0: number, z1: number, y0: number, y1: number): [number[], number[], number[], number[], number[]] => [[FACE, y0, z0], [FACE, y0, z1], [FACE, y1, z1], [FACE, y1, z0], X];
  const wallU = { ...glazed, uFocus: val(0.5), uTouch: val(new V4(0, 0, 0, 0)), uWarm: val(1) };
  const WALLF = `varying vec3 vP, vN; uniform vec3 uEye; uniform float uFocus, uWarm; uniform vec4 uTouch; ${GLAZE}
    void main() {
      vec3 v = uEye - vP; float far = length(v); v /= far; vec2 q = vec2(-(vP.z - ${HOLE.z.toFixed(4)}), vP.y - ${HOLE.y.toFixed(4)}); float row = floor(q.y / 0.078 + 0.5); q.x += mod(row, 2.0) * 0.0765; float col = floor(q.x / 0.153 + 0.5);
      vec2 m = vec2(q.x - col * 0.153, q.y - row * 0.078), id = vec2(col, row); float soft = abs(far - uFocus) / far * 0.0065 * smoothstep(0.02, 0.4, uFocus), aa = max(fwidth(q.y) + fwidth(vP.z), soft) * 0.75;
      vec2 r = HALF - abs(m); float e = min(r.x, r.y), on = smoothstep(-aa, aa, e);
      // tiles near the pointer lean a little, so the street moves in them
      vec2 at = vP.zy - uTouch.xy; float near = exp(-dot(at, at) * 60.0) * uTouch.z; vec3 T = vec3(0, 0, -1), B = vec3(0, 1, 0), N = normalize(vec3(1.0, (hash(id + 3.0) - 0.5) * 0.10 * near, (hash(id + 5.0) - 0.5) * 0.12 * near));
      vec3 g = vec3(0.50, 0.45, 0.38) * (0.75 + 0.4 * noise(vP.zy * 900.0) + 0.2 * noise(vP.zy * 130.0)) * around2(vec3(1, 0, 0), 8.0) * 0.55, c = g;
      if (on > 0.0) c = mix(g, glaze(m, id, T, B, N, v, soft, 1.0), on);
      vec2 h = max(abs(vP.zy - vec2(${HOLE.z.toFixed(3)}, ${HOLE.y.toFixed(3)})) - vec2(0.0765, 0.039), 0.0); c += vec3(1.0, 0.50, 0.30) * exp(-length(h) * 30.0) * 0.085 * uWarm * (0.4 + on * 0.6);
      gl_FragColor = show(c);
    }`;
  const holed = still(new THREE.Mesh(sheets([face(zl, hz0, yl, yh), face(hz1, zr, yl, yh), face(hz0, hz1, yl, hy0), face(hz0, hz1, hy1, yh)]), mat(PLAIN, WALLF, wallU)));
  const throat = still(new THREE.Mesh(sheets(([[[hy0, hz0], [hy0, hz1], [0, 1, 0]], [[hy1, hz0], [hy1, hz1], [0, -1, 0]], [[hy0, hz0], [hy1, hz0], [0, 0, 1]], [[hy0, hz1], [hy1, hz1], [0, 0, -1]]] as [number[], number[], number[]][]).map(([a, b, n]) => [[FACE, a[0], a[1]], [HALL.x1, a[0], a[1]], [HALL.x1, b[0], b[1]], [FACE, b[0], b[1]], n])),
    mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tScreed; uniform float uWarm; void main() { float d = ${FACE.toFixed(3)} - vP.x; vec2 q = vec2(d, abs(vN.y) > 0.5 ? vP.z : vP.y); vec3 scan = texture2D(tScreed, q * 3.1).rgb; float rough = dot(scan, vec3(0.7)) + 0.25 * noise(q * 60.0); vec3 fired = mix(vec3(0.36, 0.13, 0.075), vec3(0.46, 0.20, 0.12), noise(q * 23.0));
      vec3 c = d < 0.0012 ? vec3(0.16, 0.02, 0.02) : d < 0.009 ? vec3(0.62, 0.42, 0.30) : d < 0.017 ? vec3(0.52, 0.50, 0.47) * (0.84 + 0.16 * sin(q.y * 700.0)) : d < 0.034 ? vec3(0.62, 0.57, 0.49) : d < 0.200 ? mix(fired, vec3(0.62, 0.57, 0.50), smoothstep(0.128, 0.130, d) * smoothstep(0.141, 0.139, d)) : vec3(0.80, 0.70, 0.62);
      float in_ = smoothstep(0.0, 0.34, d); c *= 0.45 + 0.75 * rough; gl_FragColor = show(c * mix(vec3(0.05), vec3(0.26, 0.27, 0.30) * exp(-d * 24.0) + vec3(1.35, 0.98, 0.74) * (0.30 + 0.75 * in_), uWarm)); }`, { tScreed: val(T.screed), uWarm: wallU.uWarm })));
  const back = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(PASS, `varying vec2 vQ; uniform sampler2D tBokeh; uniform mat4 uRay; uniform vec3 uEye; void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); vec3 c = env(tBokeh, yaw(d, 0.55), 2.5); gl_FragColor = show(c * 1.5); }`, { tBokeh: val(T.bokeh), uRay: val(new THREE.Matrix4()) }, { depthWrite: false })));
  back.renderOrder = 9; street.add(holed, throat, back);

  /* The one tile. */
  const TILEV = `varying vec3 vP, vN, vL, vT, vB; void main() { vL = position; vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; vT = mat3(modelMatrix) * vec3(1, 0, 0); vB = mat3(modelMatrix) * vec3(0, 1, 0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
  const TILEF = `varying vec3 vP, vN, vL, vT, vB; uniform vec3 uEye; uniform float uLight; ${GLAZE}
    void main() { vec3 V = normalize(uEye - vP), N = normalize(vN), c; if (vL.z > 0.0005) c = glaze(vL.xy, vec2(0.0), normalize(vT), normalize(vB), N, V, 0.0, uLight); else { float r = 0.7 + 0.3 * step(0.0, sin(vL.x * 1500.0)) * step(vL.z, -0.0035); c = vec3(0.42, 0.27, 0.19) * r * around2(N, 8.0) * uLight; } gl_FragColor = show(c); }`;
  const tileG = new RoundedBoxGeometry(0.15, 0.075, 0.009, 3, 0.0018), tileU = { ...glazed, uLight: val(1) }, tileM = mat(TILEV, TILEF, tileU, { side: THREE.FrontSide }), set = new THREE.Mesh(tileG, tileM), pick = new THREE.Mesh(tileG, tileM);
  for (const t of [set, pick]) { t.frustumCulled = false; t.matrixAutoUpdate = false; }
  set.matrix.makeRotationY(Math.PI / 2).setPosition(FACE - 0.0045, HOLE.y, HOLE.z); set.renderOrder = -1; street.add(set);

  /* ---------- 2. the hall ---------- */
  const hall = new THREE.Scene(), h = HALL, t = h.top, stove = (q: number[][], y: number) => q.slice(1).map((b, i): [number[], number[], number[], number[], number[]] => { const a = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [(b[1] - a[1]) / l, 0, (a[0] - b[0]) / l]]; });
  const m16 = (q: number[][]) => q.map((v) => v.map((x) => x * 1.6));
  const shell = still(new THREE.Mesh(sheets([
    [[h.x0, -0.03, h.z0], [h.x1, -0.03, h.z0], [h.x1, t, h.z0], [h.x0, t, h.z0], [0, 0, 1]], [[h.x0, -0.03, h.z1], [h.x1, -0.03, h.z1], [h.x1, t, h.z1], [h.x0, t, h.z1], [0, 0, -1]], [[h.x0, -0.03, h.z0], [h.x0, -0.03, h.z1], [h.x0, t, h.z1], [h.x0, t, h.z0], [1, 0, 0]], [[h.x0, t, h.z0], [h.x1, t, h.z0], [h.x1, t, h.z1], [h.x0, t, h.z1], [0, -1, 0]],
    ...stove(m16([[-3.4, 0.72], [-3.22, 0.6], [-2.63, 1.33], [-2.8, 1.55]]), 3.9), ...stove(m16([[3.35, 0.86], [3.2, 0.8], [2.42, 1.45], [2.5, 1.55]]), 3.9),
  ]), mat(PLAIN, `varying vec3 vP, vN; ${HALLG} void main() { vec3 d = normalize(vP - vec3(0.0, 1.6, 0.0)); vec3 c = room(d, fine(d, 4096.0)); gl_FragColor = show(c); }`, rooms)));
  const floorU = { ...rooms, tLight: val(T.light), tFloor: val(T.floor), tScreed: val(T.screed), uLay: val(0), uGlow: val(0), tNet: val(T.net) };
  const gx0 = GAP[0] - PX / 2, gx1 = GAP[0] + PX / 2, gz0 = GAP[1] - PZ / 2, gz1 = GAP[1] + PZ / 2, Y = [0, 1, 0], bare = (x0: number, x1: number, z0: number, z1: number): [number[], number[], number[], number[], number[]] => [[x0, -0.012, z0], [x1, -0.012, z0], [x1, -0.012, z1], [x0, -0.012, z1], Y];
  const base = still(new THREE.Mesh(sheets([bare(h.x0, gx0, h.z0, h.z1), bare(gx1, h.x1, h.z0, h.z1), bare(gx0, gx1, h.z0, gz0), bare(gx0, gx1, gz1, h.z1)]), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tScreed; uniform float uLay; ${HALLG}${FLOORL}
    void main() { vec3 c = texture2D(tScreed, vP.xz * 0.42).rgb; c *= c; c = c * 0.9 + 0.02; float laid = smoothstep(0.0, 0.05, uLay * 1.35 - 0.2 - (${h.x1.toFixed(2)} - vP.x) / ${(h.x1 - h.x0).toFixed(2)}); c = mix(c, vec3(0.50, 0.46, 0.40) * 0.55, laid); gl_FragColor = show(c * lit(vP.xz, 0.0) * 1.05); }`, floorU)));
  /* Each tile comes over the visitor's shoulder, turns in the air and settles. */
  const count = NX * NZ - 1, home = new Float32Array(count * 4), kind = new Float32Array(count * 4); let k = 0;
  const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    if (i === MISS[0] && j === MISS[1]) continue;
    const a = Math.min(i, NX - 1 - i), b = Math.min(j, NZ - 1 - j); let type = 0, fx = 1, fz = 1, turn = 0;
    if (a === 0 || b === 0) type = 3; else if (a === 1 && b === 1) type = 2; else if (b === 1) type = 1; else if (a === 1) { type = 1; turn = 1; } else { fx = i % 2 ? 1 : -1; fz = j % 2 ? 1 : -1; }
    home.set([h.x0 + (i + 0.5) * PX, h.z0 + (j + 0.5) * PZ, rnd(i, j), rnd(j + 9, i)], k * 4); kind.set([type, fx, fz, turn], k * 4); k++;
  }
  const slab = new THREE.InstancedBufferGeometry(), cube = new THREE.BoxGeometry(PX - 0.0022, 0.012, PZ - 0.0022); slab.index = cube.index; slab.setAttribute("position", cube.attributes.position); slab.setAttribute("normal", cube.attributes.normal); slab.setAttribute("aHome", new THREE.InstancedBufferAttribute(home, 4)); slab.setAttribute("aKind", new THREE.InstancedBufferAttribute(kind, 4)); slab.instanceCount = count;
  const tiles = still(new THREE.Mesh(slab, mat(`attribute vec4 aHome, aKind; uniform float uLay; varying vec3 vP, vN, vL; varying vec4 vKind; varying vec3 vUp; varying float vH;
    vec3 spin(vec3 v, vec3 a, float t) { return mix(a * dot(a, v), v, cos(t)) + cross(a, v) * sin(t); }
    void main() {
      float r = aHome.z, s = aHome.w, wait = (${h.x1.toFixed(2)} - aHome.x) / ${(h.x1 - h.x0).toFixed(2)} * 0.72 + r * 0.06, t = clamp((uLay - wait) / 0.22, 0.0, 1.0), u = 1.0 - pow(1.0 - t, 2.2);
      vec3 to = vec3(aHome.x, -0.006, aHome.y), from = vec3(min(aHome.x + 4.6, 5.3), 0.75 + 1.55 * s, mix(aHome.y, 0.2, 0.25) + (r - 0.5) * 1.3), up = vec3(mix(from.x, to.x, 0.55), 1.05 + 0.75 * r, mix(from.z, to.z, 0.7)), over = to + vec3(0.10, 0.38, 0.0);
      float v = 1.0 - u; vec3 at = from * v * v * v + up * 3.0 * v * v * u + over * 3.0 * v * u * u + to * u * u * u, ax = normalize(vec3(s - 0.5, 0.35 * (r - 0.5), 1.0)); float a = (1.0 - smoothstep(0.0, 0.93, u)) * (5.0 + 5.0 * r);
      vec3 l = spin(position, ax, a); vP = at + l * step(0.0001, t); vN = spin(normal, ax, a); vUp = spin(vec3(0, 1, 0), ax, a); vL = position; vKind = aKind; vH = at.y; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
    }`, `varying vec3 vP, vN, vL, vUp; varying vec4 vKind; varying float vH; uniform vec3 uEye; uniform sampler2D tFloor; ${HALLG}${FLOORL}
    void main() {
      vec3 V = normalize(uEye - vP), n = normalize(vN); vec2 hs = vec2(${((PX - 0.0022) / 2).toFixed(5)}, ${((PZ - 0.0022) / 2).toFixed(5)}), u = vL.xz / hs; bool face_ = vL.y > 0.0059; vec2 id = floor(vP.xz * 5.0);
      vec2 w = vKind.w > 0.5 ? vec2(u.y, -u.x) : u * vKind.yz; w = clamp(w * 0.5 + 0.5, 0.004, 0.996); float lod = max(0.0, log2(max(length(dFdx(w)), length(dFdy(w))) * 512.0) - 0.7);
      vec3 a = textureGrad(tFloor, vec2((clamp(w.x, 0.004 + exp2(lod) / 1024.0, 0.996 - exp2(lod) / 1024.0) + floor(vKind.x + 0.5)) / 4.0, w.y), dFdx(w) * vec2(0.25, 1.0), dFdy(w) * vec2(0.25, 1.0)).rgb; a *= a;
      a *= 0.86 + 0.22 * hash(vKind.xy * 3.0 + floor(vP.xz / 0.19)); a *= 0.93 + 0.14 * noise(vP.xz * 55.0); if (!face_) a = vec3(0.52, 0.44, 0.36);
      float up = clamp(vH / 0.5, 0.0, 1.0); vec3 light = mix(lit(vP.xz, 0.0), vec3(0.86, 0.76, 0.70) * (0.62 + 0.5 * max(0.0, dot(n, normalize(vec3(0.05, 0.6, -0.8))))), up);
      vec2 e = hs - abs(vL.xz); float edge = exp(-min(e.x, e.y) / 0.0016); vec3 N = normalize(n + (face_ ? vec3(sign(vL.x) * step(e.x, e.y), 0.0, sign(vL.z) * step(e.y, e.x)) * edge * 0.35 : vec3(0.0)));
      float seed = hash(floor(vP.xz / 0.19) + 5.0); if (up < 0.01) N = normalize(N + vec3(seed - 0.5, 0.0, hash(floor(vP.xz / 0.19) + 8.0) - 0.5) * 0.012 + vec3(noise(vP.xz * 30.0) - 0.5, 0.0, noise(vP.zx * 30.0 + 4.0) - 0.5) * 0.010);
      vec3 R = reflect(-V, N); R.y = up < 0.01 ? abs(R.y) + 0.001 : R.y; float f = fresnel(dot(N, V), 0.05); vec3 c = a * light * 1.05 + mirrorRoom(vP, R, 1.6 + seed * 0.5) * f * 0.85; if (!face_) c = a * light * 0.8;
      gl_FragColor = show(c);
    }`, floorU, { side: THREE.FrontSide })));
  /* The edge of the gap: tile, bed, concrete, lit from below by the water. */
  const lip = still(new THREE.Mesh(sheets(([[[gx0, gz0], [gx1, gz0], [0, 0, 1]], [[gx0, gz1], [gx1, gz1], [0, 0, -1]], [[gx0, gz0], [gx0, gz1], [1, 0, 0]], [[gx1, gz0], [gx1, gz1], [-1, 0, 0]]] as [number[], number[], number[]][]).map(([a, b, n]) => [[a[0], -0.001, a[1]], [b[0], -0.001, b[1]], [b[0], -0.17, b[1]], [a[0], -0.17, a[1]], n])),
    mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tNet; uniform float uTime; ${HALLG}${FLOORL} void main() { float d = -vP.y; vec2 q = vec2(abs(vN.x) > 0.5 ? vP.z : vP.x, vP.y); vec3 c = d < 0.012 ? vec3(0.52, 0.44, 0.36) : d < 0.030 ? vec3(0.48, 0.47, 0.45) : vec3(0.36, 0.34, 0.32); c *= 0.6 + 0.7 * noise(q * 160.0);
      float n = texture2D(tNet, q * 2.0 + uTime * 0.02).r; gl_FragColor = show(c * (lit(vP.xz, 2.0) * exp(-d * 20.0) + vec3(0.20, 0.95, 0.98) * (0.35 + 1.2 * n * n) * smoothstep(0.0, 0.17, d))); }`, floorU)));
  hall.add(shell, base, tiles, lip);

  /* ---------- 3. the pool ---------- */
  const sea = new THREE.Scene(), b = wet.uBox.value, s0 = b.z - b.w, s1 = b.z + b.w, g2 = 0.15, SKYF = `uniform sampler2D tSky; vec3 sky(vec3 d, float lod) { d.y = max(d.y, 0.02); vec2 u = around(normalize(d)); u.y = min(u.y * 1.932, 0.99); vec3 c = textureLod(tSky, u, lod).rgb; return c * c * 8.0; }`;
  const bed = (x0: number, x1: number, z0: number, z1: number): [number[], number[], number[], number[], number[]] => [[x0, BED, z0], [x1, BED, z0], [x1, BED, z1], [x0, BED, z1], Y];
  const basin = still(new THREE.Mesh(sheets([
    bed(b.x, OUT[0] - g2, s0, s1), bed(OUT[0] + g2, b.y, s0, s1), bed(OUT[0] - g2, OUT[0] + g2, s0, OUT[1] - g2), bed(OUT[0] - g2, OUT[0] + g2, OUT[1] + g2, s1),
    [[b.x, BED, s0], [b.y, BED, s0], [b.y, TOP, s0], [b.x, TOP, s0], [0, 0, 1]], [[b.x, BED, s1], [b.y, BED, s1], [b.y, TOP, s1], [b.x, TOP, s1], [0, 0, -1]], [[b.x, BED, s0], [b.x, BED, s1], [b.x, TOP, s1], [b.x, TOP, s0], [1, 0, 0]], [[b.y, BED, s0], [b.y, BED, s1], [b.y, TOP, s1], [b.y, TOP, s0], [-1, 0, 0]],
  ]), mat(PLAIN, `varying vec3 vP, vN; uniform vec3 uEye; ${POOL}
    void main() { float d = distance(uEye, vP); vec2 q = abs(vN.y) > 0.5 ? vP.xz : abs(vN.x) > 0.5 ? vP.zy : vP.xy; float w = max(length(dFdx(q)), length(dFdy(q))); vec3 c = pool(vP, vN, w);
      vec2 g = max(abs(vP.xz - uGap2.xy) - 0.15, 0.0); if (vN.y > 0.5) c += vec3(1.0, 0.72, 0.42) * exp(-length(g) * 5.0) * 0.30; gl_FragColor = show(water(c, d)); }`, wet)));
  /* The top of the water: from above it shows the pool, from below the sky in a bright round window and a mirror around it. The pool in it comes from a small picture (see glass), because working it out twice per pixel crashed the driver of Intel laptops. */
  const pane = new THREE.WebGLRenderTarget(1024, 512, { samples: 4 }), paneU = { ...wet, tPane: val(pane.texture), uPane: val(new THREE.Matrix4()) }, top_ = sheets([[[b.x, TOP, s0], [b.y, TOP, s0], [b.y, TOP, s1], [b.x, TOP, s1], Y]]);
  const SEEN = `varying vec3 vP, vN; uniform vec3 uEye; ${POOL}${SKYF}${PEER} void main() { vec3 d = vP - uEye; float far = length(d); d /= far; vec2 s = swell(vP.xz) * mix(1.0, 0.35, smoothstep(2.0, 9.0, far));`;
  const lid = still(new THREE.Mesh(top_, mat(PLAIN, `${SEEN} vec3 n = normalize(vec3(-s.x, 1.0, -s.y)); float f = fresnel(-dot(n, d), 0.03);
      gl_FragColor = show(peer(vP, refract(d, n, 0.75)) * 1.25 + sky(reflect(d, n), 1.0) * f * 1.1 + vec3(1.0, 0.95, 0.85) * min(shine(normalize(n - vec3(s.x, 0.0, s.y) * 4.0), -d, normalize(vec3(-0.1, 1.0, 0.2)), 0.10) * 0.12, 1.2)); }`, paneU)));
  const under = still(new THREE.Mesh(top_, mat(PLAIN, `${SEEN} vec3 n = normalize(vec3(s.x, -1.0, s.y)), r = refract(d, n, 1.333); float shut = step(dot(r, r), 0.5), f = mix(fresnel(max(dot(r, -n), 0.0), 0.03), 1.0, shut);
      vec3 c = (sky(mix(r, vec3(0, 1, 0), shut), 1.0) * 1.25 + vec3(7.0, 6.4, 5.0) * smoothstep(0.965, 0.997, dot(r, LAMP / length(LAMP)))) * (1.0 - shut); gl_FragColor = show(mix(water(c, far), peer(vP, reflect(d, n)), f)); }`, paneU)));
  /* The bass: every stone of it, both sides. */
  const stones = kit.bass.byteLength / 10, raw = new DataView(kit.bass), place = new Float32Array(stones * 8), tint = new Uint8Array(stones * 8), lean = new Float32Array(stones * 4);
  for (let i = 0; i < stones; i++) for (let side = 0; side < 2; side++) { const o = (i * 2 + side) * 4; place.set([-(raw.getUint16(i * 10, true) - 190) * 0.016, -(raw.getUint16(i * 10 + 2, true) - 235) * 0.016, raw.getUint8(i * 10 + 4) / 255, side ? -1 : 1], o); for (let c = 0; c < 3; c++) tint[o + c] = raw.getUint8(i * 10 + 5 + c); lean.set([-raw.getInt8(i * 10 + 8) / 500 / 0.016, -raw.getInt8(i * 10 + 9) / 500 / 0.016], (i * 2 + side) * 2); }
  const bassG = new THREE.InstancedBufferGeometry(), bead = new THREE.BoxGeometry(0.0148, 0.0148, 0.009); bassG.index = bead.index; bassG.setAttribute("position", bead.attributes.position); bassG.setAttribute("normal", bead.attributes.normal); bassG.setAttribute("aAt", new THREE.InstancedBufferAttribute(place, 4)); bassG.setAttribute("aLean", new THREE.InstancedBufferAttribute(lean, 2)); bassG.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 4, true)); bassG.instanceCount = stones * 2;
  const bassU = { ...wet, uFrame: val(new THREE.Matrix4()), uWake: val(0), uSwim: val(new V3()), uGone: val(0) };
  const bass = still(new THREE.Mesh(bassG, mat(`attribute vec4 aAt, aTint; attribute vec2 aLean; uniform mat4 uFrame; uniform float uWake, uGone; uniform vec3 uSwim; varying vec3 vP, vN, vC; varying vec2 vL;
    float hash1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      float r = hash1(aAt.xy + aAt.w), w = smoothstep(0.0, 1.0, clamp((uWake * 1.9 - (1.35 - aAt.x) / 2.8 * 0.6 - r * 0.25) / 0.65, 0.0, 1.0)), fat = 0.235 * aAt.z * w + 0.005;
      // side to side, more towards the tail
      float tail = clamp((1.0 - aAt.x) / 2.6, 0.0, 1.0), k = 1.9, bend = uSwim.y * (0.02 + 0.17 * tail * tail) * sin(uSwim.x + aAt.x * k) + uSwim.z * aAt.x * aAt.x * 0.10, tilt = uSwim.y * (0.02 + 0.17 * tail * tail) * k * cos(uSwim.x + aAt.x * k) + uSwim.z * aAt.x * 0.2;
      vec2 e = vec2(0.0); vec2 g = aLean * 0.235 * w; vec3 n = normalize(vec3(-g, 1.0)); float wide = min(3.5, sqrt(1.0 + dot(g, g))); vec2 slope = length(g) > 0.01 ? normalize(g) : vec2(1.0, 0.0); n.z *= aAt.w; vec3 q = vec3(aAt.x, aAt.y, aAt.w * fat);
      float loose = w * (1.0 - w) * 4.0; q += (vec3(hash1(aAt.yx), hash1(aAt.xy + 3.0), hash1(aAt.xy + 7.0)) - 0.5) * vec3(0.5, 0.4, 0.8) * loose * loose * 0.6;
      if (aAt.w > 0.0) q.z += 0.012 * (1.0 - w); vec3 t = normalize(vec3(slope, dot(slope, g) * aAt.w)), u = cross(n, t); float sz = 1.0 - uGone * step(r, uGone * 1.2) * 0.6;
      vec3 l = t * position.x * sz * wide + u * position.y * sz + n * position.z, m = t * normal.x + u * normal.y + n * normal.z; q += l; q.z += bend; m = normalize(vec3(m.x - m.z * tilt, m.y, m.z));
      vP = (uFrame * vec4(q, 1.0)).xyz; vN = mat3(uFrame) * m; vC = aTint.rgb * aTint.rgb * (0.75 + 0.5 * r) * vec3(1.22, 1.0, 0.84); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
    }`, `varying vec3 vP, vN, vC; uniform vec3 uEye; ${POOL}${SKYF}
    void main() { vec3 n = normalize(vN), v = uEye - vP; float d = length(v); v /= d; vec2 l = vP.xz + LAMP.xz / LAMP.y * (TOP - vP.y); float lit = max(0.0, dot(n, LAMP)); vec3 r = reflect(-v, n); float nt = net(l, d * 0.0008);
      vec3 c = vC * 0.92 * (mix(vec3(0.22, 0.42, 0.45), vec3(0.60, 0.80, 0.82), n.y * 0.5 + 0.5) + vec3(1.9, 1.75, 1.4) * nt * lit); c += vec3(0.55, 0.85, 0.85) * fresnel(dot(n, v), 0.06) * (r.y > 0.55 ? 1.3 : 0.25); c += vec3(1.0, 0.95, 0.8) * shine(n, v, LAMP, 0.25) * nt * 1.4;
      gl_FragColor = show(water(c, d)); }`, bassU, { side: THREE.FrontSide })));
  /* Shafts of light, the glow out of the gap, and bubbles. */
  const rays: [number[], number[], number[], number[], number[]][] = []; for (let i = 0; i < 9; i++) { const x = b.x + 1.2 + i * 1.35, z = GAP[1] - 2.6 + rnd(i, 4) * 4.4, w = 0.9 + rnd(i, 1), dx = -0.33 * 3.3, dz = -0.35 * 3.3; rays.push([[x, TOP, z], [x + w * 0.5, TOP, z + w], [x + w * 0.5 + dx, BED, z + w + dz], [x + dx, BED, z + dz], [i, 0, 0]]); }
  const shafts = still(new THREE.Mesh(sheets(rays), mat(PLAIN, `varying vec3 vP, vN; uniform vec3 uEye; ${POOL} void main() { vec2 l = vP.xz + LAMP.xz / LAMP.y * (TOP - vP.y); float n = texture2D(tNet, l * 0.5 + uTime * 0.013).r * texture2D(tNet, l * 0.17 - uTime * 0.009 + 0.4).r, down = (TOP - vP.y) / 3.35, near = smoothstep(0.3, 1.8, distance(uEye, vP)); gl_FragColor = vec4(vec3(0.62, 0.95, 0.88) * n * n * 1.5 * (1.0 - down) * (1.0 - down) * near, 1.0); }`, wet, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  const beamU = { ...wet, uOn: val(0) }, beam = still(new THREE.Mesh(sheets([[[OUT[0] - g2, BED, OUT[1]], [OUT[0] + g2, BED, OUT[1]], [OUT[0] + 0.5, TOP - 0.6, OUT[1]], [OUT[0] - 0.5, TOP - 0.6, OUT[1]], Y], [[OUT[0], BED, OUT[1] - g2], [OUT[0], BED, OUT[1] + g2], [OUT[0], TOP - 0.6, OUT[1] + 0.5], [OUT[0], TOP - 0.6, OUT[1] - 0.5], X]]), mat(PLAIN, `varying vec3 vP, vN; uniform float uOn, uTime; void main() { float k = (vP.y - ${BED.toFixed(2)}) / 2.75, w = mix(0.15, 0.5, k), a = abs(vN.y > 0.5 ? vP.x - ${OUT[0].toFixed(3)} : vP.z - ${OUT[1].toFixed(3)}) / w; gl_FragColor = vec4(vec3(1.0, 0.70, 0.40) * smoothstep(1.0, 0.1, a) * (1.0 - k) * (1.0 - k) * 0.55 * uOn, 1.0); }`, beamU, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  const well = still(new THREE.Mesh(sheets([bed(OUT[0] - 0.4, OUT[0] + 0.4, OUT[1] - 0.4, OUT[1] + 0.4)]).translate(0, -0.035, 0), mat(PLAIN, `varying vec3 vP, vN; uniform sampler2D tShed; uniform vec3 uEye; uniform float uTime; void main() { vec3 d = normalize(vP - uEye); d = normalize(d + 0.10 * vec3(sin(vP.z * 60.0 + uTime * 2.0), 0.0, cos(vP.x * 55.0 + uTime * 1.7))); d.y = min(d.y, -0.25); vec3 c = env(tShed, yaw(normalize(d), -0.349), 2.0); gl_FragColor = show(c * 1.1 * vec3(1.1, 0.95, 0.75) + vec3(0.75, 0.50, 0.26) * smoothstep(0.3, 1.6, length(vP - uEye))); }`, { tShed: val(T.shed) })));
  const bubbles = 340, bub = new Float32Array(bubbles * 4); for (let i = 0; i < bubbles; i++) bub.set([rnd(i, 1), rnd(i, 2), rnd(i, 3), rnd(i, 4)], i * 4);
  const bubG = new THREE.InstancedBufferGeometry(), card = new THREE.PlaneGeometry(1, 1); bubG.index = card.index; bubG.setAttribute("position", card.attributes.position); bubG.setAttribute("aB", new THREE.InstancedBufferAttribute(bub, 4)); bubG.instanceCount = bubbles;
  const bubU = { uDrop: val(0), uAt: val(new V3()), tSky: val(T.sky) }, foam = still(new THREE.Mesh(bubG, mat(`attribute vec4 aB; uniform float uDrop, uTime; uniform vec3 uAt; varying vec2 vQ; varying float vA, vS;
    void main() { float a = aB.x * 6.2832, r = 0.10 + 0.75 * sqrt(aB.y) * (0.35 + uDrop), up = aB.z * 1.5 - 1.25 + uDrop * (0.5 + 1.2 * aB.w); vec3 c = uAt + vec3(cos(a) * r, up, sin(a) * r); c.xz += 0.03 * vec2(sin(uTime * 3.0 + aB.x * 40.0), cos(uTime * 2.6 + aB.y * 40.0)); float s = 0.008 + 0.05 * aB.w * aB.w * aB.w; vS = aB.w;
      vA = smoothstep(${(TOP + 0.02).toFixed(2)}, ${(TOP - 0.05).toFixed(2)}, c.y) * (1.0 - smoothstep(0.45, 1.0, uDrop)) * smoothstep(0.0, 0.03, uDrop); vQ = position.xy * 2.0; vec4 v = viewMatrix * vec4(c, 1.0); v.xy += position.xy * s * vec2(1.0, 0.88); gl_Position = projectionMatrix * v; }`, `varying vec2 vQ; varying float vA, vS; void main() { float r = length(vQ); if (r > 1.0 || vA < 0.01) discard; float rim = smoothstep(0.55, 0.98, r) * smoothstep(1.0, 0.94, r), top = smoothstep(0.35, 0.0, length(vQ - vec2(-0.30, 0.42))); gl_FragColor = vec4(vec3(0.80, 0.97, 0.98) * (0.35 + 0.65 * top + rim * 0.4), (0.10 + rim * 0.75 + top * 0.9) * vA); }`, bubU, { depthWrite: false, transparent: true })));
  basin.renderOrder = 1; lid.renderOrder = under.renderOrder = 2; bass.renderOrder = 0; well.renderOrder = 1; shafts.renderOrder = 4; beam.renderOrder = 5; foam.renderOrder = 6; sea.add(basin, lid, under, bass, well, shafts, beam, foam); for (const o of [lid, under, shafts, beam, foam]) o.layers.set(1); eye.layers.enable(1);

  /* ---------- 4. the warehouse: 600 pallets ---------- */
  const shed = new THREE.Scene(), roof = [[-9, 0], [-9, 5.2], [-6.4, 7.4], [-2.4, 8.7], [2.6, 8.7], [6.8, 7.4], [9.5, 5.2], [9.5, 0]], W0 = -17.6, W1 = 21, ends: [number[], number[], number[], number[], number[]][] = [];
  for (const x of [W0, W1]) for (let i = 0; i < 3; i++) { const a = roof[i], c = roof[i + 1], d = roof[6 - i], e = roof[7 - i]; ends.push([[x, a[1], a[0]], [x, e[1], e[0]], [x, d[1], d[0]], [x, c[1], c[0]], [1, 0, 0]]); }
  const SHEDL = `uniform sampler2D tShed; vec3 seen(vec3 d, float lod) { return env(tShed, yaw(d, -0.349), lod) * 0.72; }
    const vec4 ROWS = vec4(-3.87, -0.15, 3.57, 7.29); // the middle of each double row
    float open(vec2 p) { vec4 z = abs(p.y - ROWS) - 0.86; float d = min(min(z.x, z.y), min(z.z, z.w)), e = max(-15.7 - p.x, p.x - 16.4); d = max(d, 0.0); float a = 1.0 - 0.62 * exp(-d * 1.7) - 0.25 * exp(-d * 9.0); return mix(a, 1.0, smoothstep(0.0, 2.5, e)); }`;
  const barn = still(new THREE.Mesh(sheets([[[W0, 0, -9], [W1, 0, -9], [W1, 0, 9.5], [W0, 0, 9.5], Y], ...roof.slice(1).map((c, i): [number[], number[], number[], number[], number[]] => { const a = roof[i]; return [[W0, a[1], a[0]], [W1, a[1], a[0]], [W1, c[1], c[0]], [W0, c[1], c[0]], [0, 0, i < 3 ? 1 : -1]]; }), ...ends]),
    mat(PLAIN, `varying vec3 vP, vN; ${SHEDL} void main() { vec3 d = normalize(vP - vec3(0.0, 1.6, 0.0)); vec3 c = seen(d, fine(d, 4096.0)); if (vP.y < 0.01) c *= open(vP.xz); gl_FragColor = show(c); }`, { tShed: val(T.shed) })));
  /* A pallet of tiles near the aisle is built box by box, one further away is a picture of the same. Four picture pieces: brown box, white box, lid, plank. */
  const crate = (near: boolean) => {
    const p: number[] = [], n: number[] = [], u: number[] = [], add = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, pic: number, rep: number[], seed: number, lid_: boolean) => {
      const f = (c: number[][], m: number[], kindOf: number, r: number[]) => { const uv = [[0, 1], [1, 1], [1, 0], [0, 0]]; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...c[i]); n.push(...m, seed); u.push(uv[i][0] * r[0], uv[i][1] * r[1], kindOf); } };
      f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], pic, [rep[0], rep[1]]); f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], pic, [rep[0], rep[1]]); f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], pic, [rep[2], rep[1]]); f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], pic, [rep[2], rep[1]]);
      if (lid_) f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], pic > 2 ? 3 : 2, [rep[0], rep[2]]);
    };
    if (near) {
      for (const z of [-0.4, -0.07, 0.26]) add(-0.6, 0.6, 0, 0.022, z, z + 0.14, 3, [1, 0.1, 0.2], 0.1, false);
      for (const z of [-0.4, -0.07, 0.26]) for (const x of [-0.6, -0.07, 0.46]) add(x, x + 0.14, 0.022, 0.1, z + 0.01, z + 0.13, 3, [0.2, 0.2, 0.2], 0.3, false);
      for (let i = 0; i < 5; i++) add(-0.6, 0.6, 0.1, 0.144, -0.4 + i * 0.165, -0.4 + i * 0.165 + 0.135, 3, [1, 0.08, 0.2], 0.4 + i * 0.1, true);
      for (let y = 0; y < 6; y++) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const s = rnd(i + y * 5, j + 3), dx = (s - 0.5) * 0.012, dz = (rnd(j, i + y * 7) - 0.5) * 0.016; add(-0.59 + i * 0.296 + dx, -0.59 + i * 0.296 + 0.29 + dx, 0.144 + y * 0.15, 0.144 + y * 0.15 + 0.148, -0.39 + j * 0.392 + dz, -0.39 + j * 0.392 + 0.386 + dz, 0, [1, 1, 1], s, y === 5); }
    } else { add(-0.6, 0.6, 0, 0.144, -0.4, 0.4, 4, [1, 1, 1], 0.5, false); add(-0.59, 0.594, 0.144, 1.042, -0.39, 0.39, 0, [4, 6, 2], 0.5, true); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aN", new THREE.Float32BufferAttribute(n, 4)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 3)); return g;
  };
  const nearby: number[] = [], distant: number[] = [], ROW = [-4.3, -3.44, -0.58, 0.28, 3.14, 4.0, 6.86, 7.72], pickCol = 12; let extra = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 25; c++) {
    let high = 3; const v = rnd(r * 3.1, c * 1.7); if (r === 3 && c === pickCol) high = 1; else if (v < 0.13) high = 2; else if (v > 0.87) high = 4; extra += 3 - high;
    const x = -15 + c * 1.28, one_ = (r > 1 && r < 6) && c > 3 && c < 21;
    for (let l = 0; l < high; l++) (one_ ? nearby : distant).push(x + (rnd(c, r + l) - 0.5) * 0.05, l * 1.05, ROW[r] + (rnd(r, c + l) - 0.5) * 0.04, Math.floor(rnd(c + l * 3, r * 7) * 2) + high * 10);
  }
  for (let i = 0; extra > 0; i++, extra--) distant.push(-15 + ((i * 7) % 25) * 1.28, 3 * 1.05, ROW[i % 2 ? 7 : 0], 40 + (i % 2));
  const pileM = mat(`attribute vec4 aN, aBox; attribute vec3 aU; varying vec3 vP, vU, vN; varying vec4 vS; void main() { vP = position + aBox.xyz; vU = aU; vN = aN.xyz; vS = vec4(aN.w, mod(aBox.w, 10.0), floor(aBox.w / 10.0), aBox.x * 1.7 + aBox.z + aBox.y); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    `varying vec3 vP, vU, vN; varying vec4 vS; uniform vec3 uEye; uniform sampler2D tBox; ${SHEDL}
    void main() {
      vec2 cell = floor(vU.xy), u = fract(vU.xy); float seed = fract(vS.x * 7.3 + hash(cell + vS.w)), kindOf = vU.z; bool white = vS.y > 0.5, plank = kindOf > 2.5; if (kindOf > 3.5) { u.x = fract(u.x * 3.0); }
      vec2 at = plank ? vec2(0.5, 0.5) : kindOf > 1.5 ? vec2(0.0, 0.5) : vec2(white ? 0.5 : 0.0, 0.0), dx = dFdx(vU.xy) * 0.5, dy = dFdy(vU.xy) * 0.5; vec3 c = textureGrad(tBox, at + clamp(u, 0.01, 0.99) * 0.5, dx, dy).rgb; c *= c; if (white && !plank) { float k = hash(vec2(floor(vS.w * 3.0), 4.0)); vec3 body = k < 0.3 ? vec3(0.62, 0.30, 0.17) : k < 0.6 ? vec3(0.72, 0.67, 0.58) : k < 0.8 ? vec3(0.36, 0.37, 0.38) : vec3(0.74, 0.72, 0.70); c = kindOf > 1.5 ? body * (0.75 + 0.25 * noise(vP.xz * 9.0)) : c * body; }
      if (!white && kindOf < 0.5 && seed > 0.45) { vec2 v = vec2(u.x, 0.62 + u.y * 0.36); if (abs(u.y - 0.5) < 2.0) c = pow(textureGrad(tBox, vec2(u.x, v.y) * 0.5, dx, dy * 0.36).rgb, vec3(2.0)); } c *= 0.70 + 0.42 * seed; if (kindOf > 3.5) { float y = vU.y, x = abs(fract(vU.x * 3.0 - 0.0) - 0.5); c *= y < 0.16 || y > 0.70 ? 1.0 : x < 0.36 ? 0.10 : 0.8; }
      float w = max(fwidth(vU.x), fwidth(vU.y)), e = min(min(u.x, 1.0 - u.x), min(u.y, 1.0 - u.y)); if (!plank && !white) c *= mix(1.0, 0.45 + 0.55 * smoothstep(0.0, 0.035 + w, e), 1.0 - smoothstep(0.3, 0.8, w)); // the gap between two boxes
      float tall = vS.z * 1.05, depth = clamp(vP.y / tall, 0.0, 1.0); vec3 l = seen(vN, 9.0) * 0.75 + seen(vec3(0, 1, 0), 9.0) * 0.18; vec3 d = vP - uEye;
      if (abs(vN.z) > 0.5) { float mid = min(min(abs(vP.z - ROWS.x), abs(vP.z - ROWS.y)), min(abs(vP.z - ROWS.z), abs(vP.z - ROWS.w))); l *= mid < 0.25 ? 0.07 : 0.24 + 0.76 * depth * depth; } else if (abs(vN.x) > 0.5) l *= 0.10 + 0.16 * depth * depth + (vP.x > 15.5 ? 0.8 : 0.0); else l *= vP.y > tall - 0.1 ? 1.25 : 0.10 + 0.14 * depth;
      l += vec3(1.0, 0.93, 0.80) * max(0.0, vN.x) * 0.35 * smoothstep(-6.0, 16.0, vP.x); c *= l * 1.8; float haze = 1.0 - exp(-length(d) * 0.014); gl_FragColor = show(mix(c, vec3(0.62, 0.56, 0.48), haze));
    }`, { tShed: val(T.shed), tBox: val(T.box) });
  const pile = (g: THREE.InstancedBufferGeometry, a: number[]) => { g.setAttribute("aBox", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = a.length / 4; return still(new THREE.Mesh(g, pileM)); };
  const stock = new THREE.InstancedMesh(tileG, mat(TILEV.replaceAll("modelMatrix", "instanceMatrix"), TILEF, tileU, { side: THREE.FrontSide }), 90), mx = new THREE.Matrix4(), qx = new THREE.Quaternion(); stock.frustumCulled = false; { let i = 0; for (const z of [0.5, 0.36]) for (let j = 0; j < 45; j++) { qx.setFromEuler(new THREE.Euler(0, -Math.PI / 2 + (rnd(j, z) - 0.5) * 0.03, 0)); stock.setMatrixAt(i++, mx.compose(new V3(-0.02 + j * 0.0122, 1.092 + 0.0008 * rnd(z, j), z), qx, new V3(1, 1, 1))); } }
  shed.add(barn, pile(crate(true), nearby), pile(crate(false), distant), stock, pick);

  return { eye, one, street, holed, back, set, pick, hall, sea, shed, wallU, tileU, glazed, floorU, wet, bassU, bass, lid, under, pane, paneU, beamU, bubU, foam, throat, all };
}

const aim = new V3(), up = new V3(0, 1, 0), ray = new THREE.Matrix4(), at = new V3(), next = new V3(), ex = new V3(), ey = new V3(), ez = new V3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), mm = new THREE.Matrix4(), unit = new V3(1, 1, 1), old = new V3();
const way = (p: number, o: THREE.Vector3) => o.set(along(WAY, p, 1), along(WAY, p, 2), along(WAY, p, 3));

/** Draws the pool as the top of the water sees it: mirrored when the camera is under water, straight when it is above. */
const peek = new THREE.PerspectiveCamera(), ahead = new V3();
function glass(F: Film, gl: THREE.WebGLRenderer, tall: boolean) {
  const { eye, one, pane } = F, under = eye.position.y < TOP, was = gl.getRenderTarget(), seen = one.uEye.value; F.under.visible = under; F.lid.visible = !under;
  eye.getWorldDirection(ahead); peek.position.copy(eye.position); peek.up.copy(eye.up); if (under) { peek.position.y = 2 * TOP - eye.position.y; ahead.y *= -1; } peek.lookAt(ahead.add(peek.position)); peek.near = 0.05; peek.far = 40; peek.fov = Math.min(eye.fov * 1.25, 110); peek.aspect = eye.aspect; peek.updateProjectionMatrix(); peek.updateMatrixWorld(true);
  F.paneU.uPane.value.multiplyMatrices(peek.projectionMatrix, peek.matrixWorldInverse); seen.set(peek.position.x, under ? peek.position.y : TOP, peek.position.z); one.uRaw.value = 1; pane.setSize(tall ? 512 : 1024, tall ? 1024 : 512);
  gl.setRenderTarget(pane); gl.clear(); gl.render(F.sea, peek); gl.setRenderTarget(was); one.uRaw.value = 0; seen.copy(eye.position);
}

/** Sets everything for one place on the scroll and draws it. */
export function act(F: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, hgt: number, sx: number, sy: number) {
  const { eye, one } = F, K = p < AT.splash ? CAM : p < AT.drop ? DEEPCAM : p < AT.home ? SHEDCAM : ENDCAM, v = (c: number) => along(K, p, c), tall = w / hgt < 1, sway = p < 0.03 ? 0.012 : p < 0.1 ? 0.001 : p < 0.4 ? 0.05 : p < AT.splash ? 0.004 : p < 0.72 ? 0.06 : p < AT.drop ? 0.01 : p < 0.87 ? 0.06 : 0.006;
  eye.position.set(v(1), v(2), v(3)); aim.set(v(4), v(5), v(6)); eye.fov = v(7) * (tall ? 1.3 : 1); eye.aspect = w / hgt;
  if (tall && (p < 0.06 || p > AT.home)) { const k = p < 0.06 ? 1 - part(p, 0.02, 0.06) : part(p, AT.home, 0.985); aim.y += 0.085 * k; aim.z -= 0.02 * k; }
  eye.up.copy(up); eye.lookAt(aim); eye.updateMatrix(); ex.setFromMatrixColumn(eye.matrix, 0); ey.setFromMatrixColumn(eye.matrix, 1); eye.position.addScaledVector(ex, sx * sway).addScaledVector(ey, -sy * sway); eye.lookAt(aim);
  eye.updateMatrixWorld(true); eye.updateProjectionMatrix(); if (!tall) eye.projectionMatrix.elements[8] -= 0.42 * (1 - part(p, 0.012, 0.062)); one.uEye.value.copy(eye.position); one.uTime.value = time; ray.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert();
  (F.back.material as THREE.ShaderMaterial).uniforms.uRay.value.copy(ray);
  const flash = Math.max(part(p, AT.drop - 0.012, AT.drop - 0.001) * (1 - part(p, AT.drop, AT.drop + 0.012)), 0), wetFlash = part(p, AT.splash - 0.004, AT.splash) * (1 - part(p, AT.splash, AT.splash + 0.009)) * 0.85;
  one.uFade.value = Math.max(flash, wetFlash); if (flash > 0) one.uVeil.value.set(1, 0.93, 0.8); else one.uVeil.value.set(0.72, 0.95, 0.95);
  gl.autoClear = false; gl.clear();
  if (p < 0.112 || p >= AT.home) {
    const end = p >= AT.home; F.glazed.uTurn.value = end ? TURN[1] : TURN[0]; F.glazed.uPlace.value = end ? 1 - part(p, AT.home, AT.home + 0.012) : 0; F.tileU.uLight.value = 1; F.set.visible = end; F.wallU.uWarm.value = end ? 0 : 1; F.wallU.uFocus.value = eye.position.distanceTo(aim);
    const t = F.wallU.uTouch.value; ez.set(sx, -sy, 0.5).applyMatrix4(ray).sub(eye.position); const k = (FACE - eye.position.x) / ez.x; t.set(eye.position.z + ez.z * k, eye.position.y + ez.y * k, p < 0.05 || p > 0.96 ? 1 : 0, 0); gl.render(F.street, eye);
  }
  if (p > 0.004 - 1 && p < AT.dive + 0.006) { F.floorU.uLay.value = lin(p, AT.lay[0], AT.lay[1]); gl.render(F.hall, eye); }
  if (p > AT.lay[0] && p < AT.drop) {
    const wake = lin(p, AT.wake[0], AT.wake[1]), B = F.bassU; B.uWake.value = wake; way(p, at); way(p + 0.004, next);
    // lying in the floor its head points to +z, its back to -x and its side up; awake it swims upright along its way
    mm.makeBasis(ex.set(0, 0, 1), ey.set(-1, 0, 0), ez.set(0, -1, 0)); q0.setFromRotationMatrix(mm); ex.copy(next).sub(at); if (ex.lengthSq() < 1e-7) ex.set(0, 0, 1); ex.normalize(); ez.crossVectors(ex, up).normalize(); ey.crossVectors(ez, ex); mm.makeBasis(ex, ey, ez); q1.setFromRotationMatrix(mm); q0.slerp(q1, part(p, 0.518, 0.56));
    B.uFrame.value.compose(at, q0, unit); way(p + 0.02, old); old.sub(next).normalize(); B.uSwim.value.set(time * 3.2 + p * 260, part(p, 0.535, 0.6), Math.max(-1, Math.min(1, old.clone().cross(ex).y)) * part(p, 0.55, 0.6)); B.uGone.value = part(p, 0.715, 0.745);
    F.bass.visible = p > 0.4; F.beamU.uOn.value = part(p, 0.55, 0.66); F.foam.visible = p > AT.splash - 0.002 && p < 0.53; F.bubU.uDrop.value = lin(p, AT.splash, 0.53); F.bubU.uAt.value.set(along(DEEPCAM, Math.min(p, 0.485), 1) - 0.25, TOP - 0.35, GAP[1]);
    glass(F, gl, tall); gl.render(F.sea, eye);
  }
  if (p >= AT.drop && p < AT.home) {
    F.glazed.uPlace.value = 1; F.tileU.uLight.value = 1.15; const r = part(p, 0.876, 0.9), c = part(p, 0.895, AT.home - 0.001), front = ez.copy(aim).sub(eye.position).normalize();
    at.set(PICK[0] - 0.02, 1.092, 0.36).lerp(next.set(PICK[0] - 0.08, 1.30, 0.62), r); q0.setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)); q1.copy(eye.quaternion); q0.slerp(q1, part(p, 0.884, 0.915)); next.copy(eye.position).addScaledVector(front, 0.0595); at.lerp(next, c * c); F.pick.matrix.compose(at, q0, unit); F.pick.matrixWorldNeedsUpdate = true; gl.render(F.shed, eye);
  }
}
