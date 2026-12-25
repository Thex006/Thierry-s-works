import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* One film: the record player, the inside of the groove, the crate, and every item in stock as one giant record.
   Player and crate are in decimetres. Inside the groove one unit is a tenth of a millimetre, the space from one groove to the next. */
type Head = { at: Record<string, [number, string, number[]]>; n: number; m: number; box: number[]; top: number };
type Deck = Head & { pivot: number[]; axis: number[]; tip: number[]; front: number[]; floor: number; paper: number; disc: number; plate: number; env: number; wave: { at: number; n: number; rate: number } };
type Crate = Head & { paper: number };
type Bin<H> = { head: H; get: (k: string) => Uint8Array | Int8Array | Uint16Array | Int16Array | Float32Array };
const KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, int16: Int16Array, float32: Float32Array } as const;

async function bin<H extends Head>(url: string): Promise<Bin<H>> {
  const r = await fetch(url), b = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as H;
  return { head, get: (k) => { const [o, t, s] = head.at[k]; return new KIND[t as keyof typeof KIND](b, 4 + n + o, s.reduce((x, y) => x * y, 1)); } };
}
const FILES = ["env", "silver", "paper", "disc", "plate", "paper2", "crate", "cratebump", "sleeves", "crowd"] as const;
export async function load() {
  const [deck, crate, ...pics] = await Promise.all([bin<Deck>("/set/deck.bin"), bin<Crate>("/set/crate.bin"), ...FILES.map(async (f) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none" }))]);
  return { deck, crate, pic: Object.fromEntries(FILES.map((f, i) => [f, pics[i] as ImageBitmap])) as Record<(typeof FILES)[number], ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const val = <V,>(value: V) => ({ value }), V3 = THREE.Vector3, rad = Math.PI / 180;
export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h));
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}

const SEEN = /* glsl */ `
  uniform sampler2D tEnv; uniform float uEnv, uDim; const float PI = 3.14159265;
  /** what the studio looks like in that direction, sharp or blurred */
  vec3 seen(vec3 d, float rough) { vec2 q = vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, acos(clamp(d.y, -1.0, 1.0)) / PI); vec3 e = textureLod(tEnv, q, rough * 7.0).rgb; return e * e * e * uEnv; }
  float grey(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }`;
const SKY = /* glsl */ `
  uniform float uDim; const float PI = 3.14159265;
  /** the same studio, seen from inside the groove: a lamp low ahead like an evening sun, two soft ones at the sides */
  vec3 seen(vec3 d, float rough) {
    float e = max(d.y, 0.0), a = acos(clamp(dot(d, vec3(0.0, 0.2079, -0.9781)), -1.0, 1.0)), s = 0.012 + rough * 0.42;
    vec3 c = vec3(0.40, 0.007, 0.009) * exp(-e * 6.5) + vec3(0.13, 0.002, 0.006) * exp(-e * 1.7) + vec3(0.010, 0.0008, 0.0015);
    c += vec3(5.2, 4.5, 3.7) * (1.0 - smoothstep(0.115 - s, 0.115 + s, a)) / (1.0 + s * s * 26.0) + vec3(1.0, 0.085, 0.055) * exp(-a * 5.2) + vec3(0.40, 0.009, 0.011) * exp(-a * 2.1);
    float k = 5.0 / (0.25 + rough); c += vec3(2.1, 1.65, 1.6) * (pow(max(dot(d, vec3(-0.74, 0.62, -0.25)), 0.0), k) + pow(max(dot(d, vec3(0.74, 0.62, -0.25)), 0.0), k));
    return c * smoothstep(-0.09, 0.03, d.y);
  }
  float grey(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }`;
const END = "\n  gl_FragColor.rgb *= uDim;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
//            red lacquer, black, steel, dark metal, white print, cartridge, four wires, paper, vinyl, diamond
const COLOUR = [[0.6, 0.004, 0.009], [0.012, 0.012, 0.013], [0.86, 0.86, 0.88], [0.06, 0.06, 0.066], [0.8, 0.8, 0.78], [0.7, 0.7, 0.68], [0.02, 0.09, 0.5], [0.02, 0.35, 0.1], [0.6, 0.02, 0.02], [0.75, 0.75, 0.75], [0.66, 0.008, 0.012], [0.01, 0.01, 0.011], [0.9, 0.95, 1]].map((c) => new V3(...(c as [number, number, number])));
const FEEL = [[0.05, 0], [0.3, 0], [0.16, 1], [0.3, 1], [0.5, 0], [0.22, 0], [0.4, 0], [0.4, 0], [0.4, 0], [0.4, 0], [0.85, 0], [0.2, 0], [0.04, 1]].map(([r, m]) => new THREE.Vector2(r, m));

export const STOCK = 7319, SLEEVES = 36, FLIPS = 13;
const PITCH = 8.8; // samples of the recording for every step of 0.1 mm: 44 100 a second at half a metre a second

export function make(gl: THREE.WebGLRenderer, kit: Kit, font: string) {
  const scene = new THREE.Scene(), H = kit.deck.head;
  const tex = (p: ImageBitmap, srgb: boolean, more?: (t: THREE.Texture) => void) => { const t = new THREE.Texture(p as unknown as HTMLImageElement); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; more?.(t); t.needsUpdate = true; return t; };
  const round = (p: ImageBitmap) => val(tex(p, false, (t) => { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 1; })), all = { tEnv: round(kit.pic.env), uEnv: val(H.env), uDim: val(1) };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, o: THREE.Object3D) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; o.add(x); return x; };
  const sets = { deck: new THREE.Group(), groove: new THREE.Group(), crate: new THREE.Group(), crowd: new THREE.Group() }; scene.add(...Object.values(sets));

  /** Undoes the packing: differences to numbers, corners in the order the triangles use them. */
  const shape = <T extends Head>(b: Bin<T>) => {
    const { n, m, box } = b.head, un = (k: string) => { const d = b.get(k), o = new Uint8Array(n); for (let i = 0, s = 0; i < n; i++) o[i] = s = (s + d[i]) & 255; return o; }, un2 = (k: string) => { const h = b.get(`${k}h`), l = b.get(`${k}l`), o = new Uint16Array(n); for (let i = 0, s = 0; i < n; i++) o[i] = s = (s + (h[i] << 8) + l[i]) & 65535; return o; };
    const P = [un2("p0"), un2("p1"), un2("p2")], O = [un("n0"), un("n1")], L = [un("l0"), un("l1"), un("l2")], pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), light = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) { pos[i * 3 + j] = box[j] + (P[j][i] / 65535) * box[j + 3]; light[i * 4 + j] = L[j][i]; }
      let x = ((O[0][i] << 24) >> 24) / 127, y = ((O[1][i] << 24) >> 24) / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (t < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } const s = 127 / Math.hypot(x, y, z); nor[i * 4] = x * s; nor[i * 4 + 1] = y * s; nor[i * 4 + 2] = z * s;
    }
    const f = [b.get("i0"), b.get("i1"), b.get("i2")], idx = new Uint32Array(m); for (let i = 0, hi = -1; i < m; i++) { const v = hi + 1 - (f[0][i] | (f[1][i] << 8) | (f[2][i] << 16)); idx[i] = v; if (v > hi) hi = v; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true)); g.setAttribute("light", new THREE.BufferAttribute(light, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return { g, un2 };
  };

  /* ---------- the record player ---------- */
  const d = shape(kit.deck), kind = kit.deck.get("kind"), k4 = new Uint8Array(H.n * 4); for (let i = 0; i < H.n; i++) { k4[i * 4] = kind[i] & 15; k4[i * 4 + 1] = kind[i] >> 4; } d.g.setAttribute("kind", new THREE.BufferAttribute(k4, 4));
  const uLift = val(0), uSpin = val(0), plate = val(tex(kit.pic.plate, false)), disc = val(tex(kit.pic.disc, false));
  add(d.g, new THREE.ShaderMaterial({
    uniforms: { ...all, uLift, uPivot: val(new V3(...H.pivot)), uAxis: val(new V3(...H.axis)), uTop: val(H.top), uPlate: val(H.plate), tPlate: plate, tSilver: round(kit.pic.silver), uColour: val(COLOUR), uFeel: val(FEEL), uFloor: val(H.floor) },
    vertexShader: /* glsl */ `attribute vec4 kind; attribute vec3 light; uniform float uLift, uTop; uniform vec3 uPivot, uAxis; varying vec3 vAt, vN, vLight; flat varying float vKind, vArm;
      vec3 turn(vec3 v, float a) { return v * cos(a) + cross(uAxis, v) * sin(a) + uAxis * dot(uAxis, v) * (1.0 - cos(a)); }
      void main() { vAt = position; vN = normal; if (kind.y > 0.5) { vAt = turn(vAt - uPivot, uLift) + uPivot; vN = turn(vN, uLift); } vLight = light * light * uTop; vKind = kind.x; vArm = kind.y; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
    fragmentShader: /* glsl */ `${SEEN} uniform vec3 uColour[13]; uniform vec2 uFeel[13]; uniform sampler2D tPlate, tSilver; uniform float uPlate, uFloor; varying vec3 vAt, vN, vLight; flat varying float vKind, vArm;
      void main() {
        int k = int(vKind + 0.5); vec3 c = uColour[k], n = normalize(vN), v = normalize(cameraPosition - vAt), l = vLight; vec2 f = uFeel[k]; vec3 g = normalize(cross(dFdx(vAt), dFdy(vAt))); if (dot(g, v) < 0.0) g = -g; if (k == 0 && g.y > 0.985) n = vec3(0.0, 1.0, 0.0); if (vArm > 0.5 && (k == 1 || k == 5)) n = g; if (dot(n, v) < 0.0) n = -n;
        if (k == 0 && n.y > 0.95) { vec3 s = texture2D(tPlate, vec2((vAt.x - 0.4614) / 4.56 + 0.5, (vAt.z - 0.0046) / 3.56 + 0.5)).rgb; l = s * s * uPlate; }
        float nv = max(dot(n, v), 0.0), open = clamp(grey(l) * 1.7, 0.0, 1.0); vec3 f0 = mix(vec3(0.045), c, f.y), F = f0 + (max(vec3(1.0 - f.x), f0) - f0) * pow(1.0 - nv, 5.0), r = reflect(-v, n), e; if (k == 0) e = seen(r, f.x); else { e = textureLod(tSilver, vec2(atan(r.x, -r.z) / (2.0 * PI) + 0.5, acos(clamp(r.y, -1.0, 1.0)) / PI), f.x * 7.0).rgb; e *= e * e * uEnv; }
        if (r.y < 0.0 && vAt.y < -0.12) e = mix(e, vec3(0.5, 0.004, 0.008) * clamp(1.1 - (vAt.y - uFloor) * 0.5, 0.35, 1.0), smoothstep(0.0, -0.15, r.y)); // the sides see the red paper
        gl_FragColor = vec4(c * (1.0 - f.y) * l + F * e * mix(0.25 + 0.75 * open, 1.0, 0.25), 1.0); ${END} }`,
  }), sets.deck);
  /* the record */
  const VINYL = /* glsl */ `
    /** light from a record: the walls of thousands of grooves mirror the lamps to both sides, which draws the long bright wedges */
    vec3 vinyl(vec3 out_, vec3 v, float spread) { vec3 s = vec3(0.0); for (int i = 0; i < 7; i++) { float t = (float(i) - 3.0) / 3.0 * spread; vec3 n = normalize(vec3(0.0, 1.0, 0.0) + out_ * t), r = reflect(-v, n); if (r.y > 0.0) s += seen(r, 0.6) * (1.25 - abs(float(i) - 3.0) * 0.17); } return s / 7.0; }`;
  const label = val(labelPicture(font)), lathe = new THREE.LatheGeometry([[0.036, 0], [0.5, 0], [0.62, 0], [1.0, 0], [1.46, 0], [1.485, 0.003], [1.497, 0.001], [1.504, -0.008], [1.497, -0.018]].map(([x, y]) => new THREE.Vector2(x, y)), 160);
  const record = add(lathe, new THREE.ShaderMaterial({
    uniforms: { ...all, tDisc: disc, uDisc: val(H.disc), tLabel: label, uSpin, uClose: val(0) }, side: THREE.DoubleSide,
    vertexShader: "varying vec3 vAt, vN; void main() { vAt = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }",
    fragmentShader: /* glsl */ `${SEEN} ${VINYL} uniform sampler2D tDisc, tLabel; uniform float uDisc, uSpin; varying vec3 vAt, vN;
      float line(float x) { return fract(sin(x * 91.7) * 4375.5); }
      void main() {
        float r = length(vAt.xz), a = atan(vAt.z, vAt.x); vec3 v = normalize(cameraPosition - vAt), o = vec3(vAt.x, 0.0, vAt.z) / max(r, 1e-4), l = texture2D(tDisc, vAt.xz / 3.04 + 0.5).rgb; l *= l * uDisc; float open = clamp(grey(l) * 0.62, 0.0, 1.0), nv = max(v.y, 0.0), F = 0.05 + 0.95 * pow(1.0 - nv, 5.0); vec3 c;
        float wob = 0.0016 * sin(a + uSpin), q = r + wob; // no record is pressed quite in the middle
        if (r < 0.5) { float s = sin(uSpin), k = cos(uSpin); vec2 p = mat2(k, s, -s, k) * vAt.xz; c = texture2D(tLabel, p * vec2(1.0, 1.0) + 0.5).rgb * l * 0.82 + seen(reflect(-v, vec3(0.0, 1.0, 0.0)), 0.55) * F * 0.5 * open; c *= 1.0 - 0.25 * smoothstep(0.008, 0.0, abs(r - 0.34)); }
        else {
          float in_ = smoothstep(0.612, 0.622, q) * smoothstep(1.462, 1.456, q), gap = 1.0; for (int i = 0; i < 5; i++) gap *= smoothstep(0.004, 0.0065, abs(q - (0.77 + float(i) * 0.139 + 0.02 * sin(float(i) * 7.0)))); in_ *= gap;
          float x = q / 0.001 + a / (2.0 * PI), w = fwidth(x), fine = smoothstep(0.26, 0.07, w); vec3 wide = vinyl(o, v, 0.85) * (0.75 + 0.25 * line(floor(q * 210.0))) * (0.86 + 0.14 * sin(q * 330.0 + sin(q * 47.0) * 6.0));
          float u = fract(x) - 0.5, side = smoothstep(0.31, 0.27, abs(u)) * sign(u); vec3 n = normalize(vec3(0.0, 1.0, 0.0) - o * side * 0.9), rr = reflect(-v, n); vec3 one = seen(rr, 0.22) * smoothstep(-0.05, 0.25, rr.y) * (abs(side) > 0.5 ? smoothstep(0.02, 0.1, abs(u)) : 1.0);
          vec3 flat_ = seen(reflect(-v, vec3(0.0, 1.0, 0.0)), 0.3); flat_ *= 1.0 / (1.0 + 0.25 * grey(flat_)); c = mix(flat_, mix(wide, one, fine), in_) * (F * 0.9 + 0.045 * in_) * (0.2 + 0.8 * open) + vec3(0.0045, 0.0042, 0.0045) * l;
          c *= 1.0 - 0.75 * smoothstep(1.488, 1.503, r) * step(vN.y, 0.6);
        }
        gl_FragColor = vec4(c, 1.0); ${END} }`,
  }), sets.deck);
  /* red paper, rolled up behind */
  const roll: [number, number][] = [[-60, 0], ...Array.from({ length: 20 }, (_, i): [number, number] => [-20 + i * 1.79, 0]), ...Array.from({ length: 16 }, (_, i): [number, number] => [14 + 9 * Math.sin((i / 15) * Math.PI / 2), 9 - 9 * Math.cos((i / 15) * Math.PI / 2)]), [23, 60]], pg = new THREE.PlaneGeometry(1, 1, 1, roll.length - 1), pp = pg.getAttribute("position");
  for (let j = 0; j < roll.length; j++) for (let i = 0; i < 2; i++) pp.setXYZ(j * 2 + i, i ? 500 : -500, roll[j][1] + H.floor, -roll[j][0]);
  const PAPER = (size: number) => /* glsl */ `${SEEN} uniform sampler2D tPaper; uniform float uPaper; varying vec3 vAt; varying vec2 vUv; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() { vec3 l = texture2D(tPaper, vec2(vAt.x, vAt.z) / ${size.toFixed(1)} + 0.5).rgb; l *= l * uPaper; vec3 c = vec3(0.66, 0.0055, 0.011) * l; c *= 1.0 + (h(floor(gl_FragCoord.xy)) - 0.5) * 0.05; gl_FragColor = vec4(c, 1.0); ${END} }`, FLOOR = "varying vec3 vAt; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
  add(pg, new THREE.ShaderMaterial({ uniforms: { ...all, tPaper: val(tex(kit.pic.paper, false)), uPaper: val(H.paper) }, vertexShader: FLOOR, fragmentShader: PAPER(40), side: THREE.DoubleSide }), sets.deck);

  /* ---------- inside the groove ---------- */
  const raw = kit.deck.get("wave") as Int16Array, N = raw.length, wave = new Float32Array(N); for (let i = 0; i < N; i++) wave[i] = raw[i] / 32000;
  const tWave = new THREE.DataTexture(wave, N, 1, THREE.RedFormat, THREE.FloatType); tWave.wrapS = THREE.RepeatWrapping; tWave.needsUpdate = true;
  const noise = (() => { const s = 256, o = new Uint8Array(s * s * 4), a = new Float32Array(s * s); for (let oct = 0, f = 4, g = 1; oct < 6; oct++, f *= 2, g *= 0.6) { const r = Array.from({ length: f * f }, (_, i) => rnd(i, oct + 3)); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = (x / s) * f, v = (y / s) * f, i = Math.floor(u), j = Math.floor(v), e = u - i, w = v - j, ee = e * e * (3 - 2 * e), ww = w * w * (3 - 2 * w), q = (m: number, n: number) => r[((j + n) % f) * f + ((i + m) % f)]; a[y * s + x] += g * (mix(mix(q(0, 0), q(1, 0), ee), mix(q(0, 1), q(1, 1), ee), ww) - 0.5); } } for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = y * s + x, dx = a[y * s + ((x + 1) % s)] - a[i], dy = a[((y + 1) % s) * s + x] - a[i]; o.set([128 + dx * 700, 128 + dy * 700, 128 + a[i] * 90, 255], i * 4); } const t = new THREE.DataTexture(o, s, s); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
  const under = { uDim: all.uDim }, G = { tWave: val(tWave), uAmp: val(0.36), uHalf: val(0.31), uWide: val(1.3), uGo: val(0), uHot: val(new V3()), uGlow: val(0), uInk: val(0), tNoise: val(noise), tCrowd: val(tex(kit.pic.crowd, true)) };
  const WAVE = /* glsl */ `uniform sampler2D tWave; uniform float uAmp, uHalf, uWide;
      float at(float i) { return texelFetch(tWave, ivec2(int(mod(i, ${N}.0)), 0), 0).r; }
      float sway(float k, float z) { float i = -z * ${PITCH} + k * 311.0, f = fract(i); i = floor(i); float a = at(i - 1.0), b = at(i), c = at(i + 1.0), d = at(i + 2.0); return uAmp * (b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - d + f * (3.0 * (b - c) + d - a)))); }
      float deep(float u) { float d = uHalf - sqrt(u * u + 0.0012); return -0.5 * (d + sqrt(d * d + 0.0004)); }`;
  const HOT = /* glsl */ `uniform vec3 uHot; uniform float uGlow, uFog, uDim0;
      vec3 hot(vec3 at_, vec3 n, vec3 v, float gloss) { vec3 l = uHot - at_; float d = dot(l, l); l /= sqrt(d); vec3 h = normalize(l + v); return vec3(1.0, 0.36, 0.13) * uGlow * (max(dot(n, l), 0.0) * 0.02 + gloss * pow(max(dot(n, h), 0.0), 60.0)) / (d + 0.05); }
      vec3 haze(vec3 c, vec3 at_) { float d = distance(at_, cameraPosition); return mix(c, vec3(0.42, 0.012, 0.014) * uDim0, (1.0 - exp(-d * d * 0.00011)) * uFog); }`;
  const fog = { uFog: val(1), uDim0: val(1) };
  const us: number[] = []; for (let k = -15; k <= 15; k++) for (const u of Math.abs(k) < 2 ? [-0.5, -0.42, -0.36, -0.33, -0.31, -0.29, -0.26, -0.21, -0.14, -0.08, -0.04, -0.015, 0.015, 0.04, 0.08, 0.14, 0.21, 0.26, 0.29, 0.31, 0.33, 0.36, 0.42] : [-0.5, -0.335, -0.31, -0.28, -0.03, 0.03, 0.28, 0.31, 0.335]) us.push(k, u); us.push(15, 0.5);
  const rows: number[] = []; for (let z = -14; z < -2; z += 0.8) rows.push(z); for (let z = -2, s = 0.07; z < 110; s = Math.min(1.1, s * (z > 2 ? 1.03 : 1)), z += s) rows.push(z);
  const gw = us.length / 2, gp = new Float32Array(gw * rows.length * 3), gi: number[] = []; rows.forEach((z, j) => { for (let i = 0; i < gw; i++) { gp.set([us[i * 2], us[i * 2 + 1], z], (j * gw + i) * 3); if (i < gw - 1 && j < rows.length - 1) { const a = j * gw + i; gi.push(a, a + 1, a + gw, a + 1, a + gw + 1, a + gw); } } });
  const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(gp, 3)); gg.setIndex(gi);
  add(gg, new THREE.ShaderMaterial({
    uniforms: { ...under, ...G, ...fog },
    vertexShader: /* glsl */ `${WAVE} uniform float uGo; varying vec3 vAt; varying vec2 vK; void main() { float z = -floor(uGo * 4.0) * 0.25 - position.z; vK = vec2(position.x, position.y); vAt = vec3((position.x + position.y) * uWide + sway(position.x, z), deep(position.y * uWide), z); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
    fragmentShader: /* glsl */ `${SKY} ${WAVE} ${HOT} uniform sampler2D tNoise, tCrowd; uniform float uInk; varying vec3 vAt; varying vec2 vK;
      void main() {
        float k = floor(vK.x + vK.y + 0.5), u = (vK.x + vK.y - k) * uWide, z = vAt.z, e = 0.03, wide = fwidth(vK.x + vK.y); vec3 v = normalize(cameraPosition - vAt); float far = distance(cameraPosition, vAt);
        float s1 = (sway(k, z + e) - sway(k, z - e)) / (2.0 * e), h1 = (deep(u + 0.004) - deep(u - 0.004)) / 0.008; vec3 n = normalize(vec3(-h1, 1.0, s1 * h1));
        vec2 q = vec2(u + abs(h1) * u, z); vec3 b1 = texture2D(tNoise, q * vec2(1.7, 0.045) + k * 0.37).rgb - 0.5, b2 = texture2D(tNoise, q * vec2(3.1, 1.7)).rgb - 0.5; float near = smoothstep(9.0, 1.0, far); n = normalize(n + vec3(b1.x * 0.085 + b2.x * 0.05 * near, 0.0, b1.y * 0.02 + b2.y * 0.05 * near));
        float nv = max(dot(n, v), 0.0), F = 0.05 + 0.5 * pow(1.0 - nv, 4.4); vec3 r = reflect(-v, n);
        // from down here the wall on the other side hides part of the light
        float side = r.x > 0.0 ? uHalf - u : uHalf + u, rim = -vAt.y / max(side, 0.02), up = r.y / max(length(r.xz) * abs(r.x) / max(length(r.xz), 1e-3), 0.02), clear = mix(smoothstep(rim * 0.55, rim * 1.35 + 0.05, up), 1.0, smoothstep(-0.02, 0.0, vAt.y)); clear *= smoothstep(-0.05, 0.12, r.y);
        vec3 c = seen(normalize(r + vec3(0.0, 0.04, 0.0)), 0.07 + 0.35 * smoothstep(0.0, 0.6, wide)) * F * mix(0.03, 1.0, clear); float deepness = clamp(-vAt.y / uHalf, 0.0, 1.0); c += vec3(0.011, 0.0085, 0.009) * (1.0 - 0.8 * deepness) * (0.8 + b2.z);
        c *= vec3(0.8, 0.95, 1.0) * mix(0.3, 1.25, smoothstep(0.015, 0.3, grey(c))); c += hot(vAt, n, v, 0.55);
        // on the way out the ridges take the colours of record sleeves
        if (uInk > 0.0) { vec2 s = vec2(mod(k * 5.0 + 3.0, 8.0), mod(floor(k * 0.7 + 9.0), 8.0)); vec3 ink = textureLod(tCrowd, (s + 0.5) / 8.0, 6.0).rgb; ink = pow(ink, vec3(1.35)); c = mix(c, ink * mix(0.95, 0.05, smoothstep(-0.005, -0.07, vAt.y)) * smoothstep(0.0, 0.05, uWide * 0.5 - abs(u)), uInk); }
        gl_FragColor = vec4(haze(c, vAt), 1.0); ${END} }`,
  }), sets.groove);
  /* the studio above, as a sky */
  const sky = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { ...under, uInv: val(new THREE.Matrix4()), uDim0: fog.uDim0 }, depthWrite: false, depthTest: false, vertexShader: "varying vec3 vD; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(position.xy, 1.0, 1.0); vD = a.xyz / a.w - cameraPosition; gl_Position = vec4(position.xy, 0.9999, 1.0); }", fragmentShader: `${SKY} varying vec3 vD; uniform float uDim0; void main() { vec3 d = normalize(vD); vec3 c = seen(normalize(vec3(d.x, max(d.y, 0.012), d.z)), 0.03); gl_FragColor = vec4(c * uDim0, 1.0); ${END} }` }), sets.groove); sky.renderOrder = -5;
  /* the needle: a polished diamond, as big as a tower from here */
  const pin: [number, number][] = [[0, -0.16], [0.045, -0.153], [0.085, -0.135], [0.12, -0.105], [0.143, -0.07], [0.158, -0.03], [0.17, 0.01], [0.62, 0.95], [1.12, 1.95], [1.5, 2.72], [1.62, 2.95], [1.7, 3.3], [1.7, 26]], needle = new THREE.Group(); sets.groove.add(needle);
  const GEM = "varying vec3 vAt, vN, vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; vP = position; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }";
  add(new THREE.LatheGeometry(pin.map(([x, y]) => new THREE.Vector2(x, y)), 96), new THREE.ShaderMaterial({ uniforms: { ...under, ...G, ...fog }, vertexShader: GEM, fragmentShader: /* glsl */ `${SKY} ${HOT} varying vec3 vAt, vN, vP;
      /** where the light goes on: out of the stone, or mirrored back inside by the wall on the other side */
      vec3 through(vec3 t, vec3 n, float k) { vec3 m = n; for (int i = 0; i < 3; i++) { vec2 f = normalize(t.xz + 1e-5); m = normalize(vec3(m.xz - 2.0 * dot(m.xz, f) * f, m.y).xzy); if (dot(m, t) < 0.0) m = -m; vec3 o = refract(t, -m, k); if (dot(o, o) > 0.5) return seen(o, 0.03) * (1.0 - 0.25 * float(i)); t = reflect(t, -m); } return seen(t, 0.2) * 0.35; }
      void main() { vec3 v = normalize(cameraPosition - vAt), n = normalize(vN); float nv = max(dot(n, v), 0.0), F = 0.17 + 0.83 * pow(1.0 - nv, 5.0); vec3 c = seen(reflect(-v, n), 0.02) * F, inside; inside.r = through(refract(-v, n, 1.0 / 2.40), n, 2.40).r; inside.g = through(refract(-v, n, 1.0 / 2.43), n, 2.43).g; inside.b = through(refract(-v, n, 1.0 / 2.47), n, 2.47).b;
        c += inside * (1.0 - F) * vec3(0.9, 0.95, 1.0) + vec3(0.02, 0.012, 0.014); c += vec3(1.0, 0.4, 0.16) * uGlow * 0.35 * exp(-max(vP.y + 0.1, 0.0) * 3.0);
        gl_FragColor = vec4(haze(c, vAt), 1.0); ${END} }` }), needle);
  /* a hair across the groove, and dust like boulders */
  const lock = new THREE.CatmullRomCurve3([[-17, 0.38, -33.5], [-9, 0.42, -31.2], [-3, 0.5, -29.6], [0, 0.55, -29], [3.4, 0.5, -28.7], [9, 0.41, -29.4], [17, 0.38, -31.4]].map(([x, y, z]) => new V3(x, y, z)));
  add(new THREE.TubeGeometry(lock, 200, 0.36, 28), new THREE.ShaderMaterial({ uniforms: { ...under, ...G, ...fog }, vertexShader: GEM.replace("varying vec3 vAt, vN, vP;", "varying vec3 vAt, vN, vP; varying vec2 vUv;").replace("vP = position;", "vP = position; vUv = uv;"), fragmentShader: /* glsl */ `${SKY} ${HOT} varying vec3 vAt, vN, vP; varying vec2 vUv; uniform sampler2D tNoise;
      void main() { vec3 v = normalize(cameraPosition - vAt), n = normalize(vN); vec3 w = texture2D(tNoise, vec2(vUv.x * 9.0, vUv.y * 2.0)).rgb - 0.5; float s = vUv.x * 95.0 + w.z * 1.5 + 0.35 * sin(vUv.y * 25.0), f = fract(s), lip = smoothstep(0.88, 1.0, f); n = normalize(n + vec3((f - 0.55) * 0.45 - lip * 0.9 + w.x, w.y, w.x) * 0.55);
        float nv = max(dot(n, v), 0.0); vec3 r = reflect(-v, n), c = vec3(0.17, 0.058, 0.02) * (0.25 + 0.9 * max(n.y, 0.0)) * (0.8 + w.z * 1.4) * (1.0 - 0.5 * lip); c += seen(r, 0.33) * (0.05 + 0.5 * pow(1.0 - nv, 4.0)) * smoothstep(-0.3, 0.3, r.y); c += vec3(0.5, 0.12, 0.03) * pow(1.0 - nv, 3.0) * 0.35; c += hot(vAt, n, v, 0.1) * 6.0;
        gl_FragColor = vec4(haze(c, vAt), 1.0); ${END} }` }), sets.groove);
  const ball = new THREE.IcosahedronGeometry(1, 7); ball.deleteAttribute("normal"); ball.deleteAttribute("uv"); const rock = mergeVertices(ball), rp = rock.getAttribute("position"); for (let i = 0; i < rp.count; i++) { const a = new V3().fromBufferAttribute(rp, i), t = [1.3, 2.7, 5.3, 9.1].reduce((s, f, j) => s + (Math.sin(a.x * f + j * 1.7) * Math.sin(a.y * f * 1.1 + j) + Math.sin(a.z * f * 0.9 + j * 2.3) * Math.cos(a.x * f * 1.2)) * [0.2, 0.13, 0.06, 0.035][j], 1); a.multiplyScalar(Math.max(0.5, t)); rp.setXYZ(i, a.x, a.y, a.z); } rock.computeVertexNormals();
  const dust = new THREE.InstancedMesh(rock, new THREE.ShaderMaterial({ uniforms: { ...under, ...G, ...fog }, vertexShader: "varying vec3 vAt, vN, vP; varying float vI; void main() { mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.0); vAt = w.xyz; vP = position; vN = mat3(m) * normal; vI = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: /* glsl */ `${SKY} ${HOT} varying vec3 vAt, vN, vP; varying float vI; uniform sampler2D tNoise;
      void main() { vec3 v = normalize(cameraPosition - vAt), n = normalize(vN), w = texture2D(tNoise, vP.xy * 0.45 + vI * 0.13).rgb - 0.5, w2 = texture2D(tNoise, vP.zy * 1.3 + 0.4).rgb - 0.5; n = normalize(n + vec3(w.x + w2.x, w.y, w2.y) * 0.9); vec3 base = mix(vec3(0.36, 0.31, 0.27), mix(vec3(0.6, 0.57, 0.54), vec3(0.16, 0.13, 0.12), step(0.6, fract(vI * 0.37))), step(0.4, fract(vI * 0.61)));
        vec3 l = vec3(0.10, 0.02, 0.022) + vec3(1.05, 0.97, 0.94) * pow(max(dot(n, normalize(vec3(-0.6, 0.75, -0.35))), 0.0), 1.2) + vec3(0.5, 0.1, 0.09) * max(dot(n, vec3(0.8, 0.3, -0.4)), 0.0); vec3 c = base * l * (0.75 + 1.2 * (w.z + w2.z)) * smoothstep(-1.3, 0.2, vP.y) + hot(vAt, n, v, 0.05) * 18.0 * base; gl_FragColor = vec4(haze(c, vAt), 1.0); ${END} }` }), 130);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 130; i++) { const s = 0.025 + 0.13 * rnd(i, 1) ** 3, k = Math.floor(rnd(i, 2) * 14) - 7, z = -rnd(i, 3) * 78; q.setFromEuler(e.set(rnd(i, 4) * 6, rnd(i, 5) * 6, rnd(i, 6) * 6)); m.compose(new V3((k + 0.5) * 1.3 + (rnd(i, 7) - 0.5) * 0.3, s * 0.55, z), q, new V3(s, s * 0.8, s * 1.1)); dust.setMatrixAt(i, m); } } dust.frustumCulled = false; sets.groove.add(dust);

  /* ---------- the crate ---------- */
  const c = shape(kit.crate), cu = [c.un2("u0"), c.un2("u1")], uv = new Float32Array(kit.crate.head.n * 2); for (let i = 0; i < kit.crate.head.n; i++) for (let j = 0; j < 2; j++) uv[i * 2 + j] = cu[j][i] / 65535; c.g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const crate = add(c.g, new THREE.ShaderMaterial({
    uniforms: { ...all, tSkin: val(tex(kit.pic.crate, true)), tBump: val(tex(kit.pic.cratebump, false)), uTop: val(kit.crate.head.top) }, side: THREE.DoubleSide,
    vertexShader: "attribute vec3 light; uniform float uTop; varying vec3 vAt, vN, vLight; varying vec2 vUv; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; vN = normal; vUv = uv; vLight = light * light * uTop; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `${SEEN} uniform sampler2D tSkin, tBump; varying vec3 vAt, vN, vLight; varying vec2 vUv;
      vec3 bend(vec3 n, vec3 at, vec2 uv, vec2 s) { vec3 a = dFdx(at), b = dFdy(at); vec2 c = dFdx(uv), d = dFdy(uv); vec3 p = cross(b, n), q = cross(n, a), t = p * c.x + q * d.x, u = p * c.y + q * d.y; float k = max(dot(t, t), dot(u, u)); return k == 0.0 ? n : normalize((t * s.x - u * s.y) * inversesqrt(k) + n * sqrt(max(0.05, 1.0 - dot(s, s)))); }
      void main() { vec3 v = normalize(cameraPosition - vAt), n = normalize(vN), b = texture2D(tBump, vUv).rgb, c = texture2D(tSkin, vUv).rgb; if (dot(n, v) < 0.0) n = -n; n = bend(n, vAt, vUv, b.xy * 2.0 - 1.0); float nv = max(dot(n, v), 0.0), F = 0.04 + 0.6 * pow(1.0 - nv, 5.0); vec3 r = reflect(-v, n);
        gl_FragColor = vec4(c * (vLight * 1.9 + vec3(0.17, 0.05, 0.05)) + seen(r, b.b) * F * (0.2 + 0.8 * clamp(grey(vLight) * 1.6, 0.0, 1.0)) * smoothstep(-0.2, 0.1, r.y), 1.0); ${END} }`,
  }), sets.crate);
  const floor = add(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...all, tPaper: val(tex(kit.pic.paper2, false)), uPaper: val(kit.crate.head.paper), uBig: val(0) }, vertexShader: FLOOR, fragmentShader: PAPER(24).replace("uniform float uPaper;", "uniform float uPaper, uBig;").replace("vec3 c = vec3(0.66", "float r = length(vAt.xz), far = length(vAt.xz - vec2(30.0, 16.0)) / 150.0; l = mix(l, vec3(0.92, 0.80, 0.78), smoothstep(6.5, 11.5, r)); l = mix(l, vec3(1.2, 1.06, 1.04) * mix(0.16, 1.0, smoothstep(0.55, 1.35, far)) * mix(1.0, 0.7, smoothstep(1.2, 3.4, far)), uBig); vec3 c = vec3(0.66") }), sets.crate);
  const BOX = new THREE.BoxGeometry(3.15, 3.15, 0.036); BOX.translate(0, 1.575, 0);
  const sleeves = val(tex(kit.pic.sleeves, true, (t) => { t.anisotropy = 8; })), uCard = val(Array.from({ length: SLEEVES }, () => new THREE.Vector4())), uIn = val(1);
  const stack = new THREE.InstancedMesh(BOX, new THREE.ShaderMaterial({
    uniforms: { ...all, tSleeves: sleeves, tCrowd: G.tCrowd, uCard, uIn }, vertexShader: /* glsl */ `uniform vec4 uCard[${SLEEVES}]; varying vec3 vAt, vN, vP; varying vec2 vUv; flat varying float vI, vUp; void main() { vec4 a = uCard[gl_InstanceID]; float s = sin(a.x), c = cos(a.x); mat3 m = mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); vP = position; vAt = m * position + vec3(a.w, a.y, a.z); vN = m * normal; vUv = uv; vI = float(gl_InstanceID); vUp = a.y; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
    fragmentShader: /* glsl */ `${SEEN} uniform sampler2D tSleeves, tCrowd; uniform float uIn; varying vec3 vAt, vN, vP; varying vec2 vUv; flat varying float vI, vUp;
      void main() { vec3 v = normalize(cameraPosition - vAt), n = normalize(vN); vec2 q = vec2(vUv.x, 1.0 - vUv.y) * 0.988 + 0.006; float i = vI; vec2 gx = dFdx(q) / 4.0, gy = dFdy(q) / 4.0; vec3 c;
        if (i < 15.5) c = textureGrad(tSleeves, (q + vec2(mod(i, 4.0), floor(i / 4.0))) / 4.0, gx, gy).rgb; else { float j = 16.0 + mod(i * 7.0, 48.0); c = textureGrad(tCrowd, (q + vec2(mod(j, 8.0), floor(j / 8.0))) / 8.0, gx * 0.5, gy * 0.5).rgb; }
        vec3 pale = mix(vec3(0.62, 0.56, 0.46), c, 0.55); if (vP.z < 0.017) c = pale * (abs(vP.z) < 0.0175 ? 0.55 + 0.45 * smoothstep(0.018, 0.0, abs(vP.z)) : 1.0); // card inside, the back is plain
        float out_ = smoothstep(2.15, 2.8, vAt.y), front = step(0.5, n.z) * step(0.5, vI), gap = mix(1.0, smoothstep(-0.9, 0.0, vP.y - 3.15 + vUp * 0.8 + 0.1), front * (1.0 - smoothstep(0.35, 0.9, vUp)));
        float l = 0.25 + 1.0 * max(dot(n, normalize(vec3(-0.42, 0.62, 0.62))), 0.0) + 0.25 * max(n.y, 0.0); l *= mix(0.12, 1.0, out_) * mix(0.25, 1.0, gap); vec3 r = reflect(-v, n); float F = 0.04 + 0.5 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        gl_FragColor = vec4(c * l * vec3(1.05, 1.0, 0.98) + seen(r, 0.42) * F * 0.8 * out_ * gap * smoothstep(-0.1, 0.2, r.y), 1.0); ${END} }`,
  }), SLEEVES); { const m = new THREE.Matrix4(); for (let i = 0; i < SLEEVES; i++) stack.setMatrixAt(i, m); } stack.frustumCulled = false; sets.crate.add(stack);

  /* ---------- every item in stock, as one record ---------- */
  const quad = new THREE.InstancedBufferGeometry(), sheet = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); quad.setAttribute("position", sheet.getAttribute("position")); quad.setAttribute("uv", sheet.getAttribute("uv")); quad.setIndex(sheet.getIndex()); quad.instanceCount = STOCK;
  const end = new Float32Array(STOCK * 4), seed = new Float32Array(STOCK * 4); { const ring = 2.62, first = 3; let n = 0, r = first; const lens: number[] = []; for (let i = first; lens.reduce((a, b) => a + b, 0) < STOCK; i++) if (i !== 18) lens.push(Math.floor((2 * Math.PI * (i + 0.5) * ring) / ring)); // whole rings, one left free round the label
      for (const len of lens) { if (r === 18) r++; for (let i = 0; i < len && n < STOCK; i++, n++) { end.set([(r + 0.5) * ring, (i / Math.min(len, STOCK - (n - i))) * Math.PI * 2, 2.5, r < 18 ? 1 : 0], n * 4); seed.set([rnd(n, 1), rnd(n, 2), rnd(n, 3), Math.floor(rnd(n, 4) * 64)], n * 4); } r++; } }
  quad.setAttribute("end", new THREE.InstancedBufferAttribute(end, 4)); quad.setAttribute("seed", new THREE.InstancedBufferAttribute(seed, 4));
  const S = { uFly: val(0), uTurn: val(0), uDone: val(0), uMid: val(new V3(0, 9, 0)) };
  const crowd = add(quad, new THREE.ShaderMaterial({
    uniforms: { ...all, tCrowd: G.tCrowd, ...S }, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 end, seed; const float PI = 3.14159265; uniform float uFly, uTurn; uniform vec3 uMid; varying vec3 vAt, vN, vOut; varying vec2 vUv; flat varying vec3 vI; varying float vSet;
      mat3 spin(vec3 a, float t) { float s = sin(t), c = cos(t), k = 1.0 - c; return mat3(k * a.x * a.x + c, k * a.x * a.y + s * a.z, k * a.x * a.z - s * a.y, k * a.x * a.y - s * a.z, k * a.y * a.y + c, k * a.y * a.z + s * a.x, k * a.x * a.z + s * a.y, k * a.y * a.z - s * a.x, k * a.z * a.z + c); }
      void main() {
        float t = clamp(uFly * 1.75 - seed.x * 0.55 - end.x * 0.0016, 0.0, 1.0), e = t * t * (3.0 - 2.0 * t), a = end.y + uTurn - (1.0 - e) * (3.4 + seed.y * 1.6); vSet = smoothstep(0.86, 1.0, t);
        vec3 out_ = vec3(cos(a), 0.0, sin(a)), home = uMid + out_ * end.x, from = vec3((seed.y - 0.5) * 0.5, 3.0, (seed.z - 0.5) * 2.2), way = uMid + out_ * end.x * (0.25 + 0.75 * e) + vec3(0.0, (seed.z * 46.0 + 14.0) * sin(e * PI), 0.0), p = mix(from, way, smoothstep(0.0, 0.42, t));
        mat3 flat_ = mat3(-out_.z, 0.0, out_.x, 0.0, 1.0, 0.0, out_.x, 0.0, out_.z), m = flat_ * spin(normalize(seed.zxy - 0.45), (1.0 - e) * (5.0 + seed.z * 9.0) + 0.05 * (seed.y - 0.5));
        float size = end.z * mix(1.26, 1.0, e) * step(0.0001, t); vN = m * vec3(0.0, 1.0, 0.0); vOut = out_; vUv = uv; vI = vec3(seed.w, end.w, seed.x); vAt = p + m * position * size; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
    fragmentShader: /* glsl */ `${SEEN} ${VINYL} uniform sampler2D tCrowd; varying vec3 vAt, vN, vOut; varying vec2 vUv; flat varying vec3 vI; varying float vSet;
      void main() { vec2 q = vec2(vUv.x, 1.0 - vUv.y) * 0.98 + 0.01, w = fwidth(q); vec3 c = textureGrad(tCrowd, (q + vec2(mod(vI.x, 8.0), floor(vI.x / 8.0))) / 8.0, dFdx(q) / 8.0, dFdy(q) / 8.0).rgb, v = normalize(cameraPosition - vAt), n = normalize(vN); if (dot(n, v) < 0.0) { n = -n; c = c * 0.2 + vec3(0.3, 0.27, 0.22); }
        float l = 0.3 + 0.95 * max(dot(n, normalize(vec3(-0.42, 0.72, 0.5))), 0.0); vec3 loud = c * l; float g = grey(c);
        vec3 red = mix(vec3(0.72, 0.008, 0.014), vec3(1.0, 0.75, 0.7), smoothstep(0.35, 0.9, g) * 0.55) * (0.45 + 0.75 * g) * l, dark = c * c * 0.10 + (0.03 + 0.07 * vI.z) * vinyl(vOut, v, 0.8) * (0.55 + 0.9 * g); vec3 o = mix(loud, vI.y > 0.5 ? red : dark, vSet); gl_FragColor = vec4(o, 1.0); ${END} }`,
  }), sets.crowd);
  void record; void crate; void crowd;
  return { gl, scene, sets, H, wave, all, uLift, uSpin, G, fog, needle, sky, floor, uCard, S, stack };
}
export type Film = ReturnType<typeof make>;

/** The label in the middle: the record that is really playing. */
function labelPicture(font: string) {
  const s = 1024, c = document.createElement("canvas"); c.width = c.height = s; const x = c.getContext("2d")!; x.fillStyle = "#e5061b"; x.fillRect(0, 0, s, s); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
  const say = (t: string, y: number, size: number, w = 800) => { x.font = `${w} ${size}px ${font}`; x.fillText(t, 512, y); };
  say("musicland", 262, 104, 900); say("ALMÁSSY TÉR", 348, 30, 700); x.textAlign = "left"; x.font = `800 46px ${font}`; x.fillText("A oldal", 120, 512); x.textAlign = "right"; x.fillText("33⅓", 904, 512); x.textAlign = "center";
  say("BIHARI CSÁRDÁS", 690, 44); say("Sió Aladár és zenekara", 754, 32, 500); say("1920", 812, 32, 500);
  x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); x.arc(512, 512, 492, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- the film itself ---------- */
export const CUT = { groove: 0.225, crate: 0.6, fly: 0.8 };
//  scroll, camera x y z, looks at x y z, opening
const PLAYER = [[0, -1.4, 4.7, 6.1, 0.15, -0.25, 0.15, 34], [0.03, -1.4, 4.7, 6.1, 0.15, -0.25, 0.15, 34], [0.09, 2.5, 2.1, 4.0, 0.9, -0.05, 0.5, 34], [0.135, 1.2, 0.8, 2.7, 0.86, 0.1, 1.05, 32], [0.175, 0.3, 0.17, 1.6, 0.86, 0.055, 1.12, 34], [0.2, 0.36, 0.12, 1.48, 0.845, 0.025, 1.14, 30], [0.225, 0.74, 0.013, 1.23, 0.829, 0.004, 1.17, 26]];
//  scroll, how far, height, ahead to the needle, looks up or down, roll, opening
const RIDE = [[0.225, 0, 7.5, 17, -0.36, 0, 58], [0.255, 5, 2.6, 13, -0.2, 0, 60], [0.285, 13, 0.75, 13, -0.13, 0, 60], [0.33, 24, -0.1, 9, 0.05, 0, 62], [0.38, 34, -0.14, 10, 0.07, 0, 64], [0.42, 44, 0.3, 11, -0.06, 0, 62], [0.46, 54, 1.1, 14, -0.14, 0.05, 60], [0.5, 60, 2.4, 22, -0.3, 0.35, 58], [0.555, 64, 11.5, 60, -1.45, 1.45, 42], [0.6, 65, 12.6, 80, -1.5708, 1.5708, 40]];
//  scroll, camera x y z, looks at x y z, opening
const BOX = [[0.6, 0, 3.9, -0.3, 0, 3.0, -0.32, 40], [0.625, 0, 6.6, 0.4, 0, 2.6, -0.2, 40], [0.655, -1.3, 6.3, 6.4, 0.25, 2.55, 0, 36], [0.79, 0.6, 5.9, 6.9, 0.25, 2.65, 0, 36], [0.83, 0, 17, 19, 0, 4, 0, 46], [0.9, -40, 130, 180, 0, 6, 6, 40], [0.955, 10, 204, 196, 0, 0, 10, 36], [1, 14, 208, 192, 0, 0, 10, 36]];

const EYE = new V3(), LOOK = new V3(), UP = new V3(), M0 = new THREE.Matrix4();
export function act(s: Film, cam: THREE.PerspectiveCamera, p: number, time: number, w: number, h: number, sx = 0, sy = 0) {
  const { sets, G, uCard } = s, groove = p >= CUT.groove && p < CUT.crate, box = p >= CUT.crate, a = w / h, tall = a < 1; let fov = 40, near = 0.05, far = 700, shift = 0, rise = 0;
  sets.deck.visible = p < CUT.groove; sets.groove.visible = groove; sets.crate.visible = box; sets.crowd.visible = p > CUT.fly;
  s.uSpin.value = time * 3.49; // 33⅓ turns a minute
  s.all.uDim.value = groove ? part(p, CUT.groove, CUT.groove + 0.014) * (1 - 0.9 * part(p, CUT.crate - 0.008, CUT.crate)) : box ? 0.1 + 0.9 * part(p, CUT.crate, CUT.crate + 0.008) : 1 - part(p, CUT.groove - 0.012, CUT.groove - 0.001);
  if (p < CUT.groove) {
    const k = PLAYER, e = 1 - part(p, 0, 0.09); EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); fov = along(k, p, 7); s.uLift.value = 0.055 * (1 - part(p, 0.115, 0.165)); near = p > 0.17 ? 0.002 : 0.05;
    if (tall) { LOOK.x += 0.35 * e; EYE.sub(LOOK).multiplyScalar(1 + 0.62 * e).add(LOOK); rise = -0.2 * e + 0.12 * part(p, 0.1, 0.14) * (1 - part(p, 0.21, 0.224)); } else shift = -0.21 * e; EYE.x += sx * 0.25 * e; EYE.y -= sy * 0.15 * e; UP.set(0, 1, 0);
  } else if (groove) {
    const k = RIDE, go = along(k, p, 1), sway = (z: number) => { const i = -z * PITCH, n = s.wave.length, f = i - Math.floor(i), q = (j: number) => s.wave[(((Math.floor(i) + j) % n) + n) % n]; return G.uAmp.value * (q(0) * (1 - f) + q(1) * f); };
    const calm = (z: number) => [-0.9, -0.45, 0, 0.45, 0.9].reduce((t, o) => t + sway(z + o), 0) / 5, z = -go, y = along(k, p, 2), low = part(y, 1.5, -0.05), look = along(k, p, 4), roll = along(k, p, 5);
    G.uAmp.value = 0.36 * (1 - part(p, 0.52, 0.575)); G.uHalf.value = mix(0.31, 0.11, part(p, 0.53, 0.59)); G.uWide.value = mix(1.3, 1, part(p, 0.52, 0.58)); G.uInk.value = part(p, 0.535, 0.59); s.fog.uFog.value = 1 - part(p, 0.47, 0.54); G.uGo.value = go;
    EYE.set(calm(z) * low + sx * 0.05, y, z); LOOK.set(calm(z - 2.2) * low * 0.9 + sx * 0.12, y + Math.sin(look) * 2 - sy * 0.05, z - Math.cos(look) * 2); UP.set(-Math.sin(roll), Math.cos(roll) * (look < -1.2 ? 0 : 1), look < -1.2 ? -Math.cos(roll) : 0); if (UP.lengthSq() < 0.01) UP.set(-1, 0, 0); fov = along(k, p, 6); if (tall) fov = Math.min(84, fov * 1.25); near = 0.02; far = 160;
    const n = z - along(k, p, 3), shake = sway(n); s.needle.position.set(shake, -0.075 + 2.5 * part(p, 0.46, 0.52) * 4, n); s.needle.visible = p < 0.53; s.needle.rotation.z = -shake * 0.25; G.uHot.value.set(shake, -0.12, n + 0.22); G.uGlow.value = 1.6 * (1 - part(p, 0.45, 0.5)) * (0.75 + 0.5 * Math.abs(shake) / 0.36);
  } else {
    const k = BOX, step = Math.max(0, ((p - 0.655) / (CUT.fly - 0.012 - 0.655)) * FLIPS), t = part(p, CUT.fly, 0.945); EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); fov = along(k, p, 7); UP.set(0, 1, 0).lerp(new V3(0, 0, -1), 1 - part(p, 0.6, 0.635)).normalize();
    const lay = part(p, 0.625, 0.66) * (1 - part(p, 0.79, 0.83)), last = part(p, 0.9, 0.96); if (tall) { EYE.sub(LOOK).multiplyScalar(1 + 0.75 * lay + 0.62 * last).add(LOOK); rise = 0.16 * lay - 0.19 * last; } else shift = -0.17 * lay - 0.215 * last; EYE.x += sx * 0.3 * lay; near = p > 0.86 ? 4 : 0.05; far = p > 0.8 ? 900 : 60;
    for (let i = 0; i < SLEEVES; i++) {
      const q = step - i, up = p > 0.64 ? part(q, -0.45, 0.02) * (1 - part(q, 0.5, 0.86)) * part(p, 0.645, 0.665) * (1 - part(p, CUT.fly - 0.006, CUT.fly + 0.01)) : 0, over = part(q, 0.5, 1) * (i < FLIPS ? 1 : 0), jig = (rnd(i, 9) - 0.5) * 0.1, lean = (7 + rnd(i, 3) * 0.7) * rad;
      uCard.value[i].set(mix(mix(-lean, -3.5 * rad, up), (13 - i * 0.2) * rad, over), 0.05 + up * 1.18 + Math.sin(over * Math.PI) * 0.35, mix(0.48 - i * 0.044 + up * 0.05, 0.8 - i * 0.02, over), jig);
    }
    s.stack.visible = p < CUT.fly + 0.05; s.S.uFly.value = t; s.S.uTurn.value = time * 0.12 + p * 2.2; s.S.uMid.value.set(0, 9, 0); (s.floor.material as THREE.ShaderMaterial).uniforms.uBig.value = part(p, 0.84, 0.9);
  }
  cam.up.copy(UP); cam.position.copy(EYE); cam.lookAt(LOOK); if (cam.fov !== fov || cam.near !== near || cam.far !== far || cam.aspect !== a) { cam.fov = fov; cam.near = near; cam.far = far; cam.aspect = a; }
  if (Math.abs(shift) + Math.abs(rise) > 1e-4) cam.setViewOffset(w, h, shift * w, rise * h, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (groove) (s.sky.material as THREE.ShaderMaterial).uniforms.uInv.value.copy(M0.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse));
}
