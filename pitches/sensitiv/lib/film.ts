import * as THREE from "three";
import { LIGHT, WAVE } from "./glsl";

/* One film: a footprint on a beach becomes a pressure map, a pile of foam, an insole, a last, a shoe, and the shoe walks off.
   All of it stands in one place: heel at x = 0, toes towards +x, the floor is y = 0. The wall of lasts is behind the bench. */
type At = [number, string, number[]];
type Mesh = { p: At; n: At; u?: At; i: At; box: number[] };
type Pic = { d: At; w: number; h: number };
type Place = { sh: number[][]; sun: number[]; sunc: number[]; ground: number[] };
type Head = Record<"shoe" | "last" | "insole" | "foam", Mesh> & Record<"bare" | "level" | "press" | "shoeprint" | "touch", Pic> & { worlds: Record<Spot, Place> };
const KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, uint32: Uint32Array, float16: Uint16Array } as const;
const SPOTS = ["beach", "shop", "street", "park", "snow"] as const;
type Spot = (typeof SPOTS)[number];
const PICS = [...SPOTS.flatMap((s) => [`g_${s}`, `n_${s}`, `e_${s}`, `b_${s}`]), "wall_near", "wall_mid", "wall_far", "wall_soft", "shoe", "last", "insole", "grain"];
export async function load() {
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none" });
  const kit = async () => {
    const r = await fetch("/set/kit.bin"), b = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
    return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Head, get: ([o, t, s]: At) => new KIND[t as keyof typeof KIND](b, 4 + n + o, s.reduce((x, y) => x * y, 1)) };
  };
  const [k, ...p] = await Promise.all([kit(), ...PICS.map(picture)]);
  return { ...k, pic: Object.fromEntries(PICS.map((f, i) => [f, p[i]])) as Record<string, ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const val = <V,>(value: V) => ({ value }), V3 = THREE.Vector3, V4 = THREE.Vector4;
export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lin = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a))), mix = (a: number, b: number, t: number) => a + (b - a) * t;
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
export const AT = { laser: [0.095, 0.165], bench: 0.17, stack: [0.185, 0.27], mill: [0.335, 0.385], last: [0.385, 0.435], hang: [0.465, 0.535], back: [0.63, 0.685], shoe: [0.675, 0.75], out: [0.75, 0.785], walk: [0.79, 0.965] };
const STEP = 0.4, LANE = 0.15, STEPS = 8, LAND = (k: number) => (k <= 0 ? 0 : k >= STEPS ? STEP * (STEPS - 1) : STEP * k);
/** The places the shoes walk into: at which step, and which one. */
const ROUTE: [number, Spot][] = [[1, "street"], [3, "park"], [5, "snow"], [7, "beach"]];
const WALL = -1.25, SLOT = [0.16, 0.5], BACK = -0.62; // the wall behind the bench, the peg of our last, the far edge of the bench

/* tile in metres, height of the relief, roughness, shine, keeps prints, turn of the panorama, brightness */
const LOOK: Record<Spot, { tile: number; amp: number; rough: number; spec: number; print: number; yaw: number; expo: number; veil?: number[]; sun?: number[]; sunc?: number[]; sky?: number[]; tint?: number[] }> = {
  beach: { tile: 0.5, amp: 0.0016, rough: 0.55, spec: 0.5, print: 1, yaw: 0.62, expo: 0.74, veil: [0.50, 0.47, 0.46], sun: [0.62, 0.30, -0.74], sunc: [8.0, 5.8, 3.7], sky: [0.62, 0.62, 0.72], tint: [0.70, 0.74, 0.80] },
  shop: { tile: 0.55, amp: 0, rough: 0.42, spec: 0.6, print: 0, yaw: 0, expo: 1, sun: [-0.52, 0.74, -0.18], sunc: [5.6, 4.4, 3.2], sky: [0.34, 0.27, 0.26], tint: [1, 1, 1] },
  street: { tile: 2, amp: 0.02, rough: 0.34, spec: 1, print: 0, yaw: -0.93, expo: 0.17, sky: [1.7, 1.75, 1.9] },
  park: { tile: 1.26, amp: 0.026, rough: 0.6, spec: 0.5, print: 0, yaw: -0.05, expo: 0.5, sun: [-0.14, 0.3, -0.94], sunc: [13, 9.6, 5.2], tint: [1.35, 1.0, 0.62] },
  snow: { tile: 2, amp: 0.014, rough: 0.6, spec: 0.35, print: 1, yaw: 0.3, expo: 0.5, sun: [0.5, 0.42, -0.75], sunc: [2.1, 1.9, 1.7] },
};

const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
/** Moves a scan: opens it into its pieces, bends it at the ball of the foot, tips it on heel or toe, puts it in its place. */
const MOVE = /* glsl */ `
  attribute vec4 aP, aN; attribute vec2 aU; uniform vec3 uLo, uSize; uniform mat4 uM; uniform vec4 uGait; uniform vec4 uOpen[4]; // gait: bend, tip, 0, 0
  varying vec3 vN, vAt, vQ; varying vec2 vU; varying float vA, vG;
  vec2 turn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  vec3 place(out vec3 n) {
    vec3 q = uLo + uSize * aP.xyz; n = aN.xyz; vA = aP.w; vU = vec2(aU.x, 1.0 - aU.y); vQ = q; vG = floor(aN.w * 127.0 + 0.5);
    #ifdef PIECES
      vec4 o = uOpen[int(vG)]; q.xy = turn(q.xy - vec2(0.15, 0.05), o.w) + vec2(0.15, 0.05) + o.xy; n.xy = turn(n.xy, o.w); q.z += o.z;
    #endif
    float b = -uGait.x * smoothstep(0.235, 0.165, q.x); vec2 ball = vec2(0.205, 0.012); q.xy = turn(q.xy - ball, b) + ball; n.xy = turn(n.xy, b);
    vec2 f = uGait.y > 0.0 ? vec2(0.02, 0.0) : vec2(0.268, 0.006); q.xy = turn(q.xy - f, uGait.y) + f; n.xy = turn(n.xy, uGait.y);
    n = mat3(uM) * n; return (uM * vec4(q, 1.0)).xyz;
  }`;
const LIT = /* glsl */ `uniform vec3 uSh[9], uSun, uSunC, uEye; uniform float uYaw, uExpo; uniform sampler2D tEnv, tEnvB; uniform float uMix;
  vec3 yaw(vec3 d) { float c = cos(uYaw), s = sin(uYaw); return vec3(c * d.x + s * d.z, d.y, c * d.z - s * d.x); }
  vec3 glow(vec3 d, float lod) { vec3 e = yaw(d); return mix(mirror(tEnv, e, lod), mirror(tEnvB, e, lod), uMix); }`;

export type Film = ReturnType<typeof make>;
export function make(gl: THREE.WebGLRenderer, kit: Kit) {
  const max = Math.min(8, gl.capabilities.getMaxAnisotropy()), H = kit.head;
  const pic = (n: string, wrap = false) => { const t = new THREE.Texture(kit.pic[n]); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = wrap ? max : 1; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (n[0] === "e") t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const raw = (p: Pic, half: boolean) => { const t = new THREE.DataTexture(kit.get(p.d) as Uint8Array<ArrayBuffer>, p.w, p.h, THREE.RedFormat, half ? THREE.HalfFloatType : THREE.UnsignedByteType); t.minFilter = half ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = !half; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  const G = Object.fromEntries(SPOTS.map((s) => [s, { g: pic(`g_${s}`, true), n: pic(`n_${s}`, true), e: pic(`e_${s}`), b: pic(`b_${s}`) }])) as Record<Spot, Record<"g" | "n" | "e" | "b", THREE.Texture>>;
  const T = { shoe: pic("shoe"), last: pic("last"), insole: pic("insole"), grain: pic("grain", true), near: pic("wall_near"), mid: pic("wall_mid"), far: pic("wall_far"), soft: pic("wall_soft"), bare: raw(H.bare, true), step: raw(H.shoeprint, true), level: raw(H.level, false), press: raw(H.press, false), touch: raw(H.touch, false) };
  T.shoe.anisotropy = T.last.anisotropy = 4; T.soft.wrapS = T.soft.wrapT = THREE.MirroredRepeatWrapping;

  /* every place: light turned the way we look at it, and a strength that makes our floor match the floor in its panorama */
  const place = Object.fromEntries(SPOTS.map((s) => {
    const w = H.worlds[s], l = LOOK[s], c = Math.cos(l.yaw), n = Math.sin(l.yaw), d = l.sun ?? w.sun, sky = l.sky ?? [1, 1, 1];
    const sun = l.sun ? new V3(...(d as [number, number, number])).normalize() : new V3(c * d[0] - n * d[2], d[1], c * d[2] + n * d[0]).normalize(), sunc = new V3(...((l.sunc ?? w.sunc.map((x) => Math.min(x, 16))) as [number, number, number])).divideScalar(Math.PI);
    return [s, { l, sun, sunc, sh: w.sh.map((v) => new V3(v[0] * sky[0], v[1] * sky[1], v[2] * sky[2])), ground: w.ground }];
  })) as Record<Spot, { l: (typeof LOOK)[Spot]; sun: THREE.Vector3; sunc: THREE.Vector3; sh: THREE.Vector3[]; ground: number[] }>;

  const stage = new THREE.Scene(), night = new THREE.Scene(), eye = new THREE.PerspectiveCamera(36, 1, 0.01, 60), from = new THREE.OrthographicCamera(-0.55, 0.55, 0.55, -0.55, 0.05, 3);
  const shade = new THREE.WebGLRenderTarget(768, 768, { depthTexture: new THREE.DepthTexture(768, 768, THREE.UnsignedIntType) });
  const lit = { uSh: val(Array.from({ length: 9 }, () => new V3())), uSun: val(new V3()), uSunC: val(new V3()), uEye: val(new V3()), uYaw: val(0), uExpo: val(1), tEnv: val<THREE.Texture>(G.beach.e), tEnvB: val<THREE.Texture>(G.shop.e), uMix: val(0) };
  const uWave = val(new V4(0, 0, 0, 0)), uTime = val(0);

  // ---- shoes, last and insole
  const body = (k: "shoe" | "last" | "insole", map: THREE.Texture, o: { rough: number; f0: number; grain: number; mill?: boolean }) => {
    const m = H[k], g = new THREE.BufferGeometry(); g.setAttribute("aP", new THREE.BufferAttribute(kit.get(m.p), 4, true)); g.setAttribute("aN", new THREE.BufferAttribute(kit.get(m.n), 4, true)); g.setAttribute("aU", new THREE.BufferAttribute(kit.get(m.u!), 2, true)); g.setIndex(new THREE.BufferAttribute(kit.get(m.i), 1));
    const own = { uM: val(new THREE.Matrix4()), uGait: val(new V4(0, 0, 0, 0)), uFlip: val(1), uOpen: val([0, 1, 2, 3].map(() => new V4(0, 0, 0, 0))), uLo: val(new V3(...m.box.slice(0, 3))), uSize: val(new V3(...m.box.slice(3))), uCut: val(9), uIn: val(1), uNear: val(1) };
    const defines: Record<string, string> = { ...(k === "shoe" ? { PIECES: "1" } : {}), ...(o.mill ? { MILL: "1" } : {}) };
    const mat = new THREE.ShaderMaterial({ defines, side: THREE.DoubleSide, uniforms: { ...lit, ...own, tMap: val(map), tGrain: val(T.grain), uSkin: val(new V3(o.rough, o.f0, o.grain)) },
      vertexShader: `${MOVE} void main() { vec3 n; vAt = place(n); vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
      fragmentShader: `precision highp float; varying vec3 vN, vAt, vQ; varying vec2 vU; varying float vA, vG; uniform sampler2D tMap, tGrain; uniform vec3 uSkin; uniform float uCut, uNear, uFlip; ${LIGHT}${LIT}
        void main() {
          #ifdef MILL
            if (vQ.x > uCut + 0.012 * (noise(vQ.xz * 160.0) - 0.5)) discard;
          #endif
          vec3 a = texture2D(tMap, vU, -0.5).rgb; a *= a * (0.7 + 0.3 * a); vec3 N = normalize(vN), V = normalize(uEye - vAt); if (gl_FrontFacing != (uFlip > 0.0)) N = -N;
          float lum = dot(a, vec3(0.3, 0.6, 0.1)), r = uSkin.x;
          vec3 g = texture2D(tGrain, vQ.xz * 7.0 + vQ.y * 3.0).rgb - 0.5; N = normalize(N + (g.x * vec3(1.0, 0.0, 0.3) + g.y * vec3(0.0, 1.0, -0.3)) * uSkin.z);
          float ao = vA * vA * 0.75 + vA * 0.25, low = mix(1.0, smoothstep(-0.02, 0.075, vAt.y) * 0.6 + 0.4, uNear * clamp(0.75 - 0.6 * N.y, 0.0, 1.0));
          float l = max(dot(N, uSun), 0.0); vec3 c = a * (sky(uSh, yaw(N)) * ao * low + uSunC * l * smoothstep(0.15, 0.6, vA));
          vec3 R = reflect(-V, N); float f = uSkin.y + (1.0 - uSkin.y) * pow(1.0 - max(dot(N, V), 0.0), 5.0) * (1.0 - r * 0.7) * 0.6;
          c += glow(R, r * 6.5) * f * ao * low * smoothstep(-0.35, 0.25, R.y + 0.2) + uSunC * PI * shine(N, V, uSun, r + 0.08) * f * smoothstep(0.2, 0.6, vA);
          gl_FragColor = show(c * uExpo);
        }` });
    const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 1; stage.add(mesh);
    const dark = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines, side: THREE.DoubleSide, uniforms: own, vertexShader: `${MOVE} void main() { vec3 n; vAt = place(n); vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`, fragmentShader: `varying vec3 vQ; uniform float uCut; void main() { ${o.mill ? "if (vQ.x > uCut) discard;" : ""} gl_FragColor = vec4(1.0); }` })); dark.frustumCulled = false; night.add(dark);
    return { own, set on(v: boolean) { mesh.visible = dark.visible = v; }, get on() { return mesh.visible; }, mesh, dark };
  };
  const last = body("last", T.last, { rough: 0.42, f0: 0.045, grain: 0.1 }), insole = body("insole", T.insole, { rough: 0.55, f0: 0.04, grain: 0.5, mill: true });
  const left = body("shoe", T.shoe, { rough: 0.36, f0: 0.05, grain: 0.32 }), right = body("shoe", T.shoe, { rough: 0.36, f0: 0.05, grain: 0.32 });

  right.own.uFlip.value = -1;

  // ---- the foot as a pile of foam sheets, one colour for each step of pressure
  const uPile = val(0), uMill = val(-1), TH = 0.0027, tint = [[30, 42, 92], [74, 38, 150], [46, 62, 214], [24, 124, 236], [10, 176, 224], [10, 190, 160], [58, 196, 78], [158, 214, 36], [250, 220, 30], [255, 168, 20], [250, 104, 22], [228, 38, 40]].map(([r, g, b]) => new V3(...[r, g, b].map((x) => Math.pow(x / 255, 2.2) * 0.86 + 0.012) as [number, number, number]));
  const LEVEL = /* glsl */ `uniform sampler2D tLevel; uniform float uPile; float pile(vec2 q, float lod) { return min(textureLod(tLevel, vec2((268.0 - q.y / 0.0003125) / 512.0, 1.0 - (q.x + 0.026) / 0.32), lod).r * 12.75, uPile); }`;
  const fg = new THREE.BufferGeometry(); fg.setAttribute("aP", new THREE.BufferAttribute(kit.get(H.foam.p), 4, false)); fg.setAttribute("aN", new THREE.BufferAttribute(kit.get(H.foam.n), 4, true)); fg.setIndex(new THREE.BufferAttribute(kit.get(H.foam.i), 1));
  const FOAMV = /* glsl */ `attribute vec4 aP, aN; uniform float uPile; varying vec3 vN, vAt; varying float vL, vY; void main() { vec3 q = vec3(${H.foam.box.map((x) => x.toFixed(4)).slice(0, 3).join(",")}) + vec3(${H.foam.box.map((x) => x.toFixed(4)).slice(3).join(",")}) * aP.xyz / 65535.0; vL = aP.w; vY = q.y; float t = clamp((uPile - vL) / 1.7, 0.0, 1.0), k = 1.0 - t; k = k * k; q.y = (vL + q.y) * ${TH} + k * 0.34 + 0.0004; float s = mod(vL, 2.0) * 2.0 - 1.0; q.x += s * k * 0.34 * (0.6 + 0.4 * sin(vL * 2.4)); q.z += cos(vL * 1.7) * k * 0.12; float a = s * k * 0.9; vec2 c = q.xz - vec2(0.13, 0.0); q.xz = vec2(cos(a) * c.x - sin(a) * c.y, sin(a) * c.x + cos(a) * c.y) + vec2(0.13, 0.0); vec3 n = aN.xyz; n.xz = vec2(cos(a) * n.x - sin(a) * n.z, sin(a) * n.x + cos(a) * n.z); if (t <= 0.0) q.y = -50.0; vN = n; vAt = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`;
  const foamU = { ...lit, uPile, uMill, tLevel: val(T.level), tGrain: val(T.grain), uTint: val(tint) };
  const [foamAll, foamCut] = [{}, { CUT: "1" }].map((defines) => new THREE.ShaderMaterial({ defines: defines as Record<string, string>, uniforms: foamU, vertexShader: FOAMV, fragmentShader: `precision highp float; varying vec3 vN, vAt; varying float vL, vY; uniform vec3 uTint[12]; uniform float uMill; uniform sampler2D tGrain; ${LIGHT}${LIT}${LEVEL}
    void main() {
      #ifdef CUT
        if (vAt.x < uMill + 0.012 * (noise(vAt.xz * 160.0) - 0.5)) discard;
      #endif
      vec3 N = normalize(vN), V = normalize(uEye - vAt), a = uTint[int(vL + 0.5)]; float far = length(uEye - vAt), h = vL + vY; vec2 q = vAt.xz;
      float fine = smoothstep(0.6, 0.12, far); vec3 pore = texture2D(tGrain, (q + vAt.y * vec2(0.7, 1.3)) * 17.0).rgb - 0.5; a *= 1.0 + (pore.r + pore.g) * 0.55 * fine; N = normalize(N + vec3(pore.r, 0.0, pore.g) * 0.5 * fine);
      float o = 1.0; for (int i = 1; i < 5; i++) { float l = float(i) * 1.2 + 0.5; o -= max(0.0, pile(q + N.xz * 0.0008 * exp2(l), l) - h) * 0.21 / l; } o = clamp(o, 0.12, 1.0); o *= mix(1.0, 0.55 + 0.45 * vY, step(N.y, 0.5));
      float s = 1.0; vec2 dir = uSun.xz / uSun.y; float j = hash(gl_FragCoord.xy) * 0.8; for (int i = 1; i < 6; i++) { float t = (float(i) - j) * 0.95; s = min(s, 1.0 - smoothstep(0.0, 0.7, pile(q + dir * t * ${TH}, 1.0) - (h + t) - 0.12)); }
      float l = max(dot(N, uSun), 0.0) * s, rim = pow(1.0 - max(dot(N, V), 0.0), 3.0); vec3 c = a * (sky(uSh, yaw(N)) * o * 1.25 + uSunC * l) + (sky(uSh, yaw(N)) * o * 0.25 + uSunC * l * 0.10) * rim + uSunC * PI * shine(N, V, uSun, 0.62) * 0.035 * s;
      gl_FragColor = show(c * uExpo);
    }` })), foam = new THREE.Mesh(fg, foamAll); foam.frustumCulled = false; foam.renderOrder = 1; stage.add(foam);
  const foamDark = new THREE.Mesh(fg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uPile, uMill }, vertexShader: FOAMV, fragmentShader: "varying vec3 vAt; uniform float uMill; void main() { if (vAt.x < uMill) discard; gl_FragColor = vec4(1.0); }" })); foamDark.frustumCulled = false; night.add(foamDark);

  // ---- the floor: two places at once while the wave runs through it
  const NX = 300, NZ = 210, gp = new Float32Array((NX + 1) * (NZ + 1) * 2), gi = new Uint32Array(NX * NZ * 6); let o = 0;
  for (let z = 0; z <= NZ; z++) for (let x = 0; x <= NX; x++) { gp[o++] = (x / NX) * 2 - 1; gp[o++] = (z / NZ) * 2 - 1; }
  o = 0; for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const a = z * (NX + 1) + x; gi.set([a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2], o); o += 6; }
  const floorG = new THREE.BufferGeometry(); floorG.setAttribute("aQ", new THREE.BufferAttribute(gp, 2)); floorG.setIndex(new THREE.BufferAttribute(gi, 1));
  const two = (n: string) => `${n}A, ${n}B`;
  const land = { uGrid: val(new V4(0.13, 0, 0.16, 5)), uGrid2: val(0.12), uSteps: val(Array.from({ length: 9 }, () => new V3(0, 0, 0))), uBareOn: val(1), uSlip: val(0),
    uTileA: val(new V4()), uTileB: val(new V4()), uFinA: val(new V4()), uFinB: val(new V4()), uShA: val<THREE.Vector3[]>([]), uShB: val<THREE.Vector3[]>([]), uSunA: val(new V3()), uSunB: val(new V3()), uSunCA: val(new V3()), uSunCB: val(new V3()), uGainA: val(new V3(1, 1, 1)), uGainB: val(new V3(1, 1, 1)), uYawA: val(0), uYawB: val(0), uExpoA: val(1), uExpoB: val(1), uVeilA: val(new V3(1, 1, 1)), uVeilB: val(new V3(1, 1, 1)),
    tGA: val<THREE.Texture>(G.beach.g), tGB: val<THREE.Texture>(G.shop.g), tNA: val<THREE.Texture>(G.beach.n), tNB: val<THREE.Texture>(G.shop.n), tBA: val<THREE.Texture>(G.beach.b), tBB: val<THREE.Texture>(G.shop.b), tEA: lit.tEnv, tEB: lit.tEnvB };
  /* No two prints overlap, so the place itself says which print to look up. */
  const PRINT = /* glsl */ `uniform sampler2D tBare, tStep; uniform vec3 uSteps[9]; uniform float uBareOn;
    float dent(vec2 q) {
      if (uBareOn > 0.5) { float k = clamp(floor((q.x - 0.134) / 0.5 + 0.5), -1.0, 3.0), odd = mod(abs(k), 2.0); vec2 r = vec2(q.x - k * 0.5, (q.y - odd * 0.17) * (1.0 - 2.0 * odd)), u = vec2((268.0 - r.y / 0.0003125) / 512.0, 1.0 - (r.x + 0.026) / 0.32); return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0 ? textureLod(tBare, u, 0.0).r : 0.0; }
      float k = q.y > 0.075 ? 2.0 * floor((q.x - 0.55) / 0.8 + 0.5) + 1.0 : q.x > 2.76 ? 8.0 : 2.0 * floor((q.x - 0.15) / 0.8 + 0.5); if (k < 1.0 || k > 8.0) return 0.0;
      vec3 s = uSteps[int(k) - 1]; if (s.z == 0.0) return 0.0; vec2 r = q - s.xy; r.y *= sign(s.z); vec2 u = vec2((0.0629 - r.y) / 0.1258, (r.x + 0.02) / 0.343); return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0 ? textureLod(tStep, u, 0.0).r * abs(s.z) : 0.0; }`;
  const BACKDROP = /* glsl */ `float veil(vec3 d) { return smoothstep(0.0, 2.6, uWave.z - 5.0 - max(0.0, d.y + 0.12) * 24.0 - abs(atan(d.x, -d.z)) * 1.6); } vec3 view(sampler2D t, vec3 d, float w, float lod) { float c = cos(w), s = sin(w); vec3 e = vec3(c * d.x + s * d.z, d.y, c * d.z - s * d.x); vec2 u = vec2(atan(e.x, -e.z) / 3.9085 + 0.5, 1.0 - (asin(clamp(e.y, -1.0, 1.0)) + 0.7624) / 1.6413); vec3 k = textureLod(t, clamp(u, 0.004, 0.996), lod).rgb; return k * k * 4.0; }`;
  const floorU = { ...land, uWave, uEye: lit.uEye, uPile, uMill, uTime, tBare: val(T.bare), tStep: val(T.step), tPress: val(T.press), tLevel: val(T.level), tTouch: val(T.touch), tShade: val(shade.depthTexture!), uFrom: val(new THREE.Matrix4()), uFoot: val([new V4(), new V4()]), uShadeOn: val(1), uLaser: val(new V4(-1, 0, 0, 0)) };
  const FLOORV = `attribute vec2 aQ; uniform vec4 uGrid, ${two("uTile")}; uniform float uGrid2; uniform sampler2D ${two("tN")}; varying vec3 vAt; varying float vD; ${WAVE}${PRINT}
      void main() { vec2 e = aQ * aQ * aQ * aQ * aQ, q = uGrid.xy + aQ * vec2(uGrid.z, uGrid2) + e * uGrid.w; float m = 1.0, hA = 0.0, l = max(0.0, log2(length(q - uGrid.xy) * 3.0 + 0.7) + 1.4);
      #ifdef ONE
        if (uTileB.w > 0.5) q.y = max(q.y, ${BACK.toFixed(3)});
      #else
        m = wave(q); hA = (textureLod(tNA, q / uTileA.x, l).b - 1.0) * uTileA.y;
      #endif
      float hB = (textureLod(tNB, q / uTileB.x, l).b - 1.0) * uTileB.y, d = dent(q); if (uBareOn > 0.5) { vec2 o = vec2(0.0007, -0.0007); d = d * 0.3 + (dent(q + o.xx) + dent(q + o.xy) + dent(q + o.yx) + dent(q + o.yy)) * 0.175; } vD = d; vAt = vec3(q.x, mix(hA + d * uTileA.z, hB + d * uTileB.z, m) + 0.012 * m * (1.0 - m) * 4.0 * step(uWave.z, 3.0), q.y); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`;
  const FLOORF = `precision highp float; varying vec3 vAt; varying float vD; uniform vec3 uEye; uniform vec4 ${two("uTile")}, ${two("uFin")}; uniform vec3 uShA[9], uShB[9], ${two("uSun")}, ${two("uSunC")}, ${two("uGain")}, ${two("uVeil")}; uniform float ${two("uYaw")}, ${two("uExpo")}, uShadeOn, uTime, uMill; uniform sampler2D ${two("tG")}, ${two("tN")}, ${two("tB")}, ${two("tE")}, tShade, tTouch, tPress; uniform mat4 uFrom; uniform vec4 uFoot[2], uLaser;
      ${LIGHT}${WAVE}${PRINT}${LEVEL}${BACKDROP}
      float lee() { if (uShadeOn <= 0.0) return 1.0; vec4 s = uFrom * vec4(vAt, 1.0); vec3 k = s.xyz * 0.5 + 0.5; if (k.x < 0.0 || k.x > 1.0 || k.y < 0.0 || k.y > 1.0) return 1.0; float r = 0.0, a = hash(gl_FragCoord.xy) * 6.28; for (int i = 0; i < 8; i++) { float w = a + float(i) * 2.4, d = 0.0010 + 0.0022 * sqrt(float(i)); r += step(k.z - 0.003, texture2D(tShade, k.xy + vec2(cos(w), sin(w)) * d).r); } return mix(1.0, r / 8.0, uShadeOn); }
      float touch() { float o = 1.0; for (int i = 0; i < 2; i++) if (uFoot[i].w > 0.0) { vec2 r = vAt.xz - uFoot[i].xy; r.y *= sign(uFoot[i].w); float k = clamp(uFoot[i].z / 0.09, 0.0, 1.0), g = 1.0 + 0.5 * k; vec2 u = vec2((0.0839 - r.y / g) / 0.1677, (r.x + 0.02) / 0.343); u.y = (u.y - 0.5) / g + 0.5; if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) o *= 1.0 - 0.86 * textureLod(tTouch, u, 1.0 + 4.6 * k).r * (1.0 - 0.6 * k); } return o; }
      vec3 paint(vec4 tile, vec4 fin, vec3 sh[9], vec3 sun, vec3 sunc, vec3 gain, sampler2D tG, sampler2D tN, sampler2D tE, vec2 gx, vec2 gy, float w, float lee, float tch, float far) {
        vec2 q = vAt.xz, u = q / tile.x; gx /= tile.x; gy /= tile.x;
        vec3 a = textureGrad(tG, u, gx, gy).rgb, k = textureGrad(tN, u, gx, gy).rgb; a *= a; a *= gain; vec2 s = (k.rg * 2.0 - 1.0) * fin.z; float near = smoothstep(1.4, 0.25, far), grit = 0.0, inn = 1.0, d = 0.0, cave = 1.0;
        if (tile.z > 0.5) {
          a *= 0.86 + 0.3 * noise(q * 9.0); float e = 0.0009; d = dent(q); vec2 g = vec2(dent(q + vec2(e, 0.0)) - d, dent(q + vec2(0.0, e)) - d) / e; s += vec2(-g.x, g.y);
          grit = near * smoothstep(0.75, 0.25, far); if (grit > 0.01) { a *= 1.0 + (noise(q * 1500.0) * 0.6 + noise(q * 3300.0) * 0.4 - 0.5) * 0.7 * grit; s += (vec2(noise(q * 1700.0 + 3.0), noise(q * 1700.0 + 17.0)) - 0.5) * 0.9 * grit; }
          if (d < 0.02 && abs(d) > 0.0001 || length(g) > 0.02) { vec2 dir = sun.xz / sun.y; for (int i = 1; i < 8; i++) { float t = float(i) * float(i) * 0.00086; inn = min(inn, 1.0 - smoothstep(0.0, 0.0016, dent(q + dir * t) - (d + t))); } cave = clamp(1.0 + d * 34.0, 0.42, 1.0); }
          a *= mix(1.0, 0.74, smoothstep(-0.002, -0.011, d) * fin.w);
        }
        vec3 N = normalize(vec3(s.x, 1.0, -s.y)), V = normalize(uEye - vAt); float o = mix(1.0, smoothstep(0.0, 0.75, k.b) * 0.75 + 0.25, step(0.005, tile.y)) * cave * tch, c0 = cos(w), s0 = sin(w); vec3 Nw = vec3(c0 * N.x + s0 * N.z, N.y, c0 * N.z - s0 * N.x);
        float l = max(dot(N, sun), 0.0) * lee * inn; vec3 c = a * (sky(sh, Nw) * o + sunc * l * (0.4 + 0.6 * o)), R = reflect(-V, N); R.y = abs(R.y); vec3 Rw = vec3(c0 * R.x + s0 * R.z, R.y, c0 * R.z - s0 * R.x);
        float f = (0.035 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 5.0) * (1.0 - fin.x)) * fin.y; c += mirror(tE, Rw, fin.x * 6.0 + 0.5) * f * o * o * mix(0.35, 1.0, lee) + sunc * PI * shine(N, V, sun, fin.x + 0.06) * f * lee * inn;
        if (grit > 0.01) c += sunc * 26.0 * lee * inn * grit * step(0.992, hash(floor(q * 2100.0))) * pow(max(0.0, 1.0 - abs(dot(normalize(V + sun), normalize(vec3(hash(floor(q * 2100.0) + 3.0) - 0.5, 0.7, hash(floor(q * 2100.0) + 7.0) - 0.5))) - 0.93) * 14.0), 2.0) * fin.y;
        return c;
      }
      void main() {
        vec2 q = vAt.xz, gx = dFdx(q), gy = dFdy(q); vec3 v = vAt - uEye; float far = length(v), L = lee(), t = touch(); vec3 A = vec3(0.0), B = vec3(0.0);
        #ifdef ONE
          #define SAND B
        #else
          #define SAND A
          float m = wave(q);
        #endif
        // foam and insole darken the bench around them
        if (uPile > 0.0) { float o = 0.0; for (int i = 3; i < 7; i++) o += pile(q, float(i)) * 0.045; t *= 1.0 - min(0.75, o) * step(0.01, uPile); }
        float hz = smoothstep(1.5, 4.2, length(vAt.xz - uEye.xz));
        #ifdef ONE
          if (hz < 1.0 || uTileB.w > 0.5) B = paint(uTileB, uFinB, uShB, uSunB, uSunCB, uGainB, tGB, tNB, tEB, gx, gy, uYawB, L, t, far); if (uTileB.w < 0.5) B = mix(B, view(tBB, v / far, uYawB, 0.0) * uVeilB, hz); B *= uExpoB;
        #else
        m = mix(m, veil(v / far), smoothstep(0.3, 1.0, hz));
        if (m < 0.999) { if (uTileA.w > 0.5 && q.y < ${(BACK - 0.0001).toFixed(4)}) { if (m < 0.5) discard; } A = paint(uTileA, uFinA, uShA, uSunA, uSunCA, uGainA, tGA, tNA, tEA, gx, gy, uYawA, L, t, far); if (uTileA.w < 0.5) A = mix(A, view(tBA, v / far, uYawA, 0.0) * uVeilA, hz); A *= uExpoA; }
        if (m > 0.001) { if (uTileB.w > 0.5 && q.y < ${(BACK - 0.0001).toFixed(4)}) { if (m > 0.5) discard; } B = paint(uTileB, uFinB, uShB, uSunB, uSunCB, uGainB, tGB, tNB, tEB, gx, gy, uYawB, L, t, far); if (uTileB.w < 0.5) B = mix(B, view(tBB, v / far, uYawB, 0.0) * uVeilB, hz); B *= uExpoB; }
        #endif
        if (uLaser.w > 0.0) { // a line of light reads the print, the colours of the pressure stay behind it
          vec2 u = vec2((268.0 - q.y / 0.0003125) / 512.0, 1.0 - (q.x + 0.026) / 0.32); float in_ = step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0), P = textureLod(tPress, clamp(u, 0.0, 1.0), 0.0).r * in_, x = q.x - uLaser.x - vD * 1.9, done = smoothstep(0.0, -0.012, x) * uLaser.w;
          float k = P * 12.0, w = fwidth(k), ln = smoothstep(w * 1.6, 0.0, abs(fract(k - 0.5) - 0.5)) * smoothstep(0.03, 0.08, P); vec3 r = clamp(vec3(1.7 * P - 0.45 + 1.1 * smoothstep(0.45, 0.62, P), 1.35 - abs(P - 0.5) * 2.9, 1.25 - 2.6 * P), 0.0, 1.0); r = mix(vec3(0.12, 0.08, 0.75), r, smoothstep(0.0, 0.2, P)); r *= r;
          float g = dot(SAND, vec3(0.33)); SAND = mix(SAND, (r * 1.5 + 0.02) * (g * 1.5 + 0.03) + r * ln * 0.75, done * smoothstep(0.03, 0.07, P) * 0.92); SAND = mix(SAND, SAND * 0.42, uLaser.w * (1.0 - smoothstep(0.03, 0.07, P) * done) * uLaser.z);
          SAND += vec3(1.0, 0.05, 0.03) * (exp(-x * x * 9.0e5) * 5.0 + exp(-x * x * 9.0e3) * 0.35) * uLaser.w * uLaser.y * smoothstep(0.17, 0.12, abs(q.y));
        }
        #ifdef ONE
          gl_FragColor = show(B);
        #else
          gl_FragColor = show(mix(A, B, m));
        #endif
      }`;
  /* One place needs half the work of two, and without discard the shoes hide the floor behind them for free. */
  const [floorOne, floorTwo] = [{ ONE: "1" }, {}].map((defines) => new THREE.ShaderMaterial({ defines: defines as Record<string, string>, side: THREE.DoubleSide, uniforms: floorU, vertexShader: FLOORV, fragmentShader: FLOORF })), ground = new THREE.Mesh(floorG, floorTwo); ground.frustumCulled = false; ground.renderOrder = 2; stage.add(ground);

  // ---- what is behind it all
  const uInv = val(new THREE.Matrix4()), uTurn = val(new THREE.Matrix3()), uBlur = val(3);
  const wide = Math.tan((19 * Math.PI) / 180);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { ...land, uWave, uEye: lit.uEye, uInv, uTurn, uBlur, tNear: val(T.near), tMid: val(T.mid), tFar: val(T.far), tSoft: val(T.soft) }, vertexShader: PASS, fragmentShader: `precision highp float; varying vec2 vQ; uniform mat4 uInv; uniform mat3 uTurn; uniform vec3 uEye, ${two("uVeil")}; uniform float uBlur, ${two("uYaw")}, ${two("uExpo")}; uniform vec4 ${two("uTile")}; uniform sampler2D ${two("tB")}, tNear, tMid, tFar, tSoft; ${LIGHT}${WAVE}${BACKDROP}
      vec4 shot(sampler2D t, vec2 q, float d, float lod) { vec2 u = q / (vec2(2.2, 1.0) * d * ${wide.toFixed(5)}); vec2 e = 1.0 - abs(u); return vec4(textureLod(t, u * vec2(0.5, -0.5) + 0.5, lod).rgb, smoothstep(0.0, 0.22, min(e.x, e.y))); }
      vec3 wall(vec3 d) { float z = ${(WALL + 0.06).toFixed(3)}, far = uEye.z - z; vec2 q = uEye.xy + d.xy * (far / max(1e-3, -d.z)) - vec2(${SLOT[0]}, ${(SLOT[1] - 0.13).toFixed(3)});
        vec3 s = pow(textureLod(tSoft, q / (vec2(2.2, -1.0) * 1.9 * ${wide.toFixed(5)}) * 0.5 + 0.5, log2(1.0 / max(0.05, -d.z)) * 2.4).rgb, vec3(2.2)), c; s = mix(vec3(dot(s, vec3(0.3, 0.6, 0.1))), s, 0.80) * vec3(0.74, 0.72, 0.68); c = s; float k0 = smoothstep(2.6, 0.9, uBlur);
        if (k0 > 0.0) { vec4 f = shot(tFar, clamp(q, vec2(-3.4, -1.55), vec2(3.4, 1.55)), 4.6, uBlur), m = shot(tMid, q, 1.9, uBlur + 1.0), k = shot(tNear, q, 0.75, uBlur + 2.0); vec3 e = mix(mix(f.rgb, m.rgb, m.a * smoothstep(3.4, 2.2, far)), k.rgb, k.a * smoothstep(1.5, 1.0, far)); e = pow(e, vec3(2.2)); c = mix(s, mix(vec3(dot(e, vec3(0.3, 0.6, 0.1))), e, 0.88) * vec3(0.86, 0.84, 0.79), k0); }
        return c * 1.05 * (0.30 + 0.70 * smoothstep(5.6, 1.0, length(q * vec2(0.8, 1.0)))); }
      void main() { vec3 d = normalize(uTurn * (uInv * vec4(vQ, 0.5, 1.0)).xyz); float m = veil(d); vec3 A = vec3(0.0), B = vec3(0.0);
        if (m < 0.999) A = (uTileA.w > 0.5 ? wall(d) : view(tBA, d, uYawA, 0.0) * uVeilA) * uExpoA; if (m > 0.001) B = (uTileB.w > 0.5 ? wall(d) : view(tBB, d, uYawB, 0.0) * uVeilB) * uExpoB; gl_FragColor = show(mix(A, B, m)); }` })); back.frustumCulled = false; back.renderOrder = 3; stage.add(back);

  // ---- what the steps throw up, crumbs of foam, falling snow
  const bits = (n: number, vs: string, fs: string, more: Record<string, THREE.IUniform>) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; a[i] = s - Math.floor(s); } g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime, uTall, uEye: lit.uEye, uSunC: lit.uSunC, uSh: lit.uSh, uExpo: lit.uExpo, ...more }, vertexShader: `uniform float uTime, uTall; uniform vec3 uEye; varying float vA; varying vec3 vC; ${vs}`, fragmentShader: `precision highp float; varying float vA; varying vec3 vC; uniform vec3 uSh[9], uSunC; uniform float uExpo; ${LIGHT} ${fs}` })); m.frustumCulled = false; m.renderOrder = 8; stage.add(m); return m; };
  const uTall = val(800), uPuff = val(new V4(0, 0, 0, 0)), uKind = val(0), uSnow = val(0);
  // kind 1 leaves, 2 snow, 3 sand
  bits(260, `uniform vec4 uPuff; uniform float uKind; void main() { float t = uPuff.w, a = position.x * 6.283, v = 0.3 + position.y, r = 0.03 + (uKind < 1.5 ? 0.26 : 0.20) * v * (1.0 - exp(-t * 3.2)); float up = (uKind < 1.5 ? 0.62 : uKind < 2.5 ? 0.42 : 0.30) * (0.35 + position.z) * t - (uKind < 1.5 ? 0.36 : 0.62) * t * t; vec3 q = vec3(uPuff.x + 0.02 + 0.26 * position.y + cos(a) * r, max(0.003, up), uPuff.z + sin(a) * r); vec4 c = viewMatrix * vec4(q, 1.0); float s = uKind < 1.5 ? 0.014 + 0.018 * fract(position.x * 57.0) : uKind < 2.5 ? 0.004 + 0.022 * pow(fract(position.x * 91.0), 3.0) : 0.0022 + 0.002 * position.y; vA = step(0.001, t) * (1.0 - (uKind < 1.5 ? smoothstep(0.3, 0.52, t) : smoothstep(0.55, 1.0, t))) * step(position.z, uKind < 1.5 ? 0.24 : 1.0) * smoothstep(-0.004, 0.006, up); vC = vec3(position.xy, t * 3.0 * (position.z - 0.5) + position.x * 6.0); gl_PointSize = vA > 0.0 ? uTall * s / -c.z : 0.0; gl_Position = projectionMatrix * c; }`,
    `uniform float uKind; void main() { if (vA < 0.01) discard; vec2 q = gl_PointCoord * 2.0 - 1.0; float s = sin(vC.z), k = cos(vC.z); q = vec2(k * q.x - s * q.y, s * q.x + k * q.y); vec3 c; float a;
      if (uKind < 1.5) { q.y /= 0.35 + 0.65 * abs(sin(vC.z * 1.7)); float w = 0.62 * (1.0 - q.x * q.x) * (0.75 + 0.25 * q.x) + 0.05 * sin(q.x * 26.0); a = smoothstep(0.06, -0.06, abs(q.y) - w); vec3 h = mix(vec3(0.26, 0.075, 0.018), vec3(0.34, 0.17, 0.035), vC.x); h = mix(h, vec3(0.13, 0.065, 0.028), step(0.45, vC.y)); c = h * (sky(uSh, vec3(0.0, 1.0, 0.0)) + uSunC * 0.42 * (0.6 + 0.4 * q.y)) * (1.0 - 0.35 * smoothstep(0.07, 0.0, abs(q.y))); }
      else { a = smoothstep(1.0, 0.1, length(q)) * (uKind < 2.5 ? 0.72 : 1.0); c = (uKind < 2.5 ? vec3(0.85) : vec3(0.42, 0.31, 0.22)) * (sky(uSh, vec3(0.0, 1.0, 0.0)) + uSunC * 0.5); }
      gl_FragColor = vec4(show(c * uExpo).rgb, a * vA); }`, { uPuff, uKind });
  bits(420, `uniform float uMill, uGo; void main() { float t = fract(position.y * 7.0 + uMill * 9.0), a = (position.x - 0.5) * 2.2; vec3 q = vec3(uMill + 0.004 - 0.10 * t * position.z, 0.02 + (0.55 * position.y + 0.15) * 0.55 * t - 0.36 * t * t, (position.z - 0.5) * 0.085 + a * 0.13 * t); vec4 c = viewMatrix * vec4(q, 1.0); vA = uGo * (1.0 - smoothstep(0.6, 1.0, t)); vC = vec3(position.x, position.y, 0.55 + 0.45 * sin(uMill * 90.0 + position.z * 40.0)); gl_PointSize = vA > 0.0 ? uTall * (0.0006 + 0.0019 * position.x * position.x) / -c.z : 0.0; gl_Position = projectionMatrix * c; }`,
    `uniform vec3 uTint[12]; void main() { if (vA < 0.01) discard; vec2 q = gl_PointCoord * 2.0 - 1.0; if (abs(q.x) + 0.6 * abs(q.y) > 0.9) discard; vec3 c = uTint[int(vC.y * 11.9)] * (sky(uSh, vec3(0.0, 1.0, 0.0)) * 1.2 + uSunC * 0.7) * vC.z; gl_FragColor = vec4(show(c * uExpo).rgb, vA); }`, { uMill, uGo: val(0), uTint: val(tint) });
  bits(520, `uniform float uSnow; void main() { vec3 b = vec3(2.6, 1.6, 2.6), q = mod(position * b + vec3(0.12 * sin(uTime * 0.4 + position.y * 20.0) - uTime * 0.08, -uTime * (0.16 + 0.14 * position.x), 0.0) - uEye, b) - b * 0.5 + uEye; vec4 c = viewMatrix * vec4(q, 1.0); vA = uSnow * step(0.0, q.y) * smoothstep(0.15, 0.5, -c.z); vC = vec3(0.0); float d = -c.z; gl_PointSize = vA > 0.0 ? clamp(uTall * (0.006 + 0.007 * abs(1.0 / d - 1.0)) / d, 1.0, 34.0) : 0.0; vA *= 0.9 / (1.0 + 2.5 * abs(1.0 / d - 1.0)); gl_Position = projectionMatrix * c; }`,
    `void main() { if (vA < 0.01) discard; float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(show(vec3(0.95) * (sky(uSh, vec3(0.0, 1.0, 0.0)) * 1.6 + uSunC * 0.6) * uExpo).rgb, smoothstep(1.0, 0.55, r) * vA); }`, { uSnow });
  const crumbs = (stage.children[stage.children.length - 2] as THREE.Points).material as THREE.ShaderMaterial, floorM = floorTwo;

  /* our floor under its own light should be as bright as the floor in the panorama */
  const gain = Object.fromEntries(SPOTS.map((s) => {
    const w = place[s], mean = { beach: [0.24, 0.2, 0.14], shop: [0.16, 0.055, 0.016], street: [0.34, 0.31, 0.26], park: [0.24, 0.135, 0.05], snow: [0.42, 0.42, 0.43] }[s], up = [0, 1, 2].map((c) => Math.max(0.05, w.sh[0].getComponent(c) * 0.282 + w.sh[1].getComponent(c) * 0.4886 - w.sh[6].getComponent(c) * 0.3154 - w.sh[8].getComponent(c) * 0.5463));
    const t = w.l.tint ?? [1, 1, 1]; return [s, new V3(...(s === "shop" ? [1.5, 1.7, 2.1] : [0, 1, 2].map((c) => Math.min(2.4, (w.ground[c] * t[c]) / (mean[c] * (up[c] + w.sunc.getComponent(c) * w.sun.y))))) as [number, number, number])];
  })) as Record<Spot, THREE.Vector3>;

  return { stage, night, eye, from, shade, lit, land, uWave, uTime, uPile, uMill, uInv, uTurn, uBlur, uPuff, uKind, uSnow, uTall, crumbs, ground, floorOne, floorTwo, floorM, last, insole, left, right, foam, foamAll, foamCut, foamDark, place, gain, G, all: [...Object.values(G).flatMap((x) => Object.values(x)), ...Object.values(T)] };
}

/* the camera: place, x y z, looks at x y z, lens. From the walk on, x is counted from the shoes. */
const CAM = [
  [0, -0.14, 0.29, 0.44, 0.12, 0.135, -0.03, 44], [0.045, -0.10, 0.34, 0.42, 0.12, 0.08, -0.02, 42], [0.10, 0.10, 0.60, 0.20, 0.128, 0, 0.0, 32], [0.165, 0.10, 0.58, 0.24, 0.13, 0, 0.0, 32], [0.215, 0.0, 0.36, 0.50, 0.13, 0.03, 0, 34], [0.265, 0.03, 0.27, 0.40, 0.13, 0.012, 0, 32],
  [0.29, -0.055, 0.075, 0.115, 0.06, 0.018, 0.0, 44], [0.325, 0.085, 0.05, 0.088, 0.20, 0.02, -0.012, 44], [0.35, 0.14, 0.20, 0.34, 0.13, 0.01, 0, 34], [0.385, 0.10, 0.25, 0.42, 0.135, 0.02, 0, 32], [0.44, 0.03, 0.15, 0.62, 0.145, 0.075, 0, 30], [0.47, 0.06, 0.17, 0.66, 0.15, 0.09, 0, 30],
  [0.535, SLOT[0] - 0.03, SLOT[1] - 0.10, WALL + 0.93, SLOT[0], SLOT[1] - 0.13, WALL, 34], [0.555, SLOT[0], SLOT[1] - 0.12, WALL + 1.0, SLOT[0], SLOT[1] - 0.13, WALL, 35], [0.62, SLOT[0], 0.80, WALL + 3.3, SLOT[0], 0.88, WALL, 34],
  [0.685, 0.10, 0.20, 0.86, 0.15, 0.08, 0, 32], [0.75, 0.02, 0.17, 0.76, 0.15, 0.055, 0, 30], [0.79, 0.10, 0.17, 1.02, 0.17, 0.07, 0.05, 30], [0.84, 0.20, 0.16, 1.16, 0.24, 0.085, 0.05, 32], [0.90, 0.36, 0.20, 1.12, 0.24, 0.08, 0.05, 32], [0.95, 0.12, 0.17, 1.14, 0.20, 0.08, 0.05, 32], [0.968, 0.02, 0.19, 1.10, 0.16, 0.07, 0.04, 32], [1, -0.34, 0.33, 1.12, 0.06, 0.02, -0.06, 34],
];
const pose = { x: 0, y: 0, a: 0, b: 0 };
/** One shoe at a moment of the walk. `first` is its first step: 1 for the right shoe, 2 for the left. */
function gait(f: number, first: number) {
  let k = first; while (k < STEPS && f > k) k += 2; if (k > STEPS) k = STEPS + 9;
  const t = f - (k - 1), here = LAND(k - 2), RAD = Math.PI / 180;
  if (t <= 0 || k > STEPS) { const since = f - (k > STEPS ? (first === 1 ? STEPS - 1 : STEPS) : k - 2); pose.x = k > STEPS ? LAND(first === 1 ? STEPS - 1 : STEPS) : here; pose.y = 0; pose.a = k > STEPS || k - 2 > 0 ? 15 * RAD * (1 - part(since, 0, 0.24)) : 0; pose.b = k > STEPS || k === 1 ? 0 : 36 * RAD * part(t, -0.42, 0); return pose; }
  const go = Math.min(1, t); pose.x = mix(here, LAND(k), part(go, 0.05, 1)); pose.y = 0.082 * Math.pow(Math.sin(Math.PI * Math.min(1, go * 1.02)), 1.25) * (1 - 0.35 * go); pose.b = 36 * RAD * (1 - part(go, 0, 0.45)) * (k === 1 ? part(go, 0, 0.16) : 1); pose.a = (-30 * part(go, 0, 0.25) * (1 - part(go, 0.25, 0.68)) + 15 * part(go, 0.6, 0.97)) * RAD; return pose;
}

const v = new V3(), v2 = new V3(), M = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), one = new V3(1, 1, 1), HANG = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, -1, 0), new V3(0, 0, 1), new V3(-1, 0, 0)));
/** Puts everything where it belongs at one point of the scroll and draws it. */
export function act(F: Film, gl: THREE.WebGLRenderer, p: number, time: number, w: number, h: number, sx: number, sy: number) {
  const tall = w < h, f = (STEPS + 0.35) * lin(p, AT.walk[0], AT.walk[1]), walk = part(p, AT.out[0] + 0.02, AT.walk[0] + 0.02), go = STEP * Math.min(f, STEPS - 1) * walk; F.uTime.value = time;

  // which two places are in the picture
  let A: Spot = "beach", B: Spot = "shop", wx = 0.13, wz = 0, r = 19 * Math.pow(lin(p, AT.bench, AT.bench + 0.035), 2);
  if (f >= 1) { let i = 0; while (i < ROUTE.length - 1 && f >= ROUTE[i + 1][0]) i++; B = ROUTE[i][1]; A = i ? ROUTE[i - 1][1] : "shop"; wx = LAND(ROUTE[i][0]) + 0.1; wz = LANE; r = 19 * Math.pow(lin(f, ROUTE[i][0], ROUTE[i][0] + 1.3), 2); }
  else if (p > AT.bench + 0.035) { A = B = "shop"; r = 99; }
  const single = r <= 0 || r >= 19; if (single) { A = B = r <= 0 ? A : B; r = 99; } F.ground.material = single ? F.floorOne : F.floorTwo; F.uWave.value.set(wx, wz, r, 0);
  const L = F.land, a = F.place[A], b = F.place[B], near = part(r, 0.05, 1.6);
  const fill = (s: "A" | "B", n: Spot, k: typeof a) => {
    const u = L as unknown as Record<string, { value: unknown }>, l = k.l, g = F.G[n];
    (u[`uTile${s}`].value as THREE.Vector4).set(l.tile, l.amp, l.print, n === "shop" ? 1 : 0); (u[`uFin${s}`].value as THREE.Vector4).set(l.rough, l.spec, n === "shop" ? 0.7 : 1.25, n === "beach" ? 1 : 0.25);
    u[`uSh${s}`].value = k.sh; u[`uSun${s}`].value = k.sun; u[`uSunC${s}`].value = k.sunc; u[`uGain${s}`].value = F.gain[n]; u[`uYaw${s}`].value = l.yaw; u[`uExpo${s}`].value = l.expo; (u[`uVeil${s}`].value as THREE.Vector3).fromArray(l.veil ?? [1, 1, 1]); u[`tG${s}`].value = g.g; u[`tN${s}`].value = g.n; u[`tB${s}`].value = g.b; u[`tE${s}`].value = g.e;
  };
  fill("A", A, a); fill("B", B, b);
  // things take the light of the place that has reached them
  const S = F.lit; S.uMix.value = near; for (let i = 0; i < 9; i++) S.uSh.value[i].copy(a.sh[i]).lerp(b.sh[i], near); S.uSun.value.copy(a.sun).lerp(b.sun, near).normalize(); if (p > AT.hang[0] && p < AT.back[1]) S.uSun.value.lerp(v.set(-0.42, 0.72, 0.55), part(p, AT.hang[0], AT.hang[1]) * (1 - part(p, AT.back[0], AT.back[1]))).normalize(); S.uSunC.value.copy(a.sunc).lerp(b.sunc, near); S.uYaw.value = mix(a.l.yaw, b.l.yaw, near); S.uExpo.value = mix(a.l.expo, b.l.expo, near);

  // the camera
  const c = CAM.length ? (i: number) => along(CAM, p, i) : () => 0, E = F.eye, lens = c(7) * (tall ? 1.38 - 0.36 * part(p, 0.55, 0.60) * (1 - part(p, 0.63, 0.67)) : 1); v.set(c(1) + go, c(2), c(3)); v2.set(c(4) + go, c(5), c(6)); if (tall) { const k = 0.13 * part(p, 0.78, 0.81) * (1 - part(p, 0.95, 0.968)); v.x -= k; v2.x -= k; } const dist = v.distanceTo(v2); v.x += sx * 0.045 * dist; v.y += sy * -0.03 * dist; if (v.y < 0.02) v.y = 0.02;
  E.position.copy(v); E.fov = lens; E.aspect = w / h; E.near = 0.012; E.far = 40; E.lookAt(v2); E.updateProjectionMatrix();
  const side = tall ? 0 : 0.36 * (1 - part(p, 0.04, 0.10)) + 0.26 * part(p, 0.04, 0.10) * (1 - part(p, 0.27, 0.29)) + 0.24 * part(p, 0.34, 0.38) * (1 - part(p, 0.47, 0.53)) + 0.24 * part(p, 0.67, 0.72), drop = tall ? -0.30 * (1 - part(p, 0.04, 0.10)) + 0.24 * part(p, 0.09, 0.12) * (1 - part(p, 0.46, 0.53)) + 0.24 * part(p, 0.66, 0.70) : 0;
  E.projectionMatrix.elements[8] = -side; E.projectionMatrix.elements[9] = -drop; E.projectionMatrixInverse.copy(E.projectionMatrix).invert(); E.updateMatrixWorld();
  S.uEye.value.copy(E.position); F.uInv.value.copy(E.projectionMatrixInverse); F.uTurn.value.setFromMatrix4(E.matrixWorld); F.uTall.value = (h * gl.getPixelRatio()) / (2 * Math.tan((lens * Math.PI) / 360));
  const spread = part(p, 0.05, 0.11), step = part(p, 0.36, 0.44); L.uGrid.value.set(mix(0.13, v2.x + 0.05, step), mix(0, 0.05, step), mix(mix(0.16, 0.2, spread), 0.95, step), mix(4.5, 11, step)); L.uGrid2.value = mix(0.12, 0.62, step);
  F.uBlur.value = 3.4 * (1 - part(p, AT.hang[0] + 0.02, AT.hang[1])) + 3.4 * part(p, AT.back[0] + 0.005, AT.back[1]);

  // footprints: bare ones at the start, the shoes' own later
  L.uBareOn.value = p < 0.3 ? 1 : 0; F.floorM.uniforms.uLaser.value.set(mix(-0.06, 0.32, lin(p, AT.laser[0], AT.laser[1])), 1 - part(p, AT.laser[1] - 0.004, AT.laser[1] + 0.006), 0.75, part(p, AT.laser[0] - 0.02, AT.laser[0]) * (p < 0.3 ? 1 : 0));
  for (let i = 0; i < 9; i++) { const k = i + 1, on = f > 4 ? (k <= STEPS ? part(f, k - 0.04, k + 0.16) : 0) : 0; L.uSteps.value[i].set(LAND(k), k % 2 ? LANE : 0, k % 2 ? -on : on); }

  // foam, insole
  const pile = 13.8 * lin(p, AT.stack[0], AT.stack[1]), cut = lin(p, AT.mill[0], AT.mill[1]), there = p > AT.stack[0] && p < AT.shoe[1] + 0.01; F.uPile.value = there && cut < 1 ? pile : 0; F.uMill.value = cut > 0 ? mix(-0.05, 0.29, cut) : -1; F.foam.visible = F.foamDark.visible = there && cut < 1; F.foam.material = cut > 0 ? F.foamCut : F.foamAll; F.crumbs.uniforms.uGo.value = cut > 0.02 && cut < 0.98 ? 1 : 0;
  const slide = part(p, AT.shoe[0] - 0.02, AT.shoe[0] + 0.03); F.insole.on = there && cut > 0 && slide < 1; F.insole.own.uCut.value = mix(-0.05, 0.29, cut); F.insole.own.uM.value.compose(v.set(0, 0.0005 + 0.05 * slide, 0), q0.setFromAxisAngle(v2.set(1, 0, 0), 0), one); F.insole.own.uM.value.multiply(M.makeScale(1 - 0.02 * slide, 1 - 0.5 * slide, 1 - 0.1 * slide));

  // the last: comes down on the insole, goes to its peg on the wall, comes back, gets its shoe, is pulled out again
  const down = part(p, AT.last[0], AT.last[1]), hang = part(p, AT.hang[0], AT.hang[1]), back = part(p, AT.back[0], AT.back[1]), out = part(p, AT.out[0] - 0.006, AT.out[1] - 0.004), up = hang * (1 - back), onWall = p > AT.hang[1] && p < AT.back[0];
  F.last.on = p > AT.last[0] && out < 1 && !(onWall && p > 0.585 && p < 0.634); F.last.own.uNear.value = 1 - up;
  { const arc = Math.sin(Math.PI * up), rest = p < AT.hang[1] ? 0.028 : 0.075 * (1 - part(p, AT.shoe[0], AT.shoe[1])); q0.setFromAxisAngle(v2.set(0, 1, 0), (1 - down) * 1.6 + (p < 0.5 ? 0.10 * Math.sin((p - AT.last[1]) * 60) * down * (1 - hang) : 0)); q1.copy(q0).slerp(HANG, up);
    v.set(mix(0, SLOT[0], up), mix(rest + (1 - down) * 0.55 + out * 0.5, SLOT[1] + 0.012, up) + arc * 0.10, mix(0, WALL + 0.022, up) + arc * 0.22); F.last.own.uM.value.compose(v, q1, one); }

  // the shoe comes together around it
  const fit = (x: number) => 1 - part(p, AT.shoe[0] + x, AT.shoe[0] + x + 0.042), O = F.left.own.uOpen.value, k0 = fit(0), k1 = fit(0.008), k2 = fit(0.016), k3 = fit(0.028); O[0].set(-0.10 * k0, -0.16 * k0 * (1 - k0) - 0.0 * k0, 0.62 * k0, -0.5 * k0); O[1].set(0.62 * k1, 0.10 * k1, 0.16 * k1, 0.8 * k1); O[2].set(-0.66 * k2, 0.13 * k2, -0.10 * k2, -0.7 * k2); O[3].set(0.02 * k3, 0.5 * k3, 0.10 * k3, 0.9 * k3);
  F.left.on = p > AT.shoe[0]; F.right.on = p > AT.out[0]; const rise = 0.075 * (1 - part(p, AT.shoe[0], AT.shoe[1])), land = part(p, AT.out[0], AT.out[1]);
  const foot = F.floorM.uniforms.uFoot.value as THREE.Vector4[], soft = B === "snow" || B === "beach" ? 0.011 : B === "park" ? 0.007 : 0;
  { const g = gait(f, 2), y = g.y + rise - soft * near; F.left.own.uGait.value.set(g.b, g.a, 0, 0); F.left.own.uM.value.makeTranslation(g.x, y, 0); foot[0].set(g.x, 0, Math.max(0, g.y + rise + Math.max(0, Math.abs(g.a) * 0.12 + g.b * 0.05)), F.left.on ? Math.max(0.001, 1 - k0) : 0); if (k0 > 0.02) foot[0].w = 0; }
  { const g = gait(f, 1), y = g.y - soft * near + (1 - land) * 0.45; F.right.own.uGait.value.set(g.b, g.a, 0, 0); F.right.own.uM.value.makeTranslation(g.x, y, LANE).multiply(M.makeScale(1, 1, -1)); foot[1].set(g.x, LANE, Math.max(0, g.y + (1 - land) * 0.4 + Math.abs(g.a) * 0.12 + g.b * 0.05), F.right.on ? -1 : 0); }

  // what flies up at each step
  const k = Math.floor(f), t = f - k; F.uKind.value = B === "park" ? 1 : B === "snow" ? 2 : B === "beach" && f >= 7 ? 3 : 0; F.uPuff.value.set(LAND(k), 0, k % 2 ? LANE : 0, k >= 1 && k < STEPS + 1 && F.uKind.value > 0 ? Math.min(1, t * 1.15 + 0.001) : 0);
  F.uSnow.value = (B === "snow" ? near : A === "snow" ? 1 - near : 0) * (f > 4.5 ? 1 : 0);

  // shadows of everything that stands or floats here
  const busy = F.left.on || F.last.on || F.insole.on || F.foam.visible; F.floorM.uniforms.uShadeOn.value = busy ? (r < 3 && r > 0.05 ? 1 - 0.6 * Math.sin(Math.PI * near) : 1) * (up > 0.02 ? 1 - up : 1) : 0;
  if (busy) { v2.set(0.15 + (F.right.on ? go + 0.05 : 0), 0.05, F.right.on ? 0.07 : 0); F.from.position.copy(v2).addScaledVector(S.uSun.value, 1.4); F.from.lookAt(v2); F.from.updateMatrixWorld(); F.from.updateProjectionMatrix(); (F.floorM.uniforms.uFrom.value as THREE.Matrix4).multiplyMatrices(F.from.projectionMatrix, F.from.matrixWorldInverse); const to = gl.getRenderTarget(); gl.setRenderTarget(F.shade); gl.clear(); gl.render(F.night, F.from); gl.setRenderTarget(to); }
  gl.render(F.stage, E);
}
