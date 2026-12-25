import * as THREE from "three";
import { BAY, DEEP, NOISE } from "./water";

/* One film in three places: the counter in the shop, the sea under the ice, and Mount's Bay from the boat.
   The counter is a set of finished pictures with their depth, so it looks like a photo and costs almost nothing. The sea and the bay are live. */
type At = [number, string, number[]];
type Head = Record<string, { p: At; n: At; u: At; i: At; box: number[] }>;
type View = { name: string; p: number[]; t: number[]; f: number; asp: number; w: number; h: number; lo: number; hi: number; z: At };
const KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, uint32: Uint32Array, float32: Float32Array } as const;
async function bin<H>(url: string) {
  const r = await fetch(url), b = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as H, get: ([o, t, s]: At) => new KIND[t as keyof typeof KIND](b, 4 + n + o, s.reduce((x, y) => x * y, 1)) };
}
const SKINS = ["mackerel", "far", "bass", "bream", "dory", "gurnard", "flat", "ray", "cuttle", "mussels", "bed", "boulder", "boat", "sand", "bay"] as const;
type Skin = (typeof SKINS)[number];
const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none" });
export async function load(tall: boolean) {
  const set = tall ? "q" : "v", wide = tall ? "r0" : "w0", names = [wide, 0, 1, 2, 3, 4].map((n) => (n === wide ? wide : set + n));
  const [sea, rays, shots, ...pics] = await Promise.all([bin<Head>("/set/sea.bin"), bin<View[]>("/set/counter.bin"), Promise.all(names.map(picture)), ...SKINS.map(picture)]);
  return { sea, rays, shots, names, pic: Object.fromEntries(SKINS.map((f, i) => [f, pics[i]])) as Record<Skin, ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const val = <V,>(value: V) => ({ value }), V3 = THREE.Vector3;
export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h));
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}

/** Small waves as one tile that repeats: slopes in red and green. */
function ripples() {
  const N = 256, h = new Float32Array(N * N), out = new Uint8Array(N * N * 4);
  for (let w = 0; w < 46; w++) {
    const a = rnd(w, 1) * 6.283, k = 2 + Math.floor(Math.pow(rnd(w, 2), 1.7) * 21), kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), f = Math.hypot(kx, ky) || 1, m = 1 / Math.pow(f, 1.25), q = rnd(w, 3) * 6.283;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += m * Math.sin(((kx * x + ky * y) / N) * 6.2832 + q);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const s = 760, dx = h[y * N + ((x + 1) % N)] - h[y * N + x], dy = h[((y + 1) % N) * N + x] - h[y * N + x], i = (y * N + x) * 4;
    out[i] = Math.min(255, Math.max(0, 127.5 + dx * s)); out[i + 1] = Math.min(255, Math.max(0, 127.5 + dy * s)); out[i + 3] = 255;
  }
  const t = new THREE.DataTexture(out, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const SWELL = [[0.075, 0.62, 0.32, 0.9], [0.045, -0.75, 1.02, 1.35], [0.022, 2.1, 1.35, 1.9]];
/** Height and slopes of the long waves. The shader has the same sum. */
const swell = (x: number, z: number, t: number) => SWELL.reduce(([h, a, b], [A, kx, kz, w]) => { const q = kx * x + kz * z + w * t; return [h + A * Math.sin(q), a + A * kx * Math.cos(q), b + A * kz * Math.cos(q)]; }, [0, 0, 0]);
const SWELLS = `vec3 swell(vec2 p) { vec3 s = vec3(0.0); float q; ${SWELL.map(([A, kx, kz, w]) => `q = ${kx.toFixed(3)} * p.x + ${kz.toFixed(3)} * p.y + ${w.toFixed(3)} * uTime; s += vec3(${A.toFixed(4)} * sin(q), ${(A * kx).toFixed(4)} * cos(q), ${(A * kz).toFixed(4)} * cos(q));`).join(" ")} return s; }`;
/** The sea floor. The shader has the same sum. */
const FLOOR = -13, floor = (x: number, z: number) => FLOOR + 0.2 * Math.sin(x * 0.35 + 1) * Math.cos(z * 0.28) + 0.07 * Math.sin(x * 0.9 + z * 0.6);
const FLOORS = `float ground(vec2 p) { return ${FLOOR.toFixed(1)} + 0.2 * sin(p.x * 0.35 + 1.0) * cos(p.y * 0.28) + 0.07 * sin(p.x * 0.9 + p.y * 0.6); }`;

const PASS = "varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";
/** Any scan: unpacks it, bends it if it swims, puts it in its place. */
const BODY = /* glsl */ `
  attribute vec4 aP, aN; attribute vec2 aU; uniform vec3 uLo, uSize; uniform float uTime, uWave, uFlap, uBeat; varying vec3 vN, vAt; varying vec2 vU; varying float vA;
  #ifdef SHOAL
    attribute vec4 aA, aB; uniform vec3 uMid; uniform float uFlow;
  #endif
  void main() {
    vec3 q = uLo + uSize * aP.xyz, n = aN.xyz; vU = vec2(aU.x, 1.0 - aU.y); vA = aP.w; float ph;
    #ifdef SHOAL
      ph = aB.y * 40.0;
    #else
      ph = instanceMatrix[3].x * 3.0 + instanceMatrix[3].z * 5.0;
    #endif
    float t = smoothstep(-0.35, 0.5, q.x), a = uWave * t * t, s = q.x * 7.0 - uTime * uBeat + ph; q.z += a * sin(s); n.x -= a * 7.0 * cos(s) * n.z;
    if (uFlap > 0.0) { float e = abs(q.z) * 2.6, r = q.x * 9.0 - uTime * uBeat; q.y += uFlap * e * e * sin(r); n.x -= uFlap * e * e * 9.0 * cos(r) * n.y; }
    #ifdef SHOAL
      float r = aA.y * (1.0 + 0.10 * sin(uFlow * 0.5 + aA.x * 3.0 + aA.z)), g = aA.x + uFlow * aA.w / aA.y, l = 0.42 * aB.x;
      vec3 c = uMid + vec3(cos(g) * r, aA.z + 0.45 * sin(g * 2.0 + aB.y * 6.0) + 0.12 * sin(uTime * 0.9 + ph), sin(g) * r);
      vec3 F = normalize(vec3(-sin(g), 0.16 * cos(g * 2.0 + aB.y * 6.0) + aB.z, cos(g))), U = normalize(vec3(-cos(g) * aB.w, 1.0, -sin(g) * aB.w)), X = -F, Z = normalize(cross(X, U)); U = cross(Z, X);
      vec4 at = vec4(c + (X * q.x + U * q.y + Z * q.z) * l, 1.0); vN = X * n.x + U * n.y + Z * n.z;
    #else
      vec4 at = modelMatrix * (instanceMatrix * vec4(q, 1.0)); vN = mat3(modelMatrix) * (mat3(instanceMatrix) * n);
    #endif
    vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at;
  }`;
/** Skin under water: light from above, the silver sides mirror the sea around them. */
const SKIN = /* glsl */ `
  precision highp float; uniform sampler2D tMap; uniform float uSilver, uHide, uWarm; varying vec3 vN, vAt; varying vec2 vU; ${DEEP}
  void main() {
    vec3 a = texture2D(tMap, vU).rgb; a *= a; a = mix(a, vec3(0.30, 0.25, 0.17), uHide); float lum = dot(a, vec3(0.3, 0.55, 0.15));
    vec3 N = normalize(vN), V = normalize(uEye - vAt), L = lamp(vAt.y), R = reflect(-V, N); float up = N.y * 0.5 + 0.5, s = smoothstep(0.03, 0.30, lum) * uSilver, f = 0.03 + 0.55 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 light = mix(vec3(0.07, 0.19, 0.21), vec3(0.75, 1.02, 0.95), up * up); float sun = max(dot(N, SUN), 0.0);
    #ifdef NEAR
      sun *= 0.55 + 1.7 * net(vAt.xz * 1.6 + vAt.y * 0.4);
    #endif
    vec3 c = a * (light + sun * vec3(1.25, 1.3, 1.1)) * L * uWarm + water(R) * (s * 2.6 + f * 2.4) + L * s * pow(max(dot(R, SUN), 0.0), 7.0) * 2.2;
    gl_FragColor = show(fog(c, vAt));
  }`;
const GROUND = /* glsl */ `
  precision highp float; uniform sampler2D tMap; varying vec3 vAt; ${DEEP}${NOISE}
  void main() {
    vec2 q = vAt.xz; float far = length(vAt - uEye); vec3 a = texture2D(tMap, q * 0.42).rgb, b = texture2D(tMap, vec2(q.y, -q.x) * 0.13 + 0.3).rgb; a = mix(a, b, 0.4); a *= a * 2.0;
    float w = noise(q * 0.8) * 3.0 + noise(q * 2.7) * 0.8, r = sin(q.x * 13.0 + q.y * 17.0 + w * 2.6), slope = cos(q.x * 13.0 + q.y * 17.0 + w * 2.6) * exp(-far * 0.10);
    vec3 N = normalize(vec3(-0.30 * slope, 1.0, -0.40 * slope)); float sun = max(dot(N, SUN), 0.0) * (0.45 + 1.9 * net(q * 1.15));
    vec3 c = a * (vec3(0.42, 0.62, 0.60) * (0.8 + 0.2 * r) + sun * vec3(1.35, 1.4, 1.2)) * lamp(vAt.y);
    gl_FragColor = show(fog(c, vAt));
  }`;
/** The surface of the sea from below: a bright round window straight up, a mirror everywhere else. */
const ROOF = /* glsl */ `
  precision highp float; uniform sampler2D tWave; varying vec3 vAt; ${DEEP}
  void main() {
    vec3 d = normalize(vAt - uEye); vec2 q = vAt.xz, s = (texture2D(tWave, q * 0.10 + uTime * 0.012).rg + texture2D(tWave, q.yx * 0.27 - uTime * 0.021).rg - 1.0) * 0.62; s *= exp(-length(vAt - uEye) * 0.05);
    vec3 n = normalize(vec3(-s.x, -1.0, -s.y)); float c = dot(d, -n), k = 1.0 - 1.777 * (1.0 - c * c); vec3 m = water(reflect(d, n)) * 0.9, o = m;
    if (k > 0.0) { vec3 t = 1.333 * d + (1.333 * c - sqrt(k)) * n; float h = max(dot(normalize(t), normalize(vec3(-0.42, 0.86, -0.34))), 0.0), f = pow(1.0 - sqrt(k), 5.0); o = mix(vec3(0.050, 0.215, 0.225) * (0.6 + 0.6 * t.y) + vec3(2.3, 2.2, 1.8) * pow(h, 120.0) + vec3(0.07, 0.20, 0.17) * pow(h, 7.0), m, f); }
    gl_FragColor = show(fog(o, vAt));
  }`;

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const tall = kit.names[1] === "q0", views = kit.names.map((n) => kit.rays.head.find((v) => v.name === n)!), max = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const pic = (b: ImageBitmap, wrap = false) => { const t = new THREE.Texture(b); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = max; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const T = Object.fromEntries(SKINS.map((s) => [s, pic(kit.pic[s], s === "sand" || s === "boulder")])) as Record<Skin, THREE.Texture>, wave = ripples();
  const uTime = val(0), uEye = val(new V3()), common = { uTime, uEye };
  const shape = (k: string) => {
    const m = kit.sea.head[k], g = new THREE.BufferGeometry(); g.setAttribute("aP", new THREE.BufferAttribute(kit.sea.get(m.p), 4, true)); g.setAttribute("aN", new THREE.BufferAttribute(kit.sea.get(m.n), 4, true)); g.setAttribute("aU", new THREE.BufferAttribute(kit.sea.get(m.u), 2, true)); g.setIndex(new THREE.BufferAttribute(kit.sea.get(m.i), 1));
    return { g, uLo: val(new V3(...m.box.slice(0, 3))), uSize: val(new V3(...m.box.slice(3))) };
  };

  // ---- the counter: every picture on its own depth, two at a time (the outer row reaches further out, so no gap shows beside it)
  const counter = new THREE.Scene();
  const shots = views.map((v, i) => {
    const W = v.w, H = v.h, g = new THREE.BufferGeometry(), uv = new Float32Array((W + 1) * (H + 1) * 2), id = new Uint32Array(W * H * 6), z = kit.rays.get(v.z) as Uint16Array; let o = 0;
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { uv[o++] = x / W; uv[o++] = y / H; }
    o = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = y * (W + 1) + x; id.set([a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2], o); o += 6; }
    g.setAttribute("aU", new THREE.BufferAttribute(uv, 2)); g.setAttribute("aZ", new THREE.BufferAttribute(z, 1, true)); g.setIndex(new THREE.BufferAttribute(id, 1));
    const c = new THREE.PerspectiveCamera(v.f, v.asp); c.position.set(...(v.p as [number, number, number])); c.lookAt(...(v.t as [number, number, number])); c.updateMatrixWorld();
    const ty = Math.tan((v.f * Math.PI) / 360), map = pic(kit.shots[i]);
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { tMap: val(map), uCam: val(c.matrixWorld.clone()), uK: val(new THREE.Vector4(ty * v.asp, ty, v.lo, v.hi - v.lo)), uIn: val(1), uEdge: val(0) },
      vertexShader: "attribute vec2 aU; attribute float aZ; uniform mat4 uCam; uniform vec4 uK; varying vec2 vU; void main() { vU = aU; float z = uK.z + uK.w * aZ; vec2 o = vec2(aU.x * 2.0 - 1.0, 1.0 - aU.y * 2.0); o *= 1.0 + 0.3 * step(0.9999, abs(o)); gl_Position = projectionMatrix * viewMatrix * (uCam * vec4(o * uK.xy * z, -z, 1.0)); }",
      fragmentShader: "uniform sampler2D tMap; uniform float uIn, uEdge; varying vec2 vU; void main() { vec2 e = min(vU, 1.0 - vU); float a = mix(1.0, smoothstep(0.0, 0.13, min(e.x, e.y)), uEdge) * uIn; gl_FragColor = vec4(texture2D(tMap, vU, -0.4).rgb, a); }" });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.onBeforeRender = (r) => r.clearDepth(); counter.add(q);
    return { mesh: q, m, map, v, ty };
  });

  // ---- the sea
  const sea = new THREE.Scene(), under = { ...common, uGlow: val(1) };
  const skin = (map: THREE.Texture, s: ReturnType<typeof shape>, more: Record<string, number> = {}, defines: Record<string, string> = {}) => new THREE.ShaderMaterial({ defines, vertexShader: BODY, fragmentShader: SKIN, uniforms: { ...under, tMap: val(map), uLo: s.uLo, uSize: s.uSize, uWave: val(more.wave ?? 0), uFlap: val(more.flap ?? 0), uBeat: val(more.beat ?? 6), uSilver: val(more.silver ?? 0.4), uHide: val(0), uWarm: val(more.warm ?? 1), uMid: val(new V3(0, 0, 0)), uFlow } });
  const uFlow = val(0);
  const shoal = (k: "mackerel" | "far", n: number, r0: number, r1: number, seed: number) => {
    const s = shape(k), g = new THREE.InstancedBufferGeometry(); Object.entries(s.g.attributes).forEach(([a, b]) => g.setAttribute(a, b)); g.setIndex(s.g.index); g.instanceCount = n;
    const A = new Float32Array(n * 4), B = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const e = i + seed, y = mix(-10.6, -2.2, rnd(e, 3)), r = mix(r0, r1, Math.pow(rnd(e, 2), 0.8)) * (1 + 0.28 * Math.sin(y * 0.9)); A.set([rnd(e, 1) * 6.283, r, y, mix(0.85, 1.35, rnd(e, 4))], i * 4); B.set([mix(0.85, 1.15, rnd(e, 5)), rnd(e, 6), (rnd(e, 7) - 0.5) * 0.24, mix(-0.1, 0.5, rnd(e, 8))], i * 4); }
    g.setAttribute("aA", new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(B, 4));
    const m = new THREE.Mesh(g, skin(T[k], s, { wave: 0.075, beat: 11, silver: 1 }, { SHOAL: "1" })); m.frustumCulled = false; sea.add(m); return m;
  };
  const small = innerWidth < 800, crowd = [shoal("mackerel", small ? 60 : 90, 1.7, 2.9, 0), shoal("far", small ? 1100 : 1800, 2.6, 7.6, 500)];
  const herd = (k: Skin & string, n: number, more: Record<string, number>, near = true) => { const s = shape(k), m = new THREE.InstancedMesh(s.g, skin(T[k], s, more, near ? { NEAR: "1" } : {}), n); m.frustumCulled = false; sea.add(m); return m; };
  const e = new THREE.Euler(), quat = new THREE.Quaternion(), mat = new THREE.Matrix4(), one = new V3(), pos = new V3();
  /** Puts one animal in its place. Heads point to minus x, so a turn of 0 swims that way. */
  const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, turn: number, size: number, pitch = 0, roll = 0) => { m.setMatrixAt(i, mat.compose(pos.set(x, y, z), quat.setFromEuler(e.set(roll, turn, pitch, "YZX")), one.setScalar(size))); m.instanceMatrix.needsUpdate = true; };

  const rocks = herd("boulder", 15, { silver: 0, warm: 0.55 });
  [[-2.4, -3.4, 0.7], [-3.6, -4.8, 1.1], [0.4, -7.4, 0.9], [1.9, -8.8, 1.5], [6.4, -3.6, 0.6], [7.9, -5.2, 1.2], [9.4, -4.2, 1.6], [3.7, -11.5, 1.7], [6.0, -13.0, 1.5], [11.5, -9.0, 1.7], [-1.2, -10.5, 1.6], [12.4, -13.2, 2.1], [8.4, -15.5, 2.0], [-5.0, -9.0, 2.0], [2.6, -2.2, 0.35]].forEach(([x, z, s], i) => put(rocks, i, x, floor(x, z) - 0.30 * s, z, i * 2.1, s * 0.95, 0.2 * Math.sin(i * 3), 0.2 * Math.cos(i * 5)));
  const reef = herd("mussels", 2, { silver: 0.15, warm: 0.9 }); put(reef, 0, 1.5, floor(1.5, -6.6) + 0.0, -6.6, 0.6, 1.5); put(reef, 1, 7.0, floor(7, -7.7) + 0.02, -7.7, 2.4, 1.7);
  const weed = herd("bed", 2, { silver: 0.1, warm: 0.9 }); put(weed, 0, 4.6, floor(4.6, -7.2) - 0.02, -7.2, 1.1, 1.6); put(weed, 1, 9.4, floor(9.4, -7.3), -7.3, 3.9, 1.9);

  const sand = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 60, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...under, tMap: val(T.sand) }, vertexShader: `varying vec3 vAt; ${FLOORS} void main() { vec4 at = modelMatrix * vec4(position, 1.0); at.y = ground(at.xz); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`, fragmentShader: GROUND })); sand.frustumCulled = false; sea.add(sand);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(220, 220).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...under, tWave: val(wave) }, vertexShader: "varying vec3 vAt; void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }", fragmentShader: ROOF })); roof.frustumCulled = false; sea.add(roof);
  const back = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...under }, vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }", fragmentShader: `precision highp float; varying vec3 vD; ${DEEP} void main() { gl_FragColor = show(water(normalize(vD))); }` })); back.frustumCulled = false; back.renderOrder = 5; sea.add(back);
  // kelp
  const blade = new THREE.InstancedBufferGeometry(), strip = new THREE.PlaneGeometry(2, 1, 2, 20); blade.setAttribute("position", strip.attributes.position); blade.setIndex(strip.index);
  const K = small ? 170 : 300, kelp = new Float32Array(K * 4), kelp2 = new Float32Array(K * 4), spots = [[-3.2, -5.6], [-0.4, -9.6], [2.9, -10.4], [5.4, -11.6], [10.4, -6.0], [11.4, -10.2], [8.6, -13.4], [-4.8, -8.4], [6.9, -2.6], [13, -7.5], [0.6, -12.6]];
  for (let i = 0; i < K; i++) { const [sx, sz] = spots[i % spots.length], a = rnd(i, 11) * 6.283, r = Math.sqrt(rnd(i, 12)) * 1.1, x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r; kelp.set([x, floor(x, z) - 0.05, z, mix(1.1, 3.4, rnd(i, 13))], i * 4); kelp2.set([rnd(i, 14) * 6.283, rnd(i, 15) * 6.283, mix(0.07, 0.17, rnd(i, 16)), mix(0.2, 0.9, rnd(i, 17))], i * 4); }
  blade.setAttribute("aA", new THREE.InstancedBufferAttribute(kelp, 4)); blade.setAttribute("aB", new THREE.InstancedBufferAttribute(kelp2, 4)); blade.instanceCount = K;
  const forest = new THREE.Mesh(blade, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...under }, vertexShader: `attribute vec4 aA, aB; uniform float uTime; varying vec3 vAt, vN; varying vec2 vU;
    void main() { float v = position.y + 0.5, u = position.x, k = uTime * 0.55 + aB.y, w = aB.z * smoothstep(0.0, 0.18, v) * (1.0 - 0.75 * smoothstep(0.55, 1.0, v)); vec3 S = vec3(cos(aB.x), 0.0, sin(aB.x)), O = vec3(-S.z, 0.0, S.x);
      vec3 q = vec3(0.0, v * aA.w * (1.0 - 0.12 * v * aB.w), 0.0) + O * aB.w * v * v * aA.w * 0.45 + (O * sin(k + v * 2.6) + S * 0.5 * cos(k * 0.8 + v * 3.1)) * 0.16 * aA.w * v * v; q.x += 0.25 * v * v * aA.w * sin(uTime * 0.35);
      q += S * u * w + O * abs(u) * w * 0.55 * sin(v * 38.0 * aA.w * 0.4 + aB.y * 3.0 + u * 2.0); vN = normalize(O + vec3(0.0, -0.25, 0.0) + S * u * 0.6 + S * 0.35 * cos(v * 38.0 * aA.w * 0.4 + aB.y * 3.0)); vAt = aA.xyz + q; vU = vec2(u, v); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
    fragmentShader: `precision highp float; varying vec3 vAt, vN; varying vec2 vU; ${DEEP}${NOISE} void main() { vec3 N = normalize(vN), V = normalize(uEye - vAt); float b = noise(vec2(vU.x * 3.0, vU.y * 60.0) + vAt.x), r = smoothstep(0.16, 0.05, abs(vU.x)); vec3 a = mix(vec3(0.060, 0.030, 0.006), vec3(0.16, 0.095, 0.014), vU.y) * (0.65 + 0.6 * b) * (1.0 - 0.45 * r); vec3 L = lamp(vAt.y); float t = pow(max(dot(-V, SUN), 0.0), 2.0); vec3 c = a * L * (vec3(0.55, 0.8, 0.75) + 1.0 * abs(dot(N, SUN)) + 2.0 * t) + water(reflect(-V, N)) * 0.10; gl_FragColor = show(fog(c, vAt)); }` })); forest.frustumCulled = false; sea.add(forest);

  const dots = (n: number, vs: string, fs: string, more: Record<string, THREE.IUniform> = {}) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = rnd(i, 21); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...under, uH, ...more }, vertexShader: `uniform float uTime, uH; uniform vec3 uEye; varying float vA; ${vs}`, fragmentShader: `precision highp float; varying float vA; ${DEEP} ${fs}` })); m.frustumCulled = false; m.renderOrder = 8; sea.add(m); return m; };
  const uH = val(800);
  dots(small ? 260 : 520, "void main() { vec3 q = mod(position * 7.0 + vec3(uTime * 0.05, -uTime * 0.03, uTime * 0.03) - uEye, 7.0) - 3.5 + uEye; vec4 v = viewMatrix * vec4(q, 1.0); vA = smoothstep(0.15, 0.7, -v.z) * smoothstep(3.6, 2.0, -v.z); gl_PointSize = clamp(uH * 0.006 / -v.z, 1.0, 9.0); gl_Position = projectionMatrix * v; }", "void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(show(water(vec3(0.0, 1.0, 0.0)) * 1.5).rgb, smoothstep(0.5, 0.0, r) * 0.5 * vA); }");
  const uFoam = val(0), uMid = val(new V3()), bubbles = dots(small ? 300 : 620, "uniform vec3 uMid; uniform float uFoam; void main() { float s = 0.4 + 1.3 * fract(position.x * 91.7), y = fract(position.y + uTime * 0.28 * (0.5 + s * 0.5)); vec3 q = uMid + vec3((position.x - 0.5) * 3.2 + 0.05 * sin(uTime * 5.0 + position.z * 40.0), (y - 0.65) * 4.0, (position.z - 0.5) * 3.2); vec4 v = viewMatrix * vec4(q, 1.0); vA = uFoam * smoothstep(0.12, 0.4, -v.z) * smoothstep(0.0, 0.2, y) * step(fract(position.z * 57.0), uFoam) * step(q.y, 0.0); gl_PointSize = clamp(uH * 0.03 * s / -v.z, 1.5, 90.0); gl_Position = projectionMatrix * v; }",
    "void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q); if (r > 1.0 || vA < 0.01) discard; vec3 n = vec3(q.x, -q.y, sqrt(1.0 - r * r)); float e = pow(r, 5.0), h = smoothstep(0.30, 0.0, length(q - vec2(-0.32, -0.42))) + 0.5 * smoothstep(0.2, 0.0, length(q - vec2(0.35, 0.45))); vec3 c = mix(water(vec3(0.0, 0.2, 0.0)), water(vec3(0.0, 1.0, 0.0)) * 2.6, e) + h * 1.6; gl_FragColor = vec4(show(c).rgb, vA * (0.10 + 0.9 * e + h)); }", { uMid, uFoam });
  const PUFF = new V3(3.0, 0, -5.2), uPuff = val(0), puff = dots(150, `uniform float uPuff; uniform vec3 uMid; void main() { float a = position.x * 6.283, r = (0.15 + 0.6 * position.y) * (0.3 + 1.5 * sqrt(uPuff)); vec3 q = uMid + vec3(cos(a) * r, 0.04 + 0.7 * position.z * uPuff * (1.0 - 0.4 * uPuff), sin(a) * r); vec4 v = viewMatrix * vec4(q, 1.0); vA = smoothstep(0.0, 0.12, uPuff) * (1.0 - smoothstep(0.3, 1.0, uPuff)); gl_PointSize = uH * (0.12 + 0.35 * uPuff) / -v.z; gl_Position = projectionMatrix * v; }`, "void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(show(vec3(0.17, 0.26, 0.20)).rgb, smoothstep(0.5, 0.0, r) * 0.16 * vA); }", { uPuff, uMid: val(PUFF) });
  PUFF.y = floor(PUFF.x, PUFF.z);

  const bass = herd("bass", 4, { wave: 0.05, beat: 5, silver: 0.9 }), bream = herd("bream", 5, { wave: 0.05, beat: 5, silver: 0.6 }), dory = herd("dory", 1, { wave: 0.02, beat: 4, silver: 0.4 }), ray = herd("ray", 1, { flap: 0.05, beat: 3.2, silver: 0 }), flat = herd("flat", 1, { flap: 0.06, beat: 7, silver: 0 }), gurnard = herd("gurnard", 2, { wave: 0.03, beat: 4, silver: 0.25 }), cuttle = herd("cuttle", 1, { flap: 0.012, beat: 9, silver: 0.1 }), hooked = herd("mackerel", 5, { wave: 0.05, beat: 9, silver: 0.9 });
  // the hand line, and the boat's hull from below
  const LINE = [8.6, -10.4], rope = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 11.4, 5), new THREE.ShaderMaterial({ uniforms: { ...under }, vertexShader: "varying vec3 vAt; void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }", fragmentShader: `precision highp float; varying vec3 vAt; ${DEEP} void main() { gl_FragColor = show(fog(vec3(0.5, 0.62, 0.6) * lamp(vAt.y), vAt)); }` })); rope.position.set(LINE[0], -5.6, LINE[1]); sea.add(rope);
  const rim = kit.sea.head.keel.box, ring = rim.length / 2, KV: number[] = [], KI: number[] = [], LEVEL = [[1, 0.25], [1, -0.02], [0.9, -0.2], [0.55, -0.42], [0, -0.56]];
  LEVEL.forEach(([s, y], j) => { for (let i = 0; i < ring; i++) KV.push(rim[i * 2] * 8 * (s < 1 ? mix(1, s, 0.45) : 1), y, rim[i * 2 + 1] * 8 * s); if (j) for (let i = 0; i < ring; i++) { const a = (j - 1) * ring + i, b = (j - 1) * ring + ((i + 1) % ring); KI.push(a, b, a + ring, b, b + ring, a + ring); } });
  const kg = new THREE.BufferGeometry(); kg.setAttribute("position", new THREE.Float32BufferAttribute(KV, 3)); kg.setIndex(KI); kg.computeVertexNormals();
  const keel = new THREE.Mesh(kg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...under }, vertexShader: "varying vec3 vAt, vN; void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * at; }", fragmentShader: `precision highp float; varying vec3 vAt, vN; ${DEEP}${NOISE} void main() { vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float b = smoothstep(0.75, 1.0, abs(fract(vAt.y * 7.0 + 0.06 * sin(vAt.x * 2.0)) * 2.0 - 1.0)), w = noise(vAt.xz * vec2(5.0, 30.0)); vec3 a = mix(vec3(0.16, 0.05, 0.035), vec3(0.05, 0.06, 0.03), smoothstep(0.35, 0.8, noise(vAt.xz * 2.4) * 0.7 + w * 0.3)) * (1.0 - 0.65 * b), c = a * lamp(vAt.y) * (0.07 + 0.2 * net(vAt.xz * 1.4)); gl_FragColor = show(fog(c, vAt)); }` })); keel.position.set(LINE[0] - 0.6, 0, LINE[1] - 0.9); keel.rotation.y = 0.5; sea.add(keel);

  // light falling through the water, over everything
  const uRays = val(1), uInv = val(new THREE.Matrix4()), uWide = val(new THREE.Vector2());
  const shafts = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...under, uRays, uInv, uWide }, vertexShader: PASS, fragmentShader: `precision highp float; varying vec2 vUv; uniform mat4 uInv; uniform vec2 uWide; uniform float uRays; ${DEEP}${NOISE} void main() { vec3 d = normalize(mat3(uInv) * vec3((vUv * 2.0 - 1.0) * uWide, -1.0)), a = normalize(cross(SUN, vec3(0.0, 0.0, 1.0))), b = cross(SUN, a); vec2 q = vec2(dot(d, a), dot(d, b)); float l = length(q) + 1e-4; q /= l; float s = dot(d, SUN), k = noise(q * 5.5 + uTime * 0.10) * 0.65 + noise(q * 15.0 - uTime * 0.16) * 0.35; k = smoothstep(0.46, 0.86, k) * smoothstep(-0.55, 0.75, s) * smoothstep(0.02, 0.35, l); gl_FragColor = vec4(vec3(0.035, 0.115, 0.105) * k * uRays, 1.0); }` })); shafts.frustumCulled = false; shafts.renderOrder = 9; sea.add(shafts);

  // ---- Mount's Bay from the water
  const dawn = new THREE.Scene(), glow = new THREE.Scene(), light = { ...common, tBay: val(T.bay) };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...light }, vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }", fragmentShader: `precision highp float; varying vec3 vD; ${BAY} void main() { gl_FragColor = show(bay(normalize(vD), 0.0)); }` })); sky.frustumCulled = false; dawn.add(sky);
  const bs = shape("boat"), hull = () => { const m = new THREE.InstancedMesh(bs.g, new THREE.ShaderMaterial({ uniforms: { ...light, tMap: val(T.boat), uLo: bs.uLo, uSize: bs.uSize, uWave: val(0), uFlap: val(0), uBeat: val(0) }, vertexShader: BODY, fragmentShader: `precision highp float; uniform sampler2D tMap; varying vec3 vN, vAt; varying vec2 vU; varying float vA; ${BAY} void main() { vec3 a = pow(texture2D(tMap, vU).rgb, vec3(2.2)), N = normalize(vN), V = normalize(uEye - vAt); float up = N.y * 0.5 + 0.5, o = vA * vA * 0.8 + vA * 0.2, s = max(dot(N, vec3(0.857, 0.171, 0.486)), 0.0) * smoothstep(0.25, 0.75, vA); vec3 c = a * (mix(vec3(0.30, 0.22, 0.20), vec3(0.50, 0.50, 0.60), up) * o * 1.5 + s * vec3(2.3, 1.22, 0.62)); float wet = smoothstep(0.30, 0.02, vAt.y); c *= mix(vec3(1.0), vec3(0.42, 0.46, 0.46), wet); c += bay(reflect(-V, N), 5.0) * (0.03 + 0.3 * pow(1.0 - max(dot(N, V), 0.0), 5.0)) * o; gl_FragColor = show(c); }` }), 1); m.frustumCulled = false; return m; };
  const boat = hull(), twin = hull(); dawn.add(boat); glow.add(twin); twin.scale.y = -1;
  const mirror = new THREE.WebGLRenderTarget(640, 360, { samples: 0 }), RINGS = 74, SEG = 120, WV: number[] = [], WI: number[] = [];
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SEG; j++) { const r = 0.12 * (Math.pow(1.118, i) - 1), a = (j / SEG) * Math.PI * 2; WV.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i && j) { const q = i * (SEG + 1) + j; WI.push(q, q - 1, q - SEG - 1, q - 1, q - SEG - 2, q - SEG - 1); } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(WV, 3)); wg.setIndex(WI);
  const uRes = val(new THREE.Vector2(1, 1)), face = new THREE.Mesh(wg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...light, tWave: val(wave), tMirror: val(mirror.texture), uRes }, vertexShader: `varying vec3 vAt; uniform float uTime; ${SWELLS} void main() { vec4 at = modelMatrix * vec4(position, 1.0); at.y = swell(at.xz).x * smoothstep(90.0, 20.0, length(position.xz)); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`,
    fragmentShader: `precision highp float; varying vec3 vAt; uniform sampler2D tWave, tMirror; uniform vec2 uRes; ${BAY}${SWELLS}
      void main() { vec3 v = uEye - vAt; float l = length(v), near = exp(-l * 0.022); v /= l; vec2 q = vAt.xz; vec3 w = swell(q);
        vec2 a = texture2D(tWave, q * 0.085 + uTime * vec2(0.010, 0.014)).rg - 0.5, b = texture2D(tWave, q.yx * 0.31 + uTime * vec2(-0.028, 0.019)).rg - 0.5, c2 = texture2D(tWave, q * 1.07 + uTime * vec2(0.05, -0.06)).rg - 0.5; vec2 s = w.yz * near + (a * 0.52 + b * 0.36 + c2 * 0.20 * near) * mix(0.42, 1.0, near);
        vec3 n = normalize(vec3(-s.x, 1.0, -s.y)), r = reflect(-v, n); r.y = abs(r.y) + 0.004; float f = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0); f = mix(f, 0.72, smoothstep(20.0, 160.0, l) * 0.55);
        vec3 m = bay(normalize(r), 2.0 + 2.0 * (1.0 - near)); vec4 t = texture2D(tMirror, gl_FragCoord.xy / uRes + vec2(-s.x, s.y * 0.6) * 0.16 * smoothstep(0.0, 3.0, l)); m = mix(m, t.rgb * t.rgb, t.a);
        vec3 deep = vec3(0.006, 0.040, 0.045) + vec3(0.010, 0.060, 0.050) * smoothstep(-0.12, 0.2, w.x + s.x * 0.3); float g = pow(max(dot(normalize(r), normalize(vec3(0.93, 0.10, -0.36))), 0.0), 160.0);
        vec3 o = mix(deep, m, clamp(f * 1.12 + 0.03, 0.0, 1.0)) + vec3(1.6, 0.75, 0.30) * g * 0.9; gl_FragColor = show(mix(o, bay(vec3(-v.x, 0.004, -v.z), 2.0), smoothstep(150.0, 900.0, l) * 0.6)); }` })); face.frustumCulled = false; dawn.add(face);

  // ---- what covers the lens between the places: melting ice, foam, a wave that freezes
  const lens = new THREE.Scene(), last = shots[5], uMode = val(0), uA = val(0), uFit = val(new THREE.Vector2(1, 1)), uAsp = val(1);
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...common, tMap: val(last.map), uMode, uA, uFit, uAsp }, vertexShader: PASS, fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tMap; uniform float uMode, uA, uAsp, uTime; uniform vec2 uFit; ${NOISE}
    vec2 spot(vec2 i) { return i + 0.5 + 0.42 * sin(vec2(hash(i), hash(i + 9.1)) * 6.283); }
    /** Ice in crystals: how frozen it is here, and how close the freezing edge is. */
    vec4 ice(vec2 uv, float k) {
      vec2 p = uv * vec2(uAsp, 1.0) * 5.2; p += (vec2(noise(p * 1.6), noise(p * 1.6 + 5.0)) - 0.5) * 0.9; vec2 g = floor(p), near = vec2(0.0); float d = 9.0, d2 = 9.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = spot(g + vec2(x, y)); float e = length(p - c); if (e < d) { d2 = d; d = e; near = c; } else d2 = min(d2, e); }
      float when = hash(floor(near) + 3.0) * 0.45 + 0.4 * noise(near * 0.33 + 2.0), grow = (k * 1.5 - when) * 2.4, on = smoothstep(0.0, 0.10, grow - d), rim = on * (1.0 - smoothstep(0.0, 0.34, grow - d)), seam = (1.0 - smoothstep(0.0, 0.10, d2 - d)) * on * (1.0 - smoothstep(0.75, 1.0, k));
      vec2 off = (p - near) * (rim * 0.10 + seam * 0.03) / vec2(uAsp, 1.0); vec3 c = texture2D(tMap, 0.5 + (uv - 0.5 + off * 0.35) * uFit * vec2(1.0, -1.0)).rgb; c = mix(c, vec3(0.90, 0.98, 1.0), clamp(rim * 0.75 + seam * 0.45, 0.0, 0.9)); return vec4(c, on); }
    /** Froth: a raft of small bubbles, each a bright ring. */
    float froth(vec2 p) { vec2 g = floor(p); float d = 9.0, d2 = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { float e = length(p - spot(g + vec2(x, y))); if (e < d) { d2 = d; d = e; } else d2 = min(d2, e); } return 1.0 - smoothstep(0.02, 0.38, d2 - d); }
    void main() { vec2 uv = vUv; vec4 o = vec4(0.0);
      if (uMode < 1.5) { o = ice(uv, 1.0 - uA); }
      else if (uMode < 2.5) { float x = uv.x * uAsp, up = smoothstep(0.0, 0.5, uA), down = smoothstep(0.42, 1.0, uA), n = fbm(vec2(x * 3.0, uv.y * 3.0 - uTime * 0.35 - uA * 2.0)), f = fbm(vec2(x * 9.0, uv.y * 7.0 + uA * 7.0)); vec2 w = vec2(x, uv.y + uA * 0.9) + 0.05 * vec2(n, f); float b = froth(w * 26.0) * 0.55 + froth(w * 58.0) * 0.45, l = f * 0.65 + n * 0.45 + up * 0.12 + (b - 0.5) * 0.34;
        float rise = smoothstep(0.0, 0.20, up * 1.5 - uv.y - n * 0.35), fall = smoothstep(0.0, 0.14, 1.32 - down * 1.55 - uv.y + (fbm(vec2(x * 4.0, uA * 1.5)) - 0.5) * 0.5 + 0.12 * f), a = rise * fall, edge = a * (1.0 - smoothstep(0.0, 0.5, 1.32 - down * 1.55 - uv.y + 0.12 * f)) * down;
        vec3 c = mix(vec3(0.24, 0.52, 0.53), vec3(0.93, 0.97, 0.96), smoothstep(0.34, 0.78, l)); c *= 0.86 + 0.16 * b; c = mix(c, vec3(0.98, 0.94, 0.88), edge * 0.5); o = vec4(c, a * mix(0.75, 1.0, smoothstep(0.3, 0.6, f + b * 0.3 + up * 0.35))); }
      else { float x = uv.x * uAsp, h = smoothstep(0.0, 0.62, uA) * 1.45 - 0.22 + 0.075 * sin(x * 3.1 + uTime * 0.8) * (1.0 - uA) + 0.10 * (fbm(vec2(x * 2.6 + 3.0, uA * 3.0)) - 0.5), n = fbm(vec2(x * 11.0 + 0.6 * sin(uv.y * 6.0), uv.y * 5.0 - uA * 9.0)), d = h - uv.y + (n - 0.5) * 0.035;
        vec3 c = mix(vec3(0.36, 0.62, 0.52), vec3(0.015, 0.20, 0.235), smoothstep(0.0, 0.55, d)); c += vec3(0.18, 0.20, 0.14) * (n - 0.5) * exp(-d * 2.5) * 2.0; c = mix(c, vec3(1.0, 0.95, 0.88), smoothstep(0.075, 0.0, d) * smoothstep(0.25, 0.6, n) + 0.6 * smoothstep(0.62, 0.8, n) * exp(-d * 5.0));
        vec4 i = ice(uv, smoothstep(0.40, 1.0, uA)); o = vec4(mix(c, i.rgb, i.a), max(smoothstep(0.0, 0.012, d), i.a)); }
      gl_FragColor = o; }` })); cover.frustumCulled = false; lens.add(cover);

  const all = [...Object.values(T), ...shots.map((s) => s.map), wave];
  return { tall, uTime, uEye, uFlow, counter, shots, sea, crowd, rocks, bass, bream, dory, ray, flat, gurnard, cuttle, hooked, bubbles, uFoam, uMid, puff, uPuff, PUFF, LINE, keel, rope, put, uRays, uInv, uWide, uH, dawn, glow, boat, twin, mirror, face, uRes, lens, cover, uMode, uA, uFit, uAsp, all, cam: new THREE.PerspectiveCamera(36, 1, 0.02, 400), look: new V3() };
}

/** Where everything happens on the scroll, from 0 to 1. */
export const AT = { dive: 0.15, melt: 0.205, breach: 0.655, bay: 0.672, wave: 0.80, frozen: 0.86, shop: 0.965 };
//            place, camera, what it looks at, picture angle
const SEA = [[0, 0.1, -0.7, 0.2, 0.25, -2.6, -0.9, 50], [0.09, 0, -2.4, 0, -0.6, -4.6, -2.2, 52], [0.22, 0, -4.7, 0.2, -2.6, -5.2, 0.2, 54], [0.34, 0.1, -7.6, 0.1, -1.5, -5.2, -1.6, 56], [0.42, 0.2, -9.4, 0.2, -0.62, -5.4, -0.9, 58], [0.54, 1.3, -11.9, -1.9, 2.6, -12.7, -5, 46], [0.62, 2.3, -12.35, -3.5, 3.0, -12.78, -5.4, 44], [0.69, 2.6, -12.2, -3.9, 2.6, -12.5, -6.2, 48], [0.76, 4.2, -12.0, -5.0, 6.8, -12.0, -8.6, 48], [0.83, 6.6, -10.6, -6.6, 8.6, -7.6, -10.4, 52], [0.92, 7.9, -5.6, -8.0, 8.7, -1.2, -10.7, 54], [1, 7.7, -0.35, -8.3, 8.3, 1.4, -10.8, 52]];
const BAYS = [[0, -1.2, 0.28, 6.6, 0.2, 0.75, 0, 40], [0.35, -2.1, 0.95, 8.4, -0.6, 1.15, 0, 37], [1, -2.9, 1.75, 9.6, -1.0, 1.25, 0, 35]];

export function act(f: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, h: number, sx: number, sy: number) {
  const { cam, look } = f, asp = w / h, d = gl.getPixelRatio();
  f.uTime.value = time; f.uAsp.value = asp; f.uH.value = h * d; f.uRes.value.set(gl.domElement.width, gl.domElement.height);
  /** Fills the screen with a picture that has this shape and angle, whatever shape the screen has. */
  const fit = (fov: number, a: number) => { const t = Math.tan((fov * Math.PI) / 360); return asp > a ? (t * a) / asp : t; };
  const from = (k: number[][], s: number) => { const c = (i: number) => along(k, s, i); cam.position.set(c(1), c(2), c(3)); look.set(c(4), c(5), c(6)); return c(7); };
  const aim = (t: number, far: number, near: number) => { cam.fov = (Math.atan(t) * 360) / Math.PI; cam.aspect = asp; cam.near = near; cam.far = far; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); f.uEye.value.copy(cam.position); };
  gl.autoClear = false; gl.clear();
  const s = Math.min(1, Math.max(0, (p - AT.dive) / (AT.breach + 0.008 - AT.dive)));

  if (p < AT.dive || p >= AT.frozen) { // ---- the shop
    const c = p < AT.dive ? 1 + 4 * part(p, 0, AT.dive) : 5 * (1 - part(p, AT.frozen, AT.shop)), q = Math.min(5, Math.max(p < 0.5 ? 1 : 0, c)), i = Math.min(4, Math.floor(q)), t = q - i, a = f.shots[i], b = f.shots[i + 1];
    const V = a.v, W = b.v, l0 = Math.hypot(V.p[0] - V.t[0], V.p[1] - V.t[1], V.p[2] - V.t[2]), l1 = Math.hypot(W.p[0] - W.t[0], W.p[1] - W.t[1], W.p[2] - W.t[2]), l = l0 * Math.pow(l1 / l0, t), k = l0 === l1 ? t : (l - l0) / (l1 - l0); // the same zoom at every moment
    cam.position.set(mix(V.p[0], W.p[0], k), mix(V.p[1], W.p[1], k), mix(V.p[2], W.p[2], k)); look.set(mix(V.t[0], W.t[0], k), mix(V.t[1], W.t[1], k), mix(V.t[2], W.t[2], k));
    const lean = l * 0.022; cam.position.x += sx * lean; cam.position.y -= sy * lean * 0.6;
    f.shots.forEach((o, j) => { o.mesh.visible = j === i || (j === i + 1 && t > 0.1); o.m.uniforms.uIn.value = j === i ? 1 : part(t, 0.1, 0.62); o.m.uniforms.uEdge.value = j === i ? 0 : 1 - part(t, 0.8, 1); });
    aim(mix(fit(V.f, V.asp), fit(W.f, W.asp), t) * 0.955, 8, 0.01); gl.render(f.counter, cam); return;
  }
  if (p < AT.bay) { // ---- the sea
    const fov = from(SEA, s), away = part(s, 0.42, 0.56); cam.position.x += sx * 0.12; cam.position.y -= sy * 0.07;
    f.uFlow.value = time * 1.0 + s * 16; f.crowd.forEach((c) => { c.visible = s < 0.66; }); f.uRays.value = 0.85 * (1 - 0.55 * away);
    f.uFoam.value = Math.max(1 - part(s, 0.03, 0.17), part(s, 0.92, 0.99)); f.bubbles.visible = f.uFoam.value > 0.01; f.uMid.value.copy(cam.position); f.uMid.value.addScaledVector(cam.getWorldDirection(new V3()), 1.1);
    const deep = s > 0.36 && s < 0.98; for (const o of [f.bass, f.bream, f.dory, f.ray, f.flat, f.gurnard, f.cuttle]) o.visible = deep;
    if (deep) {
      const t = time;
      for (let i = 0; i < 4; i++) { const g = t * 0.16 + i * 0.35 + s * 5, r = 3.4 + i * 0.35; f.put(f.bass, i, 4.4 + Math.cos(g) * r, -11.6 + i * 0.28 + 0.1 * Math.sin(t + i), -8.6 + Math.sin(g) * r * 0.7, Math.PI / 2 - g + Math.PI, 0.62 + 0.05 * i); }
      for (let i = 0; i < 5; i++) { const g = -t * 0.13 - i * 0.28 - s * 4, r = 2.5 + i * 0.3; f.put(f.bream, i, 8.2 + Math.cos(g) * r, -11.9 + i * 0.22 + 0.08 * Math.sin(t * 0.9 + i * 2), -9 + Math.sin(g) * r * 0.8, Math.PI / 2 - g, 0.42); }
      f.put(f.dory, 0, 2.2, -11.95 + 0.05 * Math.sin(t * 0.7), -6.9 + 0.12 * Math.sin(t * 0.3), 0.5 + 0.12 * Math.sin(t * 0.4), 0.46);
      const u = part(s, 0.605, 0.76), P = f.PUFF, go = u * u; f.uPuff.value = part(s, 0.60, 0.80) * 1; f.puff.visible = s > 0.59 && s < 0.82;
      f.put(f.flat, 0, P.x - go * 1.5, P.y + 0.012 + 0.9 * u - 0.25 * go, P.z - go * 1.9 + 0.1, -0.9 + go * 0.5, 0.62, -0.32 * Math.sin(u * 3.14), 0.25 * Math.sin(u * 3.14)); const m = f.flat.material as THREE.ShaderMaterial; m.uniforms.uFlap.value = 0.085 * part(s, 0.603, 0.625); m.uniforms.uHide.value = 0.72 * (1 - part(s, 0.60, 0.65));
      const y = part(s, 0.55, 0.95); f.put(f.ray, 0, 7.4 - y * 5.2, -11.0 + 0.6 * y + 0.08 * Math.sin(t * 0.8), -7.6 + y * 1.6, -0.25, 1.05, 0.05 * Math.sin(t * 0.8), 0.1 * Math.sin(t * 0.5));
      f.put(f.gurnard, 0, 5.3 - 0.06 * Math.sin(t * 0.2), floor(5.3, -6.2) + 0.10, -6.2, 0.95, 0.44); f.put(f.gurnard, 1, 1.0, floor(1, -4.6) + 0.1, -4.6, 2.5, 0.36);
      f.put(f.cuttle, 0, 6.7, -11.75 + 0.05 * Math.sin(t * 1.1), -6.9, -0.5 + 0.08 * Math.sin(t * 0.5), 0.34, 0.08);
    }
    const near = s > 0.6; f.hooked.visible = f.rope.visible = f.keel.visible = near;
    if (near) { for (let i = 0; i < 5; i++) { const y = -8.7 + i * 1.18, a = i * 2.3 + 0.5 * Math.sin(time * 0.9 + i * 2); f.put(f.hooked, i, f.LINE[0] + Math.cos(a) * 0.17, y - 0.2, f.LINE[1] + Math.sin(a) * 0.17, a, 0.4, -Math.PI / 2 + 0.42 + 0.12 * Math.sin(time * 2 + i)); } const q = swell(0, 0, time); f.keel.position.y = q[0]; f.keel.rotation.z = q[1] * 0.6; }
    aim(Math.tan((fov * Math.PI) / 360) * (asp < 1 ? 1.25 : 1), 160, 0.03); f.uInv.value.copy(cam.matrixWorld); const t = Math.tan((cam.fov * Math.PI) / 360); f.uWide.value.set(t * asp, t); gl.render(f.sea, cam);
  } else { // ---- the bay
    const u = Math.min(1, (p - AT.bay) / (AT.frozen - AT.bay)), fov = from(BAYS, u), bx = f.tall ? 0.35 : 1.75, bz = f.tall ? -0.6 : 0.9; cam.position.x += sx * 0.18; cam.position.y -= sy * 0.10; if (f.tall) { cam.position.x += 1.2; look.x -= 0.6; }
    const q = swell(bx, bz, time); for (const o of [f.boat, f.twin]) f.put(o, 0, bx, 0.70 + q[0] * 0.9, bz, Math.PI - 0.55, 8, -0.085 - q[1] * 0.5, q[2] * 0.7);
    const e = swell(cam.position.x, cam.position.z, time)[0]; cam.position.y = Math.max(cam.position.y, e + 0.16); f.face.position.set(cam.position.x, 0, cam.position.z);
    aim(Math.tan((fov * Math.PI) / 360) * (asp < 1 ? 1.3 : 1), 900, 0.06);
    const old = gl.getRenderTarget(); gl.setRenderTarget(f.mirror); gl.setClearColor(0, 0); gl.clear(); gl.render(f.glow, cam); gl.setRenderTarget(old); gl.setClearColor("#0a2a30", 1); gl.render(f.dawn, cam);
  }
  // ---- between the places
  const melt = (p - AT.dive) / (AT.melt - AT.dive), foam = (p - (AT.breach - 0.012)) / 0.055, wave = (p - AT.wave) / (AT.frozen - AT.wave), mode = melt < 1 ? 1 : foam > 0 && foam < 1 ? 2 : wave > 0 ? 3 : 0;
  if (mode) { const o = f.shots[5], a = fit(o.v.f, o.v.asp) * 0.955; f.uFit.value.set((a * asp) / (o.ty * o.v.asp), a / o.ty); f.uMode.value = mode; f.uA.value = Math.min(1, [0, melt, foam, wave][mode]); gl.render(f.lens, cam); }
}
