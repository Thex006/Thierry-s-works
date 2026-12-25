import * as THREE from "three";
import { FILMS } from "./films";

/* One film in three sets: A the shop, B a farmhouse kitchen, C a ship's cabin. Metres, y up, the visitor looks along -z.
   All light was worked out beforehand, in three groups per set, so every lamp can still be turned up and down here. */
type Head = { at: Record<string, [number, string, number[]]>; n: number };
type Props = Head & { m: number; names: string[]; box: number[][]; place: Record<"A" | "B" | "C", (number[] | null)[]>; top: number[][] };
type Bin<H> = { head: H; get: (k: string) => Uint8Array | Int8Array | Uint16Array | Float32Array };
const KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, float32: Float32Array } as const;

async function bin<H extends Head>(url: string): Promise<Bin<H>> {
  const r = await fetch(url), b = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as H;
  return { head, get: (k) => { const [o, t, s] = head.at[k]; return new KIND[t as keyof typeof KIND](b, 4 + n + o, s.reduce((x, y) => x * y, 1)); } };
}
const json = (u: string) => fetch(u).then((r) => r.json());
const picture = async (u: string) => createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: "none" });
const FILES = ["skin0", "skin1", "skin2", "slope", "metal", "tiles", "relief", "lightA", "lightB", "lightC", "envA", "envB", "envC", "cinema"] as const;
export async function load() {
  const [props, A, B, C, skin, light, env, ...pics] = await Promise.all([bin<Props>("/set/props.bin"), bin("/set/houseA.bin"), bin("/set/houseB.bin"), bin("/set/houseC.bin"), json("/set/skin.json"), json("/set/light.json"), json("/set/env.json"), ...FILES.map((f) => picture(`/set/${f}.webp`))]);
  return { props, house: { A, B, C }, skin: skin as { order: number[]; hero: number; big: number }, light: light as Record<string, number[]>, env: env as Record<string, number[]>, pic: Object.fromEntries(FILES.map((f, i) => [f, pics[i] as ImageBitmap])) as Record<(typeof FILES)[number], ImageBitmap> };
}
export type Kit = Awaited<ReturnType<typeof load>>;

const val = <V,>(value: V) => ({ value }), V3 = THREE.Vector3, rad = Math.PI / 180;
export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const m0 = slope(i), m1 = slope(i + 1), t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + m0 * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + m1 * h * (t3 - t2) + d * 0;
}

/* ---------- pictures ---------- */
/** Cuts sheets of square pictures into the layers of one texture. */
function layers(sheets: { pic: ImageBitmap; cell: number; n: number; cols: number }[], size: number, srgb: boolean, more?: { pic: ImageBitmap; cell: number; cols: number }) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const x = c.getContext("2d", { willReadFrequently: true })!, total = sheets.reduce((a, s) => a + s.n, 0), out = new Uint8Array(size * size * 4 * total);
  let l = 0;
  for (const s of sheets) for (let i = 0; i < s.n; i++, l++) {
    x.drawImage(s.pic, (i % s.cols) * s.cell, Math.floor(i / s.cols) * s.cell, s.cell, s.cell, 0, 0, size, size); const d = x.getImageData(0, 0, size, size).data;
    if (more) { x.drawImage(more.pic, (l % more.cols) * more.cell, Math.floor(l / more.cols) * more.cell, more.cell, more.cell, 0, 0, size, size); const m = x.getImageData(0, 0, size, size).data; for (let k = 0; k < m.length; k += 4) d[k + 3] = m[k]; }
    out.set(d, l * size * size * 4);
  }
  const t = new THREE.DataArrayTexture(out, size, size, total); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = srgb ? 4 : 2; t.needsUpdate = true;
  return t;
}
/** Three grey pictures under each other become red, green and blue: one colour for each group of lights. */
function groups(pics: ImageBitmap[]) {
  const w = pics[0].width, h = pics[0].height / 3, c = document.createElement("canvas"); c.width = w; c.height = h * 3;
  const x = c.getContext("2d", { willReadFrequently: true })!, out = new Uint8Array(w * h * 4 * pics.length);
  pics.forEach((p, i) => { x.drawImage(p, 0, 0); const d = x.getImageData(0, 0, w, h * 3).data, n = w * h * 4; for (let g = 0; g < 3; g++) for (let k = 0, o = i * n + g, s = g * n; k < n; k += 4) out[o + k] = d[s + k]; });
  return { out, w, h };
}

/* ---------- light and surface, the same for everything ---------- */
const SURFACE = /* glsl */ `
  precision highp sampler2DArray;
  uniform sampler2DArray tEnv; uniform vec3 uEnv[9], uLive, uLiveAt; uniform float uSeen;
  const float PI = 3.14159265;
  vec3 seen(int set, vec3 d, float rough) { vec2 q = vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, acos(clamp(d.y, -1.0, 1.0)) / PI); vec3 e = textureLod(tEnv, vec3(q, float(set)), rough * 6.0).rgb; e *= e * e; return e.r * uEnv[set * 3] + e.g * uEnv[set * 3 + 1] + e.b * uEnv[set * 3 + 2]; }
  /** colour, light that falls on it, where from; own is 0 in the first set, 1 in the second */
  vec3 lit(vec3 at, vec3 n, vec3 bent, vec3 colour, float rough, float metal, vec3 light, vec3 from, int a, int b, float own) {
    vec3 v = normalize(cameraPosition - at); if (dot(n, v) < 0.0) { n = -n; bent = -bent; } bent = normalize(bent + v * max(0.0, 0.04 - dot(bent, v)));
        light *= clamp(1.0 + 1.1 * (dot(bent, from) - dot(n, from)), 0.25, 1.8);
    rough = mix(0.12 + 0.88 * rough, max(rough, 0.32), metal); vec3 f0 = mix(vec3(0.04), colour, metal), dif = colour * (1.0 - metal); float nv = max(dot(bent, v), 0.0), r2 = max(rough * rough, 0.012), a2 = r2 * r2;
    vec3 f = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0), o = dif * light;
    float open = min(1.0, 0.22 + 1.5 * dot(light, vec3(0.33)));
    vec3 r = reflect(-v, bent); r.y = abs(r.y) < 2.0 ? r.y : 0.0; vec3 e; if (b == a || own <= 0.0) e = seen(a, r, rough); else if (own >= 1.0) e = seen(b, r, rough); else e = mix(seen(a, r, rough), seen(b, r, rough), own);
    float gloss = mix(0.6, 1.0, metal); o += f * e * open * gloss * uSeen * smoothstep(-0.1, 0.25, nv);
    vec3 h = normalize(v + from); float nh = max(dot(bent, h), 0.0), k = nh * nh * (a2 - 1.0) + 1.0; o += f * light * min(a2 / (k * k) * 0.25, mix(2.0, 6.0, metal)) * step(0.0, dot(n, from)) * smoothstep(0.02, 0.3, nv);
    if (uLive.r > 0.0) {
      vec3 toLive = uLiveAt - at; float d2 = dot(toLive, toLive); vec3 l2 = toLive / sqrt(d2 + 1e-4), live = uLive / (d2 + 0.05); o += dif * (live * max(dot(bent, l2) * 0.6 + 0.4, 0.0) + uLive * vec3(0.10, 0.17, 0.34) * (0.6 + 0.4 * bent.y));
      h = normalize(v + l2); nh = max(dot(bent, h), 0.0); k = nh * nh * (a2 - 1.0) + 1.0; o += f * live * min(a2 / (k * k) * 0.25, 9.0) * max(dot(bent, l2), 0.0);
    }
    return o;
  }
  vec3 bend(vec3 n, vec3 at, vec2 uv, vec2 s) { vec3 a = dFdx(at), b = dFdy(at); vec2 c = dFdx(uv), d = dFdy(uv); vec3 p = cross(b, n), q = cross(n, a), t = p * c.x + q * d.x, u = p * c.y + q * d.y; float k = max(dot(t, t), dot(u, u)); return k == 0.0 ? n : normalize((t * s.x + u * s.y) * inversesqrt(k) + n * sqrt(max(0.05, 1.0 - dot(s, s)))); }`;
const END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";

/* Where each lamp stands, to know which side shines. Blender's x, y, z become x, z, -y. */
const at = (x: number, y: number, z: number) => new V3(x, z, -y);
const LAMPS = [at(-1.2, -3.4, 2.0), at(0.4, -0.35, 2.75), at(0.16, 0.92, 1.53), at(-3.88, 0.93, 2.88), at(-0.8, 0.0, 3.0), at(-0.36, 0.02, 0.93), at(3.3, 2.75, 2.85), at(-0.12, 0.25, 1.5), at(0.12, 0.25, 1.5)];
const COLOUR = [[0.86, 0.93, 1.0], [1, 0.7, 0.4], [1, 0.52, 0.2], [1, 0.86, 0.66], [0.8, 0.9, 1.0], [1, 0.52, 0.2], [0.42, 0.6, 1.0], [1, 0.54, 0.22], [1, 0.54, 0.22]].map((c) => new V3(...(c as [number, number, number])));
export const GREY = ["A", "B", "C"] as const;

type Way = { a: THREE.Matrix4 | null; b: THREE.Matrix4 | null; c: THREE.Matrix4 | null; pa: THREE.Vector3; pb: THREE.Vector3; qa: THREE.Quaternion; qb: THREE.Quaternion; ka: number; kb: number; mid: THREE.Vector3; spin: THREE.Vector3; turn: number; late: number };

export function make(gl: THREE.WebGLRenderer, kit: Kit, font: string) {
  const scene = new THREE.Scene(), { props, skin } = kit, H = props.head, N = H.names.length;
  /* the antiques: one shape, with a number for each piece */
  const n = H.n, un = (k: string) => { const d = props.get(k), o = new Uint8Array(n); for (let i = 0, s = 0; i < n; i++) o[i] = s = (s + d[i]) & 255; return o; };
  const un2 = (k: string) => { const h = props.get(`${k}h`), l = props.get(`${k}l`), o = new Uint16Array(n); for (let i = 0, s = 0; i < n; i++) o[i] = s = (s + (h[i] << 8) + l[i]) & 65535; return o; };
  const ids = props.get("part"), lay = props.get("lay"), P = [un2("p0"), un2("p1"), un2("p2")], U = [un2("u0"), un2("u1")], O = [un("n0"), un("n1")], L = Array.from({ length: 9 }, (_, i) => un(`l${i}`)), place = new Map(skin.order.map((m, i) => [m, i]));
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), uv = new Float32Array(n * 2), id = new Uint8Array(n * 4), li = [0, 1, 2].map(() => new Uint8Array(n * 4));
  for (let i = 0; i < n; i++) {
    const b = H.box[ids[i]]; for (let j = 0; j < 3; j++) pos[i * 3 + j] = b[j] + (P[j][i] / 65535) * b[j + 3];
    let x = ((O[0][i] << 24) >> 24) / 127, y = ((O[1][i] << 24) >> 24) / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (t < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } const s = 127 / Math.hypot(x, y, z); nor[i * 4] = x * s; nor[i * 4 + 1] = y * s; nor[i * 4 + 2] = z * s;
    for (let j = 0; j < 2; j++) uv[i * 2 + j] = ((U[j][i] << 16) >> 16) / 8192;
    id[i * 4] = ids[i]; id[i * 4 + 1] = place.get(lay[i]) ?? 0; for (let g = 0; g < 9; g++) li[(g / 3) | 0][i * 4 + (g % 3)] = L[g][i];
  }
  const f = [props.get("i0"), props.get("i1"), props.get("i2")], idx = new Uint32Array(H.m); for (let i = 0, hi = -1; i < H.m; i++) { const v = hi + 1 - (f[0][i] | (f[1][i] << 8) | (f[2][i] << 16)); idx[i] = v; if (v > hi) hi = v; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("id", new THREE.BufferAttribute(id, 4)); li.forEach((a, i) => g.setAttribute(`l${i}`, new THREE.BufferAttribute(a, 4, true))); g.setIndex(new THREE.BufferAttribute(idx, 1));

  const cols = (s: number) => Math.min(8, s), hero = layers([{ pic: kit.pic.skin0, cell: 1024, n: skin.hero, cols: 3 }], 1024, true), rest = skin.order.length - skin.hero - skin.big;
  const skins = layers([{ pic: kit.pic.skin1, cell: 512, n: skin.big, cols: cols(skin.big) }, { pic: kit.pic.skin2, cell: 256, n: rest, cols: cols(rest) }], 512, true), slope = layers([{ pic: kit.pic.slope, cell: 256, n: skin.order.length, cols: 8 }], 256, false, { pic: kit.pic.metal, cell: 256, cols: 8 });
  const tiles = layers([{ pic: kit.pic.tiles, cell: 1024, n: 11, cols: 4 }], 1024, true), relief = layers([{ pic: kit.pic.relief, cell: 512, n: 11, cols: 4 }], 512, false);
  const e = groups([kit.pic.envA, kit.pic.envB, kit.pic.envC]), env = new THREE.DataArrayTexture(e.out, e.w, e.h, 3); env.wrapS = THREE.RepeatWrapping; env.minFilter = THREE.LinearMipmapLinearFilter; env.magFilter = THREE.LinearFilter; env.generateMipmaps = true; env.needsUpdate = true;
  const places = new THREE.DataTexture(new Float32Array(N * 16), 4, N, THREE.RGBAFormat, THREE.FloatType); places.needsUpdate = true;

  const level = new Float32Array(9).fill(1), uLight = val(Array.from({ length: 9 }, () => new V3())), uEnv = val(Array.from({ length: 9 }, () => new V3())), uHouse = val(Array.from({ length: 9 }, () => new V3()));
  const all = { tEnv: val(env), uEnv, uLive: val(new V3()), uLiveAt: val(new V3()), uSeen: val(1) }, uSet = val(0), uLamp = val(LAMPS);
  const mine = new THREE.ShaderMaterial({
    uniforms: { ...all, tPlace: val(places), tHero: val(hero), tSkin: val(skins), tSlope: val(slope), uLight, uLamp, uSet, uHero: val(skin.hero) }, side: THREE.FrontSide,
    vertexShader: /* glsl */ `
      attribute vec4 id, l0, l1, l2; uniform highp sampler2D tPlace; uniform vec3 uLight[9], uLamp[9]; uniform int uSet; centroid varying vec3 vAt, vN, vLight, vFrom; centroid varying vec2 vUv; varying float vOwn; flat varying float vLay;
      vec3 sum(vec4 l, int s, vec3 p, inout vec3 from) { l *= l; vec3 o = vec3(0.0); for (int g = 0; g < 3; g++) { vec3 c = l[g] * uLight[s * 3 + g]; o += c; from += normalize(uLamp[s * 3 + g] - p) * dot(c, vec3(0.33)); } return o; }
      void main() {
        int k = int(id.x + 0.5); vec4 a = texelFetch(tPlace, ivec2(0, k), 0), b = texelFetch(tPlace, ivec2(1, k), 0), c = texelFetch(tPlace, ivec2(2, k), 0), d = texelFetch(tPlace, ivec2(3, k), 0);
        vec4 p = vec4(position, 1.0); vAt = vec3(dot(a, p), dot(b, p), dot(c, p)); vN = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)); vUv = uv; vLay = id.y; vOwn = d.x; vec3 q = vec3(0.0, 0.0001, 0.0);
        if (uSet == 2) vLight = sum(l2, 2, vAt, q); else { vec3 q2 = q; vec3 x = sum(l0, 0, vAt, q), y = sum(l1, 1, vAt, q2); vLight = mix(x, y, d.x) * d.y; q = mix(q, q2, d.x); } vFrom = normalize(q); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
      }`,
    fragmentShader: /* glsl */ `${SURFACE}
      uniform sampler2DArray tHero, tSkin, tSlope; uniform float uHero; uniform int uSet; centroid varying vec3 vAt, vN, vLight, vFrom; centroid varying vec2 vUv; varying float vOwn; flat varying float vLay;
      void main() {
        vec2 q = vec2(vUv.x, -vUv.y); vec4 s = texture(tSlope, vec3(q, vLay)); vec2 qx = dFdx(q), qy = dFdy(q); vec3 c; if (vLay < uHero - 0.5) c = textureGrad(tHero, vec3(q, vLay), qx, qy).rgb; else c = textureGrad(tSkin, vec3(q, vLay - uHero), qx, qy).rgb;
        vec3 n = normalize(vN); if (dot(n, cameraPosition - vAt) < 0.0) n = -n; vec3 m = bend(n, vAt, vUv, s.xy * 2.0 - 1.0); float metal = s.a; c = mix(c, min(c * 1.25, vec3(1.0)), metal);
        gl_FragColor = vec4(lit(vAt, n, m, c, clamp(s.b, 0.12, 1.0), metal, vLight, normalize(vFrom), uSet == 2 ? 2 : 0, uSet == 2 ? 2 : 1, vOwn), 1.0); ${END}
      }`,
  });
  const runs: [number, number, number][] = []; for (let i = 0; i < H.m; i += 3) { const k = ids[idx[i]], r = runs[runs.length - 1]; if (r && r[0] === k) r[2] += 3; else runs.push([k, i, 3]); }
  const ball = H.box.map((b) => new THREE.Sphere(new V3(b[0] + b[3] / 2, b[1] + b[4] / 2, b[2] + b[5] / 2), Math.hypot(b[3], b[4], b[5]) / 2));
  const things = new THREE.Mesh(g, [mine]); things.frustumCulled = false; scene.add(things);

  /* walls, shelves, floors */
  const uGroup = val(Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 1))), uRoll = val(new THREE.Matrix4()), house = Object.fromEntries(GREY.map((s, i) => {
    const h = kit.house[s], m = h.head.n, src = h.get("p"), sn = h.get("n"), p = new Float32Array(m * 3), q = new Int8Array(m * 4), ix = new Uint16Array(m * 1.5), t = h.get("t"), t4 = new Uint8Array(m * 4), c = h.get("c"), c4 = new Uint8Array(m * 4);
    for (let k = 0; k < m; k++) { p.set([src[k * 3], src[k * 3 + 2], -src[k * 3 + 1]], k * 3); q.set([sn[k * 3], sn[k * 3 + 2], -sn[k * 3 + 1]], k * 4); t4.set(t.subarray(k * 3, k * 3 + 3), k * 4); c4.set(c.subarray(k * 3, k * 3 + 3), k * 4); }
    for (let k = 0; k < m / 4; k++) ix.set([0, 1, 2, 0, 2, 3].map((x) => x + k * 4), k * 6);
    const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.BufferAttribute(p, 3)); b.setAttribute("normal", new THREE.BufferAttribute(q, 4, true)); b.setAttribute("uv", new THREE.BufferAttribute(h.get("u"), 2)); b.setAttribute("lm", new THREE.BufferAttribute(h.get("l"), 2, true)); b.setAttribute("tint", new THREE.BufferAttribute(c4, 4, true)); b.setAttribute("about", new THREE.BufferAttribute(t4, 4)); b.setIndex(new THREE.BufferAttribute(ix, 1));
    const l = groups([kit.pic[`light${s}`]]), lm = new THREE.DataTexture(l.out, l.w, l.h); lm.minFilter = lm.magFilter = THREE.LinearFilter; lm.needsUpdate = true;
    const o = new THREE.Mesh(b, new THREE.ShaderMaterial({
      uniforms: { ...all, tTile: val(tiles), tRelief: val(relief), tLight: val(lm), uHouse, uLamp, uGroup, uRoll }, side: THREE.FrontSide, defines: { SET: i },
      vertexShader: /* glsl */ `attribute vec4 about, tint; attribute vec2 lm; uniform vec4 uGroup[10]; uniform mat4 uRoll; varying vec3 vAt, vN, vTint; varying vec2 vUv, vLm; flat varying float vLay, vOn;
        void main() { vec4 g = SET == 1 ? uGroup[int(about.y + 0.5)] : vec4(0.0, 0.0, 0.0, 1.0); vec4 p = modelMatrix * vec4(position + g.xyz, 1.0); vN = normal; if (SET == 2 && about.z > 0.5) { p = uRoll * p; vN = mat3(uRoll) * vN; } vAt = p.xyz; vOn = g.w; vTint = tint.rgb * tint.rgb * 1.6; vUv = uv; vLm = lm; vLay = about.x; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: /* glsl */ `${SURFACE}
        uniform sampler2DArray tTile, tRelief; uniform sampler2D tLight; uniform vec3 uHouse[9], uLamp[9]; varying vec3 vAt, vN, vTint; varying vec2 vUv, vLm; flat varying float vLay, vOn;
        void main() {
          vec2 q = vec2(vUv.x, -vUv.y); vec3 c = texture(tTile, vec3(q, vLay)).rgb * vTint, s = texture(tRelief, vec3(q, vLay)).rgb, l = texture2D(tLight, vLm).rgb; l *= l; vec3 light = vec3(0.0), from = vec3(0.0, 0.001, 0.0);
          for (int g = 0; g < 3; g++) { vec3 k = l[g] * uHouse[SET * 3 + g]; light += k; from += normalize(uLamp[SET * 3 + g] - vAt) * dot(k, vec3(0.33)); }
          vec3 n = normalize(vN); gl_FragColor = vec4(lit(vAt, n, bend(n, vAt, vUv, s.xy * 2.0 - 1.0), c, clamp(s.b + 0.16, 0.3, 1.0), 0.0, light * vOn, normalize(from), SET, SET, 0.0), 1.0); ${END}
        }`,
    }));
    o.frustumCulled = false; scene.add(o); return [s, o];
  })) as unknown as Record<"A" | "B" | "C", THREE.Mesh>;

  /* flames, lamps, beams: light you can see */
  const glow = (size: number, body: string, more: Record<string, THREE.IUniform> = {}) => {
    const u = { uSize: val(new THREE.Vector2(size, size)), uOn: val(1), uTime: val(0), uC: val(new V3(1, 0.6, 0.25)), ...more }, o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
      vertexShader: "varying vec2 q; uniform vec2 uSize; void main() { q = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += q * uSize; gl_Position = projectionMatrix * p; }", fragmentShader: `varying vec2 q; uniform float uOn, uTime; uniform vec3 uC; void main() { ${body} }` }));
    o.frustumCulled = false; o.renderOrder = 5; scene.add(o); return Object.assign(o, { u });
  };
  const flame = glow(0.035, `float t = uTime * 9.0; vec2 p = q; p.x += sin(p.y * 3.0 - t) * 0.10 * (p.y + 1.0) * 0.5; float w = 0.42 * sqrt(max(0.0, 1.0 - p.y)) * smoothstep(-1.0, -0.55, p.y); float d = 1.0 - smoothstep(w * 0.35, w + 0.02, abs(p.x)); float core = 1.0 - smoothstep(0.0, w * 0.8 + 0.01, abs(p.x)); vec3 c = mix(vec3(1.0, 0.42, 0.07), vec3(1.0, 0.86, 0.55), core); c = mix(vec3(0.12, 0.2, 0.7), c, smoothstep(-0.95, -0.5, p.y)); gl_FragColor = vec4(c * d * uOn, 1.0);`);
  const halo = glow(0.42, "float r = length(q), f = max(0.0, 1.0 - r); gl_FragColor = vec4(uC * (f * f * f * 0.55 + 0.02 / (r * r + 0.035) * f) * uOn, 1.0);"), lens = glow(0.62, "float r = length(q), f = max(0.0, 1.0 - r); gl_FragColor = vec4(uC * (f * f * f * 0.6 + 0.045 / (r * r + 0.05) * f + 0.12 * f * f * smoothstep(0.05, 0.0, abs(q.y))) * uOn, 1.0);");
  const cone = new THREE.CylinderGeometry(0.12, 1, 1, 40, 20, true); cone.translate(0, -0.5, 0);
  const beam = (() => { const u = { uOn: val(0), uTime: val(0), uC: val(new V3(1, 0.86, 0.66)) }, o = new THREE.Mesh(cone, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
    vertexShader: "varying vec3 p, n, v; void main() { p = position; vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normalize(vec3(position.x, 0.0, position.z))); v = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec3 p, n, v; uniform float uOn, uTime; uniform vec3 uC; void main() { float e = pow(abs(dot(normalize(v), normalize(n))), 2.2), l = -p.y, s = 0.7 + 0.3 * sin(l * 13.0 + sin(atan(p.x, p.z) * 5.0) * 2.0 + uTime * 0.4); gl_FragColor = vec4(uC * e * s * 0.10 * uOn * (1.0 - smoothstep(0.35, 1.0, l)) / (0.35 + l * 1.6), 1.0); }" })); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); return Object.assign(o, { u }); })();
  const chimney = new THREE.LatheGeometry([[0.027, 0.098], [0.036, 0.115], [0.04, 0.135], [0.037, 0.158], [0.029, 0.178], [0.026, 0.19]].map(([x, y]) => new THREE.Vector2(x, y)), 28), pane = new THREE.Mesh(chimney, new THREE.ShaderMaterial({ uniforms: { ...all, uW: val(0), uGlow: val(1) }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
    vertexShader: "varying vec3 a, n; void main() { vec4 w = modelMatrix * vec4(position, 1.0); a = w.xyz; n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `${SURFACE} varying vec3 a, n; uniform float uGlow; uniform int uW; void main() { vec3 v = normalize(cameraPosition - a), m = normalize(n); if (dot(m, v) < 0.0) m = -m; float f = 0.04 + 0.7 * pow(1.0 - dot(m, v), 3.0); gl_FragColor = vec4(seen(uW, reflect(-v, m), 0.1) * f + vec3(1.0, 0.5, 0.16) * uGlow * (0.05 + 0.22 * pow(1.0 - dot(m, v), 2.0)), 1.0); ${END} }` }));
  pane.matrixAutoUpdate = false; pane.frustumCulled = false; pane.renderOrder = 3; scene.add(pane);

  /* the way every piece takes from the shelf to the kitchen */
  const turn = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1), matrix = (r: number[] | null) => (r ? new THREE.Matrix4().set(...(r as [number, number, number, number, number, number, number, number, number, number, number, number]), 0, 0, 0, 1).premultiply(turn) : null), rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ways: Way[] = H.names.map((_, i) => {
    const a = matrix(H.place.A[i]), b = matrix(H.place.B[i]), c = matrix(H.place.C[i]), pa = new V3(), pb = new V3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), s = new V3(), r = rnd(i, 1) * Math.PI * 2; let ka = 1, kb = 1;
    if (b) { b.decompose(pb, qb, s); kb = s.x; } if (a) { a.decompose(pa, qa, s); ka = s.x; } else if (b) { pa.set(Math.cos(r) * 5.5, 2.2 + rnd(i, 2) * 2.5, Math.sin(r) * 4.5 + 1); qa.copy(qb); ka = kb; }
    const mid = new V3().addVectors(pa, pb).multiplyScalar(0.5).add(new V3(Math.cos(r) * 1.2, 0.6 + rnd(i, 3) * 1.0, Math.sin(r) * 0.9 + 0.7));
    return { a, b, c, pa, pb, qa, qb, ka, kb, mid, spin: new V3(rnd(i, 4) - 0.5, rnd(i, 5) - 0.5, rnd(i, 6) - 0.5).normalize(), turn: 2.5 + rnd(i, 7) * 4, late: a ? rnd(i, 8) * 0.4 : 0.1 + rnd(i, 8) * 0.32 };
  });

  /* the old cinema */
  const film = new THREE.WebGLRenderTarget(960, 512, { samples: 4, type: THREE.HalfFloatType }), hall = new THREE.Texture(kit.pic.cinema as unknown as HTMLImageElement); hall.colorSpace = THREE.SRGBColorSpace; hall.flipY = false; hall.minFilter = THREE.LinearMipmapLinearFilter; hall.anisotropy = 4; hall.needsUpdate = true;
  const cinema = { tHall: val(hall), tFilm: val(film.texture), tRoll: val(credits(font)), uZoom: val(0), uAspect: val(2), uFilm: val(2), uRoll: val(0), uCut: val(0), uHall: val(0.1) }, house2 = new THREE.Scene(), eye = new THREE.Camera(), wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: cinema, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: /* glsl */ `varying vec2 q; uniform sampler2D tHall, tFilm, tRoll; uniform float uZoom, uAspect, uFilm, uRoll, uCut, uHall;
      const vec4 X = vec4(0.3490, 0.6860, 0.6915, 0.3435), Y = vec4(0.2370, 0.2270, 0.5790, 0.5790); const float A = 1.92; // corners of the screen in the photo of the hall
      void main() {
        vec2 mid = vec2(0.5175, 0.4055), near = vec2(0.336, 0.336 * A / uAspect), far = uAspect > A ? vec2(1.0, A / uAspect) : vec2(uAspect / A, 1.0); if (near.y > 0.345) near *= 0.345 / near.y;
        vec2 size = exp(mix(log(near), log(far), uZoom)), at = clamp(mix(mid, vec2(0.5), uZoom), size * 0.5, 1.0 - size * 0.5) + q * vec2(0.5, -0.5) * size;
        vec3 h = texture2D(tHall, at).rgb; float g = dot(h, vec3(0.3, 0.55, 0.15)); vec3 c = mix(vec3(g), h, mix(0.34, 0.86, smoothstep(2.2, 6.0, h.r / (h.g + 0.01)))) * vec3(1.0, 0.86, 0.72); c = pow(c, vec3(1.45)) * uHall * (1.0 - 0.75 * smoothstep(0.2, 0.62, length((at - mid) * vec2(1.0, 0.8))));
        float v = (at.y - 0.232) / 0.347, l = mix(X.x, X.w, v), r = mix(X.y, X.z, v), u = (at.x - l) / (r - l), t = mix(Y.x, Y.y, u), b = mix(Y.w, Y.z, u); v = (at.y - t) / (b - t);
        vec2 e = min(vec2(u, v), 1.0 - vec2(u, v)) * vec2(A * 300.0, 300.0); float on = clamp(min(e.x, e.y) * 0.8 + 0.5, 0.0, 1.0);
        vec2 f = vec2(u, 1.0 - v) - 0.5; f *= uFilm > 1.88 ? vec2(1.88 / uFilm, 1.0) : vec2(1.0, uFilm / 1.88); vec3 s = texture2D(tFilm, f + 0.5).rgb * (1.0 - uCut); s = toneMapping(s); float w = texture2D(tRoll, vec2(u, 1.0 - (uRoll + v * 0.235))).r; s += vec3(1.0, 0.97, 0.9) * w * uCut;
        float d = length((at - mid) * vec2(1.0, 0.55)), spill = exp(-d * 3.6) * (0.05 + 0.05 * uCut); c += c / uHall * spill * vec3(0.75, 0.85, 1.0);
        gl_FragColor = vec4(mix(toneMapping(c), s, on), 1.0); #include <colorspace_fragment>
      }`.replace("1.0); #include", "1.0);\n#include").replace("fragment>\n      }", "fragment>\n}") }));
  wall.frustumCulled = false; house2.add(wall);

  return { gl, scene, u: { ...all, uSet, uLight, uHouse, uGroup, uRoll }, level, kit, ways, places, house, things, runs, ball, flame, halo, lens, beam, pane, cinema, film, house2, eye, lantern: H.names.indexOf("lantern"), loose: new Set(["camera", "ladder"].map((x) => H.names.indexOf(x))) };
}
export type Film = ReturnType<typeof make>;

function credits(font: string) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 2316; const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.textAlign = "center";
  x.font = `62px ${font}`; x.fillText("WITH THINGS FROM", 512, 700); x.font = `150px ${font}`; x.fillText("THE LACQUER CHEST", 512, 850); x.font = `84px ${font}`; FILMS.slice(0, 14).forEach((f, i) => x.fillText(f.toUpperCase(), 512, 1090 + i * 92));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------- the film itself ---------- */
export const CUT = { page: [0.525, 0.6], clap: [0.6, 0.655], sea: 0.655, hall: 0.865 };
//  scroll, camera x y z, looks at x y z, opening
const SHOP = [[0, 0.25, 1.45, 3.9, 0.25, 1.28, -1, 36], [0.035, 0.25, 1.45, 3.8, 0.25, 1.28, -1, 36], [0.105, 0.75, 1.62, 0.75, 0.62, 1.52, -1, 34], [0.15, 0.1, 1.58, 0.15, 0.22, 1.5, -1, 34], [0.2, 0.3, 1.6, 1.7, 0.05, 1.5, -0.4, 36], [0.27, 2.3, 2.3, 4.1, -0.1, 1.2, 0, 38], [0.335, 4.1, 3.0, 4.7, -0.25, 0.95, -0.1, 36], [0.375, 3.9, 2.8, 4.6, -0.25, 0.95, -0.1, 36], [0.43, 1.2, 1.72, 2.6, -0.15, 0.95, -0.3, 38], [0.47, 0.15, 1.55, 1.55, -0.05, 0.86, -0.12, 36], [0.52, 0.0, 2.35, 0.06, 0, 0.8, 0, 34], [0.61, 0.0, 2.2, 0.06, 0, 0.8, 0, 34]];
const SHIP = [[0.655, 0.0, 1.5, 1.25, 0, 1.18, -0.9, 54], [0.7, 0.25, 1.32, 0.75, -0.05, 1.12, -0.9, 50], [0.745, 0.05, 1.4, 1.5, 0, 1.15, -0.9, 48], [0.8, -2.2, 2.0, 4.0, 0, 0.95, -0.6, 38], [0.85, -3.7, 2.4, 4.7, 0.1, 0.95, -0.8, 36], [1, -3.9, 2.5, 4.9, 0.1, 0.95, -0.8, 36]];
const Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), P0 = new V3(), P1 = new V3(), S0 = new V3(), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), EYE = new THREE.Frustum(), BALL = new THREE.Sphere(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), HOOK = at(0, 0.25, 2.0);
let warmed = false;
export const isWarm = () => { warmed = true; };

export function act(s: Film, cam: THREE.PerspectiveCamera, p: number, time: number, w: number, h: number, sx = 0, sy = 0) {
  const { u, level: l } = s, ship = p >= CUT.sea, hall = p >= CUT.hall, a = w / h, tall = a < 1, show = (o: THREE.Object3D, on: boolean) => { o.visible = !warmed || on; };
  const k = ship ? SHIP : SHOP, wink = 0.9 + 0.06 * Math.sin(time * 11.3) + 0.05 * Math.sin(time * 17.7 + Math.sin(time * 5.1));
  cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); P0.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = Math.min(3, cam.position.distanceTo(P0)), above = !ship ? part(p, 0.47, 0.515) : 0;
  cam.up.set(0, 1 - above, -above).normalize(); const first = tall ? 1 - part(p, 0.01, 0.08) : 0; cam.position.z += 1.2 * first; P0.x += 0.9 * first; cam.position.x += 0.9 * first; P0.y -= 0.35 * first; cam.position.y -= 0.1 * first; cam.lookAt(P0); cam.translateX(sx * reach * 0.045); cam.translateY(-sy * reach * 0.03); cam.lookAt(P0);
  const roll = ship ? 0.062 * Math.sin(time * 0.85) + 0.018 * Math.sin(time * 1.63) : 0; if (ship) cam.rotateZ(roll * 0.45 * (1 - part(p, 0.745, 0.8)));
  const fov = along(k, p, 7), open = tall ? mix(1.75, 1.25, first) : Math.min(1.35, Math.max(0.97, 2.05 / a)); cam.fov = (Math.atan(Math.tan((fov * rad) / 2) * open) * 2) / rad; cam.aspect = a; cam.near = Math.min(0.08, reach * 0.05); cam.far = 60; cam.updateProjectionMatrix(); if (tall && p < 0.05) { cam.projectionMatrix.elements[9] += 0.62 * (1 - part(p, 0.004, 0.05)); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } cam.updateMatrixWorld(); // on a phone the words stand above the shelf

  /* how far each lamp is turned up */
  const night = part(p, 0.1, 0.165), away = part(p, 0.175, 0.235), fill = part(p, 0.315, 0.38), q = (p - 0.345) / 0.022, clunk = q < 0 ? 0 : q < 0.12 ? 0.55 : q < 0.2 ? 0.1 : q < 0.34 ? 0.8 : q < 0.42 ? 0.35 : 1, set = part(p, 0.29, 0.335);
  l[0] = mix(0.92, 0.012, night); l[1] = mix(1.15, 0, part(p, 0.12, 0.15)); l[2] = mix(1.6, 2.6, night) * wink * (1 - away); l[0] *= 1 - away;
  l[3] = clunk; l[4] = mix(0.02, 1, fill); l[5] = mix(0, 3.2, set) * wink * mix(1, 0.6, fill);
  const swing = Math.sin(time * 1.25) * (0.7 + 0.2 * Math.sin(time * 0.37)); l[6] = 1.2; l[7] = (0.5 - 0.5 * swing) * wink * 1.8; l[8] = (0.5 + 0.5 * swing) * wink * 1.8;
  for (let g = 0; g < 9; g++) { const i = (g / 3) | 0, c = COLOUR[g], n = s.kit; u.uLight.value[g].copy(c).multiplyScalar(l[g] * n.props.head.top[i][g % 3]); u.uHouse.value[g].copy(c).multiplyScalar(l[g] * n.light[GREY[i]][g % 3]); u.uEnv.value[g].copy(c).multiplyScalar(l[g] * n.env[GREY[i]][g % 3]); }
  u.uSet.value = ship ? 2 : 0; const back = part(p, 0.18, 0.29) * 5;
  s.house.A.position.z = -back; show(s.house.A, !ship && p < 0.29); show(s.house.B, !ship && p > 0.19); show(s.house.C, ship);

  /* walls roll in from the dark: floor, back, left, right, beams, lamps, cloth, camera */
  const G = u.uGroup.value, come = (i: number, from: number, x: number, y: number, z: number, long = 0.06) => { const e = 1 - part(p, from, from + long); G[i].set(x * e, y * e, z * e, 1); };
  come(0, 0, 0, 0, 0); come(1, 0.19, 0, -0.35, 0, 0.05); come(2, 0.225, 0.4, 0, -6); come(3, 0.24, -7, 0, 0.5); come(4, 0.252, 7, 0, 0.3); come(5, 0.27, 0, 3.4, 0, 0.055); come(6, 0.262, -5, 0, 0); come(7, 0.275, -4, 0, 3); come(8, 0.25, -5, 0, -3); come(9, 0.285, 0.6, 0, 5);

  /* the antiques */
  const D = s.places.image.data as Float32Array, near: boolean[] = []; EYE.setFromProjectionMatrix(M2.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const fly = (p - 0.185) / 0.13; M1.makeRotationZ(roll); M1.elements[13] = 0.3 * (1 - Math.cos(roll)); if (ship) u.uRoll.value.copy(M1); let lamp = M0;
  s.ways.forEach((o, i) => {
    let m = ZERO, own = 0, on = 1;
    if (ship) { if (o.c) { m = M0.copy(o.c); if (i === s.lantern) { P1.copy(HOOK).applyMatrix4(M1); Q0.setFromAxisAngle(S0.set(0, 0, 1), swing * 16 * rad); m.premultiply(ZERO0.makeTranslation(-HOOK.x, -HOOK.y, -HOOK.z)).premultiply(ZERO0.makeRotationFromQuaternion(Q0)).premultiply(ZERO0.makeTranslation(P1.x, P1.y, P1.z)); } else if (!s.loose.has(i)) m.premultiply(M1); } }
    else {
      const e = o.b ? (i === s.lantern ? part(fly, 0, 0.8) : part(fly, o.late, o.late + 0.6)) : 0;
      if (e >= 1) { m = M0.copy(o.b!); own = 1; }
      else if (o.a && e <= 0) { if (o.b || p < 0.29) { m = M0.copy(o.a); m.elements[14] -= back; } }
      else if (o.b) {
        const f = 1 - e, arc = i === s.lantern ? 0.25 : 1; P0.copy(o.pa); if (o.a) P0.z -= back * (1 - part(e, 0, 0.3)) * 0.6; P1.addVectors(P0, o.pb).multiplyScalar(0.5).lerp(o.mid, arc); P0.multiplyScalar(f * f).addScaledVector(P1, 2 * f * e).addScaledVector(o.pb, e * e);
        Q0.slerpQuaternions(o.qa, o.qb, e); Q1.setFromAxisAngle(o.spin, o.turn * f * e * f * 2.2 * (i === s.lantern ? 0.12 : 1)); m = M0.compose(P0, Q0.premultiply(Q1), S0.setScalar(mix(o.ka, o.kb, e))); own = e; on = o.a ? 1 : part(e, 0, 0.5); if (!o.a && e <= 0) m = ZERO;
      }
    }
    const t = m.elements, r = i * 16; D[r] = t[0]; D[r + 1] = t[4]; D[r + 2] = t[8]; D[r + 3] = t[12]; D[r + 4] = t[1]; D[r + 5] = t[5]; D[r + 6] = t[9]; D[r + 7] = t[13]; D[r + 8] = t[2]; D[r + 9] = t[6]; D[r + 10] = t[10]; D[r + 11] = t[14]; D[r + 12] = own; D[r + 13] = on;
    if (i === s.lantern) { lamp = LAMP.copy(m); }
    near[i] = !warmed || (m !== ZERO && (hall || EYE.intersectsSphere(BALL.copy(s.ball[i]).applyMatrix4(m))));
  });
  s.places.needsUpdate = true;
  const seen = s.things.geometry; seen.clearGroups(); // only the pieces in sight are drawn
  for (const [k, from, count] of s.runs) { const g = seen.groups[seen.groups.length - 1]; if (!near[k]) continue; if (g && g.start + g.count === from) g.count += count; else seen.addGroup(from, count, 0); }

  /* the flame, and its light on everything that is in the air */
  P1.set(0, 0, 0.137).applyMatrix4(lamp); s.flame.position.copy(P1); s.halo.position.copy(P1); s.pane.matrix.copy(lamp).multiply(M1.copy(turnBack)); s.pane.matrixWorldNeedsUpdate = true; for (const o of [s.flame, s.halo, s.lens, s.beam]) o.u.uTime.value = time;
  const day = ship ? 0.8 : mix(mix(0.5, 1, night), 0.45, fill); s.flame.u.uOn.value = 1; s.halo.u.uOn.value = day * wink * 0.62; s.halo.u.uSize.value.setScalar(mix(0.26, 0.6, ship ? 0.6 : night * (1 - fill))); (s.pane.material as THREE.ShaderMaterial).uniforms.uGlow.value = day * wink; (s.pane.material as THREE.ShaderMaterial).uniforms.uW.value = ship ? 2 : fly > 0.5 ? 1 : 0;
  const air = ship ? 0 : part(p, 0.17, 0.215) * (1 - part(p, 0.3, 0.345)); u.uLiveAt.value.copy(P1); u.uLive.value.set(1, 0.52, 0.2).multiplyScalar(2.2 * air * wink); u.uSeen.value = 1;
  /* the film lamp */
  const from = ship ? P0.set(3.3, 2.85, -2.75) : P0.set(-3.88, 2.88, -0.93), to = ship ? S0.set(-0.2, 0.75, -0.55) : S0.set(-0.35, 0.75, -0.18), far = from.distanceTo(to) * (ship ? 0.95 : 1.05);
  s.beam.position.copy(from); Q0.setFromUnitVectors(P1.set(0, -1, 0), S0.sub(from).normalize()); s.beam.quaternion.copy(Q0); s.beam.scale.set(far * 0.38, far, far * 0.38); s.beam.u.uOn.value = ship ? 0.75 * part(p, 0.745, 0.79) : clunk * (1 - part(p, 0.43, 0.47)); s.beam.u.uC.value.copy(COLOUR[ship ? 6 : 3]); show(s.beam, s.beam.u.uOn.value > 0.01);
  s.lens.position.copy(from).addScaledVector(S0, 0.05); s.lens.u.uOn.value = s.beam.u.uOn.value; s.lens.u.uC.value.copy(COLOUR[ship ? 6 : 3]); show(s.lens, s.beam.u.uOn.value > 0.01);
  s.gl.toneMappingExposure = ship ? 1.25 : 1.12;

  /* the last cut: all of it was on a cinema screen */
  const c = s.cinema; c.uAspect.value = a; c.uZoom.value = part(p, CUT.hall + 0.006, 0.95); c.uCut.value = part(p, 0.915, 0.93); c.uRoll.value = mix(0.12, 0.66, Math.max(0, (p - 0.92) / 0.08)); c.uHall.value = mix(0.09, 0.42, part(p, 0.965, 1));
  if ((hall && c.uCut.value < 1) || !warmed) { const H = Math.min(720, Math.round(h * 0.8)), W = Math.round(H * Math.min(2.2, Math.max(1.2, a))); if (s.film.width !== W || s.film.height !== H) s.film.setSize(W, H); c.uFilm.value = W / H; cam.aspect = W / H; cam.fov = 36; cam.updateProjectionMatrix(); s.gl.setRenderTarget(s.film); s.gl.render(s.scene, cam); s.gl.setRenderTarget(null); }
  return hall;
}
const ZERO0 = new THREE.Matrix4(), LAMP = new THREE.Matrix4(), turnBack = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
