import * as THREE from "three";

/* One unit is about 80 cm, the floor is y = 0. The machine stands in the middle, its front to +z, its wheel to the right. */
type Tex = THREE.Texture;
export type Maps = Record<string, Tex>;
type Kit = { lo: number[]; hi: number[]; lods: { at: number; v: number; i: number }[]; bin: ArrayBuffer };
export const load = async (): Promise<Kit> => { const [set, bin] = await Promise.all([fetch("/set/set.json").then((r) => r.json()), fetch("/set/set.bin").then((r) => r.arrayBuffer())]); return { ...set, bin }; };

/** How far apart the machines stand in the hall. */
export const GRID = [1.42, 1.3];
/** Where the needle goes in, and the far corner of the world where the underside of the cloth is shown. */
export const NEEDLE = new THREE.Vector3(0.0215, 0.9697, 0.034), UNDER = new THREE.Vector3(0, 1.4, 0);

/** The light of a hall, kept as an ordinary picture: (value / 24) to the power of 1/4. */
export function hallLight(gl: THREE.WebGLRenderer, img: HTMLImageElement) {
  const c = document.createElement("canvas"), w = (c.width = img.naturalWidth), h = (c.height = img.naturalHeight), x = c.getContext("2d")!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4);
  for (let i = 0; i < d.length; i++) f[(h - 1 - ((i / 4 / w) | 0)) * w * 4 + (i % (w * 4))] = i % 4 === 3 ? 1 : (d[i] / 255) ** 4 * 24;
  const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const p = new THREE.PMREMGenerator(gl), env = p.fromEquirectangular(t).texture;
  t.dispose(); p.dispose();
  return env;
}

const val = <V,>(value: V) => ({ value });
export const world = () => ({ uDim: val(1), uTime: val(0), uS: val(0) });
export type World = ReturnType<typeof world>;
type Own = Record<string, THREE.IUniform>;

const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float f3(vec3 p) { return n3(p) * 0.55 + n3(p * 2.1 + 7.0) * 0.3 + n3(p * 4.3 + 3.0) * 0.15; }`;
const ENV = THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/textureLod\( envMap, (envMapRotation \* \w+), ([^;]+) \);/g, "textureLod( envMap, $1, $2 ) * uDim;");

type How = { own?: Own; vars?: string; move?: string; pars?: string; body?: string; slope?: string };
/** Ordinary three.js material with its own shape and surface. move: may set turned and objectNormal. body: sets colour, rough, metal, open. */
function lit(u: World, key: string, how: How, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial(p), bend = (s: { uniforms: Own; vertexShader: string }) => {
    Object.assign(s.uniforms, u, how.own);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp, vOp, vOn; uniform float uTime, uS; ${how.vars ?? ""}`);
    return s;
  };
  m.onBeforeCompile = (s) => {
    bend(s);
    s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nvOn = objectNormal; vec3 turned = position; ${how.move ?? ""}`).replace("#include <begin_vertex>", "vec3 transformed = turned; vOp = position; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp, vOp, vOn; uniform float uDim, uTime, uS; ${NOISE} ${how.pars ?? ""}`).replace("#include <envmap_physical_pars_fragment>", ENV)
      .replace("#include <map_fragment>", `vec3 glow = vec3(0.0); float rough = 0.5, metal = 0.0, open = 1.0, shine = 1.0; ${how.body ?? ""}`).replace("#include <roughnessmap_fragment>", "float roughnessFactor = rough;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metal;")
      .replace("#include <normal_fragment_maps>", how.slope ?? "")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= mix(open, 1.0, 0.25); reflectedLight.directDiffuse *= smoothstep(0.0, 0.45, open) * uDim; reflectedLight.directSpecular = min(reflectedLight.directSpecular * smoothstep(0.0, 0.45, open) * uDim, vec3(1.7)) * shine; reflectedLight.indirectSpecular *= shine;")
      .replace("#include <opaque_fragment>", "outgoingLight += glow;\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => key;
  // the same shape again, for the shadow it throws
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  d.onBeforeCompile = (s) => { bend(s); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `vec3 objectNormal = vec3(normal), turned = position; ${how.move ?? ""}\nvec3 transformed = turned;`); };
  d.customProgramCacheKey = () => `${key} shadow`;
  return { m, d };
}
const FRAME = { vars: "varying vec3 vX, vY, vZ;", move: "vX = mat3(modelMatrix)[0]; vY = mat3(modelMatrix)[1]; vZ = mat3(modelMatrix)[2];", pars: "varying vec3 vX, vY, vZ;" };
/** Bends the surface by the slope of a height written as a formula. */
const bump = (g: string) => `{ vec3 g = ${g}; normal = normalize(normal - mat3(viewMatrix) * mat3(vX, vY, vZ) * g); }`;
const put = (g: THREE.BufferGeometry, l: { m: THREE.Material; d: THREE.Material }) => { const o = new THREE.Mesh(g, l.m); o.customDepthMaterial = l.d; o.frustumCulled = false; return o; };

/* How the treadle turns the wheel: middle of the wheel, the pin of its crank, the hinge of the treadle, the joint between treadle and rod (y, z). */
const HUB = [0.5645, -0.0395], PIN = [0.0315, -0.0065], HINGE = [0.088, 0.039], JOINT = [0.128, -0.181], HAND = [1.152, 0.0255];
const LONG = Math.hypot(HUB[0] + PIN[0] - JOINT[0], HUB[1] + PIN[1] - JOINT[1]), ARM = Math.hypot(JOINT[0] - HINGE[0], JOINT[1] - HINGE[1]);
const REST = [Math.atan2(JOINT[1] - HINGE[1], JOINT[0] - HINGE[0]), Math.atan2(JOINT[1] - HUB[1] - PIN[1], JOINT[0] - HUB[0] - PIN[0])];
/** Where every moving part is after s stitches: wheel, hand wheel, treadle, rod, the pin (y, z), needle, thread lever. */
export function gearing(s: number, out: Float32Array | number[] = [], o = 0) {
  const t = s * Math.PI * 2, w = t / 5.5, c = Math.cos(w), n = Math.sin(w), y = HUB[0] + PIN[0] * c - PIN[1] * n, z = HUB[1] + PIN[0] * n + PIN[1] * c;
  const dy = HINGE[0] - y, dz = HINGE[1] - z, d = Math.hypot(dy, dz), a = (LONG * LONG - ARM * ARM + d * d) / (2 * d), h = Math.sqrt(Math.max(0, LONG * LONG - a * a)), jy = y + (a * dy + h * dz) / d, jz = z + (a * dz - h * dy) / d;
  out[o] = w; out[o + 1] = t; out[o + 2] = Math.atan2(jz - HINGE[1], jy - HINGE[0]) - REST[0]; out[o + 3] = Math.atan2(jz - z, jy - y) - REST[1];
  out[o + 4] = y - HUB[0] - PIN[0]; out[o + 5] = z - HUB[1] - PIN[1]; out[o + 6] = 0.0035 - 0.0165 * Math.cos(t); out[o + 7] = -0.012 * Math.cos(t - 1.1);
  return out;
}

/** One shape for one or for hundreds of machines. Every machine has its own place and its own moment. */
export function machines(kit: Kit, lod: number, spots: [number, number, number][], t: Maps, u: World) {
  const { at, v, i } = kit.lods[lod], q = new Uint16Array(kit.bin, at, v * 4), s = new Int8Array(kit.bin, at + v * 8, v * 4), w = new Uint16Array(kit.bin, at + v * 12, v * 2), idx = new Uint32Array(kit.bin.slice(at + v * 16, at + v * 16 + i * 4)), crowd = spots.length > 1;
  const P: number[] = [], A: number[] = [], N: number[] = [], U: number[] = [], I: number[] = Array.from(idx);
  for (let k = 0; k < v; k++) { for (let j = 0; j < 3; j++) { P.push(kit.lo[j] + (q[k * 4 + j] / 65535) * (kit.hi[j] - kit.lo[j])); N.push(s[k * 4 + j] / 127); } A.push(s[k * 4 + 3] & 255, q[k * 4 + 3] / 65535); U.push(w[k * 2] / 65535, w[k * 2 + 1] / 65535); }
  if (crowd) { // the cloth each of them is sewing: flat on the table, then hanging over the edge
    const a = P.length / 3, nx = 5, line = [[-0.16, 0.973], [0.1, 0.973], [0.3, 0.973], [0.33, 0.95], [0.336, 0.84], [0.334, 0.7]];
    line.forEach(([z, y], r) => { for (let c = 0; c <= nx; c++) { const x = -0.33 + (c / nx) * 0.5, f = r > 3 ? Math.sin(c * 2.4) * 0.018 : 0, up = r < 3 ? 1 : r === 3 ? 0.7 : 0.05, side = r > 3 ? Math.cos(c * 2.4) * 0.5 : 0, l = Math.hypot(side, up, 1 - up); P.push(x, y, z + f); N.push(-side / l, up / l, (1 - up) / l); A.push(11, r > 3 ? 0.75 : 1); U.push(c / nx, r / 5); if (r && c) { const b = a + r * (nx + 1) + c; I.push(b, b - nx - 1, b - 1, b - 1, b - nx - 1, b - nx - 2); } } });
  }
  const g = new THREE.InstancedBufferGeometry(), n = spots.length, at4 = new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap(([x, z, r]) => [x, z, r, 0])), 4), move = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), more = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  move.setUsage(THREE.DynamicDrawUsage); more.setUsage(THREE.DynamicDrawUsage); g.instanceCount = n;
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("about", new THREE.Float32BufferAttribute(A, 2)); g.setAttribute("spot", at4); g.setAttribute("move", move); g.setAttribute("more", more); g.setIndex(I);
  const l = lit(u, crowd ? "crowd" : "machine", {
    own: { tSkin: val(t.skin), tMetal: val(t.metal) },
    vars: "attribute vec2 about; attribute vec4 spot, move, more; varying vec4 vAb;",
    move: /* glsl */ `
      int k = int(about.x + 0.5); vec2 c = vec2(0.0), go = vec2(0.0); float a = 0.0;
      if (k == 1) { a = move.y; c = vec2(${HAND}); } else if (k == 3 || k == 8) { a = move.x; c = vec2(${HUB}); } else if (k == 4) { a = move.z; c = vec2(${HINGE}); } else if (k == 6) { a = move.w; c = vec2(${HUB[0] + PIN[0]}, ${HUB[1] + PIN[1]}); go = more.xy; } else if (k == 2) go.x = more.z; else if (k == 10) go.x = more.w; else if (k == 9) go.x = position.y < 1.08 ? more.z * smoothstep(1.06, 1.0, position.y) : more.w * smoothstep(1.095, 1.12, position.y) * smoothstep(1.18, 1.15, position.y);
      if (a != 0.0) { float s = sin(a), o = cos(a); vec2 p = turned.yz - c; turned.yz = c + vec2(p.x * o - p.y * s, p.x * s + p.y * o); p = objectNormal.yz; objectNormal.yz = vec2(p.x * o - p.y * s, p.x * s + p.y * o); }
      turned.yz += go; if (k == 9) turned += objectNormal * 0.00035; vAb = vec4(about, spot.z, position.x); turned.xz += spot.xy;`,
    pars: "uniform sampler2D tSkin, tMetal; varying vec4 vAb;",
    body: /* glsl */ `
      int part = int(vAb.x + 0.5); vec3 k = texture2D(tMetal, vNormalMapUv).rgb, c = texture2D(tSkin, vNormalMapUv).rgb; rough = k.g; metal = k.b; open = clamp(vAb.y * 1.5, 0.0, 1.0);
      if (part == 0 && vOp.y > 0.9 && min(c.g, c.b) > 0.12) { c = min(c, vec3(0.34)); metal = 1.0; rough = max(rough, 0.42); shine = 0.6; }
      if (part == 0 && metal < 0.35 && vOp.y < 0.9712) { float g = n3(vOp * vec3(14.0, 60.0, 190.0)) * 0.6 + n3(vOp * vec3(30.0, 120.0, 520.0)) * 0.4; c = c * vec3(2.5, 1.95, 1.5) * (0.72 + 0.5 * g); rough = 0.36 + 0.2 * g; }
      else if (part == 0 && max(c.r, c.g) < 0.09) rough = min(rough, 0.3); if (part == 0 && metal > 0.35 && c.b > 0.12) rough = max(rough, 0.4); if (c.r - c.b > 0.1 && c.b < 0.14 && metal > 0.35) { rough = 0.34; metal = 1.0; c *= 1.25; }
      if (part == 0 && vOp.y > 0.9712 && vOp.y < 1.03 && distance(vOp.xz, vec2(0.0215, 0.03)) < 0.03) { c = vec3(0.5, 0.48, 0.45) * (0.6 + 2.2 * dot(c, vec3(0.33))); metal = 1.0; rough = 0.34; }
      if (part != 0 || c.b > 0.12) { float seen = 1.0 - smoothstep(0.0002, 0.0012, fwidth(vOp.y) + fwidth(vOp.x)); if (seen > 0.0) { float rub = n3(vOp * vec3(700.0, 5200.0, 700.0)) * 0.6 + n3(vOp * 1900.0) * 0.4, pit = 0.45 * smoothstep(0.7, 0.95, n3(vOp * 1250.0 + 9.0)); c = mix(c, c * (0.72 + 0.62 * rub) * (1.0 - 0.6 * pit), seen); rough = mix(rough, clamp(rough * (0.7 + 0.7 * rub) + 0.3 * pit, 0.12, 0.9), seen); } c = min(c, vec3(0.6)); }
      if (part == 5 && vAb.w > 0.25) discard; if (part == 9) { c = vec3(0.62, 0.012, 0.02); rough = 0.6; metal = 0.0; }
      if (part == 11) { float h = fract(vAb.z * 7.31); c = h < 0.18 ? vec3(0.66, 0.02, 0.03) : h < 0.34 ? vec3(0.85, 0.5, 0.03) : h < 0.48 ? vec3(0.02, 0.1, 0.42) : h < 0.6 ? vec3(0.03, 0.34, 0.32) : h < 0.72 ? vec3(0.78, 0.76, 0.7) : h < 0.84 ? vec3(0.72, 0.16, 0.24) : vec3(0.1, 0.3, 0.09); vec2 q = vNormalMapUv * vec2(0.5, 0.62) * 22.0; float w = fract(vAb.z * 23.7); vec3 b = mix(c, vec3(0.86, 0.84, 0.78), 0.85); if (w < 0.25) c = mix(c, b, 0.5 * (step(0.5, fract(q.x)) + step(0.5, fract(q.y)))); else if (w < 0.45) c = mix(c, b, step(0.72, fract(q.x * 0.8))); else if (w < 0.62) c = mix(c, b, 1.0 - smoothstep(0.2, 0.26, length(fract(q * 0.7) - 0.5))); rough = 0.9; metal = 0.0; }
      diffuseColor.rgb = c;`,
    slope: "if (vAb.x < 8.5 || vAb.x > 11.5) { vec2 g = texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0; normal = normalize(tbn * vec3(g, sqrt(max(0.05, 1.0 - dot(g, g))))); }",
  }, { normalMap: t.slope });
  const o = put(g, l); o.castShadow = o.receiveShadow = !crowd;
  const tmp = new Float32Array(8);
  return { o, run(s: number) { for (let k = 0; k < n; k++) { gearing(s * (crowd ? 0.85 + 0.3 * ((spots[k][2] * 91.7) % 1) : 1) + (crowd ? spots[k][2] * 40 : 0), tmp); move.array.set(tmp.subarray(0, 4), k * 4); more.array.set(tmp.subarray(4, 8), k * 4); } move.needsUpdate = more.needsUpdate = true; } };
}

/* ---------- the design: an underline in plain stitches, then the words in satin stitch ---------- */
const INK = [[[0.0,36.4],[6.1,39.4],[12.1,45.5],[21.2,57.6],[27.3,66.7],[33.3,78.8],[36.4,87.9],[36.4,97.0],[33.3,100.0],[30.3,100.0],[27.3,97.0],[24.2,90.9],[24.2,84.8],[27.3,78.8],[33.3,72.7],[42.4,66.7],[48.5,60.6],[51.5,54.5],[51.5,48.5],[48.5,42.4],[45.5,39.4],[36.4,36.4],[24.2,36.4],[15.2,39.4],[9.1,45.5],[6.1,51.5],[6.1,57.6]],[[69.7,78.8],[69.7,75.8],[72.7,75.8],[72.7,78.8],[69.7,78.8]],[[60.6,51.5],[66.7,63.6],[60.6,45.5],[60.6,39.4],[63.6,36.4],[66.7,36.4],[72.7,39.4],[75.8,42.4],[81.8,51.5]],[[81.8,51.5],[87.9,60.6],[93.9,63.6],[97.0,60.6],[97.0,57.6],[93.9,45.5],[90.9,36.4]],[[93.9,45.5],[97.0,51.5],[103.0,60.6],[109.1,63.6],[115.2,63.6],[118.2,60.6],[118.2,54.5],[115.2,45.5],[115.2,39.4],[118.2,36.4],[121.2,36.4],[127.3,39.4],[130.3,42.4],[136.4,51.5]],[[157.6,57.6],[157.6,60.6],[154.5,63.6],[148.5,63.6],[142.4,60.6],[139.4,57.6],[136.4,51.5],[136.4,45.5],[139.4,39.4],[145.5,36.4],[154.5,36.4],[163.6,42.4],[169.7,51.5]],[[172.7,42.4],[178.8,45.5],[181.8,48.5],[184.8,54.5],[184.8,60.6],[181.8,63.6],[178.8,63.6],[172.7,60.6],[169.7,54.5],[169.7,45.5],[172.7,39.4],[178.8,36.4],[184.8,36.4],[190.9,39.4],[193.9,42.4],[200.0,51.5]],[[284.8,87.9],[269.7,36.4]],[[290.9,100.0],[272.7,36.4]],[[290.9,100.0],[281.8,90.9],[272.7,84.8],[266.7,81.8]],[[287.9,90.9],[275.8,84.8],[266.7,81.8]],[[363.6,78.8],[360.6,72.7],[354.5,66.7],[348.5,63.6],[339.4,63.6],[333.3,66.7],[330.3,69.7],[327.3,75.8],[327.3,84.8],[330.3,90.9],[336.4,97.0],[345.5,100.0],[354.5,100.0],[360.6,97.0],[363.6,93.9],[366.7,87.9],[366.7,75.8],[363.6,63.6],[360.6,54.5],[354.5,45.5],[348.5,39.4],[339.4,36.4],[330.3,36.4],[324.2,39.4],[321.2,45.5],[321.2,48.5],[324.2,51.5],[327.3,48.5],[324.2,45.5]],[[333.3,66.7],[330.3,72.7],[330.3,84.8],[333.3,90.9],[339.4,97.0],[345.5,100.0]],[[360.6,97.0],[363.6,90.9],[363.6,75.8],[360.6,63.6],[357.6,54.5],[351.5,45.5],[345.5,39.4],[339.4,36.4]],[[424.2,97.0],[406.1,36.4]],[[427.3,100.0],[409.1,36.4]],[[427.3,100.0],[381.8,54.5],[430.3,54.5]],[[490.9,90.9],[487.9,87.9],[490.9,84.8],[493.9,87.9],[493.9,90.9],[490.9,97.0],[484.8,100.0],[475.8,100.0],[466.7,97.0],[460.6,90.9],[454.5,81.8],[451.5,72.7],[448.5,60.6],[448.5,48.5],[451.5,42.4],[454.5,39.4],[460.6,36.4],[469.7,36.4],[478.8,39.4],[484.8,45.5],[487.9,51.5],[487.9,60.6],[484.8,66.7],[481.8,69.7],[475.8,72.7],[466.7,72.7],[460.6,69.7],[454.5,63.6],[451.5,57.6]],[[475.8,100.0],[469.7,97.0],[463.6,90.9],[457.6,81.8],[454.5,72.7],[451.5,60.6],[451.5,45.5],[454.5,39.4]],[[469.7,36.4],[475.8,39.4],[481.8,45.5],[484.8,51.5],[484.8,63.6],[481.8,69.7]]] as [number, number][][];
const SIZE = 0.24 / 494, BASE = 0.02, PLAIN = 0.0046;
type Stitch = [number, number, number, number, number]; // from, to, and how the thread lies
export const DESIGN = (() => {
  const list: Stitch[] = [], n = Math.round(0.24 / PLAIN); for (let i = 0; i < n; i++) list.push([i * PLAIN, 0.042, (i + 1) * PLAIN, 0.042, 0]);
  for (const s of INK) {
    const p = s.map(([x, y]) => new THREE.Vector2(x * SIZE, BASE - (y - 36.4) * SIZE)), c = p.length > 2 ? new THREE.SplineCurve(p) : new THREE.LineCurve(p[0], p[p.length - 1]), long = c.getLength(), k = Math.max(3, Math.round(long / 0.00064));
    const wide = Array.from({ length: k + 1 }, (_, i) => { const a = c.getTangentAt(Math.max(0, i / k - 0.02)), b = c.getTangentAt(Math.min(1, i / k + 0.02)), turn = Math.abs(Math.atan2(a.x * b.y - a.y * b.x, a.dot(b))), from = Math.min(i, k - i) / k * long; return Math.min(0.0031, 0.0016 + from * 0.7, (long * 0.04) / Math.max(turn, 1e-4) * 0.95 + 0.0006); });
    for (let i = 0; i <= k; i++) { const m = c.getPointAt(i / k), d = c.getTangentAt(i / k), w = (wide[Math.max(0, i - 2)] + wide[Math.max(0, i - 1)] + wide[i] + wide[Math.min(k, i + 1)] + wide[Math.min(k, i + 2)]) / 5, e = (i / k - 0.5) * 0.0006; list.push([m.x + d.y * w - d.x * (e + 0.0004), m.y - d.x * w - d.y * (e + 0.0004), m.x - d.y * w + d.x * 0.0004, m.y + d.x * w + d.y * 0.0004, 1]); }
  }
  return { list, plain: n };
})();
/** The place on the cloth that is under the needle after s stitches. */
export function under(s: number, out: THREE.Vector2) {
  const l = DESIGN.list, k = Math.min(l.length - 1, Math.max(0, Math.floor(s))), f = Math.min(1, Math.max(0, s - k)), a = l[k], g = f * f * (3 - 2 * f);
  if (s <= 0) return out.set(a[0], a[1]); if (a[4]) return out.set((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); return out.set(a[0] + (a[2] - a[0]) * g, a[1] + (a[3] - a[1]) * g);
}

const CLOTH = /* glsl */ `uniform vec2 uAt; uniform vec3 uN, uO, uX, uY, uZ; uniform float uFly, uGo, uTall, uTime;
  float folds(vec2 c) { float d = length((c - vec2(0.12, 0.0)) * vec2(0.55, 1.0)), k = smoothstep(0.07, 0.16, d); return k * 0.011 * (0.5 + 0.5 * sin(c.y * 46.0 + sin(c.x * 17.0) * 1.8 + 1.0)) * (0.6 + 0.4 * sin(c.x * 23.0 + 0.7)); }
  vec3 spread(vec2 c) {
    vec2 d = c - uAt; float near = smoothstep(0.012, 0.09, length(d)); vec3 p = uN + vec3(d.y, 0.0012 + folds(c) * near, -d.x); float off = p.z - 0.312; if (off > 0.0) { p.z = 0.312 + off * 0.25; p.y -= off * 0.9; }
    if (uFly <= 0.0) return p;
    float t = clamp(uFly * 1.7 - 0.7 * (0.5 - c.y * 2.6 - (0.12 - c.x) * 0.8), 0.0, 1.0); t = t * t * (3.0 - 2.0 * t); vec2 q = vec2(c.x - 0.12, 0.003 - c.y); q.y += sign(q.y) * max(0.0, abs(q.y) - 0.05) * uTall * 2.1;
    float w = sin(q.x * 19.0 + q.y * 9.0 - uTime * 1.7) * 0.5 + sin(q.x * 9.0 - q.y * 23.0 + uTime * 1.2) * 0.35 + sin(q.y * 41.0 + q.x * 13.0 + uTime * 2.1) * 0.12, loose = smoothstep(0.03, 0.17, length(q * vec2(0.8, 1.2))) + (1.0 - t) * 2.0 + uGo * 3.0;
    vec3 f = uO + uX * q.x + uY * (q.y - uGo * uGo * 0.62 * (1.0 + 0.25 * sin(q.x * 11.0 + 1.0))) + uZ * w * (0.0035 + 0.009 * loose);
    return mix(p, f, t) + vec3(0.0, sin(3.14159 * t) * 0.07, 0.0);
  }
  vec3 facing(vec2 c) { const float e = 0.0016; return normalize(cross(spread(c + vec2(0.0, e)) - spread(c - vec2(0.0, e)), spread(c + vec2(e, 0.0)) - spread(c - vec2(e, 0.0)))); }`;
export const EDGE = { x: [-0.062, 0.302], y: [-0.15, 0.115] };

/** Yarns of the denim for when the camera is close: one light yarn goes over after every three blue ones, each row one step further. */
const TWILL = /* glsl */ `vec3 twill(vec2 at) {
  vec2 g = at / 0.00066; near_ = 1.0 - smoothstep(0.16, 0.5, max(fwidth(g.x), fwidth(g.y))); weft = 0.0; deep = 1.0; lean = vec2(0.0); if (near_ <= 0.0) return vec3(0.5); g += 0.09 * vec2(sin(g.y * 0.7 + 3.0 * n3(vec3(g * 0.11, 2.0))), sin(g.x * 0.6)); vec2 id = floor(g), f = fract(g) - 0.5; float k = mod(id.x + id.y, 4.0), d;
  float hair;
  if (k < 0.5) { d = cos(f.y * 2.7) * (0.45 + 0.55 * cos(f.x * 3.0)); weft = smoothstep(0.12, 0.6, d) * 0.8; lean = vec2(-sin(f.x * 3.0) * 0.7, -sin(f.y * 2.7) * 0.9); hair = n3(vec3(g.x * 5.0 + g.y * 9.0, g.y * 26.0, 5.0)); }
  else { float run = (k - 2.0 + f.y) / 1.5; d = cos(f.x * 2.8) * (1.0 - 0.45 * run * run); lean = vec2(-sin(f.x * 2.8) * 0.95, -run * 0.4); hair = n3(vec3(g.x * 26.0, g.y * 5.0 + g.x * 9.0, id.x)); }
  lean += (hair - 0.5) * 0.7; deep = clamp(d, 0.0, 1.0); return vec3(id, hair * (0.6 + 0.4 * n3(vec3(id.x * 0.7, g.y * 0.05, 3.0))) + 0.25); }`;

/** The denim, and every stitch in it. */
export function cloth(t: Maps, u: World) {
  const own = { uAt: val(new THREE.Vector2()), uN: val(NEEDLE), uO: val(new THREE.Vector3()), uX: val(new THREE.Vector3(1, 0, 0)), uY: val(new THREE.Vector3(0, 1, 0)), uZ: val(new THREE.Vector3(0, 0, 1)), uFly: val(0), uGo: val(0), uTall: val(0), tDenim: val(t.denim), tWeave: val(t.weave), uSewn: val(0), uFoot: val(1), uFlat: val(0) };
  const g = new THREE.PlaneGeometry(EDGE.x[1] - EDGE.x[0], EDGE.y[1] - EDGE.y[0], 110, 84); g.translate((EDGE.x[0] + EDGE.x[1]) / 2, (EDGE.y[0] + EDGE.y[1]) / 2, 0); (g.index!.array as Uint16Array).reverse(); // its right side is up
  const l = lit(u, "cloth", {
    own, vars: `${CLOTH.replace("uTall, uTime;", "uTall;")} varying vec3 vT, vB;`, move: "vec2 c = position.xy; turned = spread(c); objectNormal = facing(c); vT = normalize(spread(c + vec2(0.0016, 0.0)) - turned); vB = normalize(spread(c - vec2(0.0, 0.0016)) - turned);",
    pars: `uniform sampler2D tDenim, tWeave; uniform vec2 uAt; uniform float uSewn, uFoot, uFlat; varying vec3 vT, vB; vec2 q; float near_, weft, deep; vec2 lean; ${TWILL}`,
    body: /* glsl */ `
      q = vOp.xy * vec2(1.0, -1.0) / 0.34; vec3 c = texture2D(tDenim, q).rgb; float big = n3(vec3(vOp.xy * 34.0, 1.0)) * 0.6 + 0.2; c = vec3(0.0155, 0.042, 0.118) * (0.35 + 0.72 * dot(c, vec3(0.35, 0.4, 0.25)) / 0.1) * (0.82 + 0.36 * big);
      vec3 yarn = twill(vOp.xy); c = mix(c, vec3(0.0165, 0.044, 0.122) * (0.6 + 0.8 * yarn.z), near_ * 0.75); c = mix(c, vec3(0.36, 0.4, 0.47) * (0.75 + 0.5 * yarn.z), near_ * weft);
      vec2 e = min(vOp.xy - vec2(${EDGE.x[0]}, ${EDGE.y[0]}), vec2(${EDGE.x[1]}, ${EDGE.y[1]}) - vOp.xy); float edge = min(e.x, e.y); // a sewn hem, faded where it rubs
      float hem = smoothstep(0.0105, 0.0095, edge), rub = smoothstep(0.0022, 0.0, edge) + 0.6 * smoothstep(0.0014, 0.0, abs(edge - 0.0098)); c *= 1.0 - 0.12 * hem; c = mix(c, vec3(0.42, 0.5, 0.62), 0.4 * rub * (0.5 + big));
      vec2 d = vOp.xy - uAt; float r = length(d); open = (1.0 - uFoot * 0.62 * exp(-r * 95.0)) * mix(1.0, 0.45 + 0.55 * deep, near_); if (!gl_FrontFacing) c = mix(c, vec3(0.55, 0.6, 0.68), 0.55);
      diffuseColor.rgb = mix(c, vec3(0.0123, 0.0452, 0.1779), uFlat); rough = 0.95; shine = 0.22;`,
    slope: "{ vec2 g = (texture2D(tWeave, q).xy * 2.0 - 1.0) * 1.2 + lean * near_; float s = gl_FrontFacing ? 1.0 : -1.0; normal = normalize((viewMatrix * vec4(vT * g.x + vB * g.y, 0.0)).xyz * s + normal); }",
  }, { side: THREE.DoubleSide });
  const o = put(g, l); o.receiveShadow = true;

  const rope = (from: number, to: number, L: number, K: number) => {
    const P: number[] = [], I: number[] = [], part = DESIGN.list.slice(from, to); for (let i = 0; i <= L; i++) for (let k = 0; k < K; k++) P.push(i / L, (k / K) * Math.PI * 2, 0); for (let i = 0; i < L; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K); I.push(a, b, a + K, b, b + K, a + K); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    g.setAttribute("line", new THREE.InstancedBufferAttribute(new Float32Array(part.flatMap((s) => s.slice(0, 4))), 4)); g.setAttribute("kind", new THREE.InstancedBufferAttribute(new Float32Array(part.flatMap((s, i) => [s[4], i + from])), 2)); g.instanceCount = 0; return g;
  };
  const y = lit(u, "stitch", {
    own, vars: `attribute vec4 line; attribute vec2 kind; varying vec4 vS; ${CLOTH.replace("uTall, uTime;", "uTall;")}`,
    move: /* glsl */ `
      float s = position.x, a = position.y, satin = kind.x, r = satin > 0.5 ? 0.00043 : 0.0005, grow = clamp(uS - kind.y, 0.02, 1.0); vec2 to = mix(line.xy, line.zw, satin > 0.5 ? 1.0 : grow), c = mix(line.xy, to, s); vec3 n = facing(c), p = spread(c), dir = normalize(spread(to + (to - line.xy) * 0.01) - spread(line.xy)), b = cross(n, dir);
      float far_ = satin < 0.5 && grow < 1.0 ? 1.0 : smoothstep(1.0, 0.8, s), arch = satin > 0.5 ? pow(max(0.0, sin(3.14159 * s)), 0.5) : smoothstep(0.0, 0.2, s) * far_, h = mix(-1.6, satin > 0.5 ? 1.6 : 0.62, arch) * r, along_ = s * distance(line.xy, to) / r, ply = satin > 0.5 ? 0.0 : cos(3.0 * a - along_ * 0.95);
      vec3 o = n * sin(a) + b * cos(a); objectNormal = normalize(o + dir * (0.5 - s) * 1.2 * (1.0 - arch) - (dir * 0.95 / 3.0 - (b * -sin(a) + n * cos(a))) * -0.42 * sin(3.0 * a - along_ * 0.95) * step(satin, 0.5)); turned = p + n * h + o * r * (1.0 + 0.13 * ply); vS = vec4(along_, a, satin, arch);`,
    pars: "varying vec4 vS;",
    body: /* glsl */ `float ply = cos(3.0 * vS.y - vS.x * 0.95), fine = n3(vec3(vS.x * 1.3 - vS.y * 4.0, vS.y * 9.0 + vS.x * 3.0, vS.z)), tw = vS.z > 0.5 ? sin(vS.x * 1.15 + vS.y * 2.0) * 0.5 : ply; diffuseColor.rgb = vec3(0.56, 0.01, 0.018) * (0.62 + 0.26 * tw + 0.45 * fine); rough = 0.5 + 0.25 * fine; open = mix(0.35, 1.0, vS.w) * (0.75 + 0.25 * tw);`,
    slope: "normal = normalize(normal + (vec3(n3(vec3(vS.x * 1.3 - vS.y * 4.0, vS.y * 9.0 + vS.x * 3.0, 4.0)), n3(vec3(vS.x * 1.3 - vS.y * 4.0, vS.y * 9.0 + vS.x * 3.0, 8.0)), 0.5) - 0.5) * 0.55);",
  });
  const plain = rope(0, DESIGN.plain, 30, 15), satin = rope(DESIGN.plain, DESIGN.list.length, 7, 6), st = new THREE.Group(); st.add(put(plain, y), put(satin, y));
  return { o, st, own, sewn(s: number) { plain.instanceCount = Math.min(DESIGN.plain, Math.max(0, Math.ceil(s))); satin.instanceCount = Math.min(DESIGN.list.length, Math.max(DESIGN.plain, Math.ceil(s))) - DESIGN.plain; } };
}

/** The needle itself, and the spool the thread comes from. */
export function small(u: World) {
  const all = new THREE.Group(), steel = { ...FRAME, body: "float n = n3(vOp * vec3(9000.0, 700.0, 9000.0)); diffuseColor.rgb = vec3(0.8); rough = 0.16 + 0.12 * n; metal = 1.0;" };
  const line = [[0, 0], [0.00008, 0.0003], [0.00042, 0.0026], [0.0006, 0.0046], [0.0006, 0.0265], [0.00095, 0.0278], [0.00095, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)), needle = put(new THREE.LatheGeometry(line, 20), lit(u, "steel", steel)); needle.castShadow = true;
  const eye = put(new THREE.SphereGeometry(0.00045, 12, 8).scale(0.55, 2.2, 1.55), lit(u, "eye", { body: "diffuseColor.rgb = vec3(0.01); rough = 0.6;" })); eye.position.set(-0.00018, 0.0044, 0); needle.add(eye);
  const wood = put(new THREE.LatheGeometry([[0, 0], [0.0185, 0], [0.0195, 0.0012], [0.0195, 0.0045], [0.018, 0.0062], [0.0145, 0.0085], [0.0145, 0.0465], [0.018, 0.0488], [0.0195, 0.0505], [0.0195, 0.0538], [0.0185, 0.055], [0.004, 0.055], [0.004, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 40), lit(u, "wood", { ...FRAME, body: "float g = n3(vOp * vec3(420.0, 60.0, 420.0)); diffuseColor.rgb = mix(vec3(0.42, 0.24, 0.11), vec3(0.6, 0.38, 0.19), g); rough = 0.5;" }));
  const wound = put(new THREE.LatheGeometry([[0.0145, 0.0068], [0.0182, 0.0076], [0.0192, 0.012], [0.0194, 0.027], [0.0192, 0.043], [0.0182, 0.0472], [0.0145, 0.048]].map(([x, y]) => new THREE.Vector2(x, y)), 48), lit(u, "wound", { ...FRAME, body: "float a = atan(vOp.z, vOp.x), w = sin((vOp.y + a * 0.00016 + 0.0001 * sin(a * 3.0)) * 5700.0); diffuseColor.rgb = vec3(0.6, 0.012, 0.022) * (0.62 + 0.38 * smoothstep(-1.0, 0.3, w)) * (0.85 + 0.3 * n3(vec3(a * 9.0, vOp.y * 5000.0, 1.0))); rough = 0.5;", slope: bump("vec3(0.0, cos((vOp.y + atan(vOp.z, vOp.x) * 0.00016) * 5700.0) * 0.5, 0.0)") }));
  const spool = new THREE.Group(); spool.add(wood, wound); spool.position.set(0.2915, 1.176, 0.0285); wood.castShadow = wound.castShadow = true; all.add(needle, spool);
  return { all, needle, spool };
}

/** A round thread through moving points. */
function cord(segs: number, r: number, mat: { m: THREE.Material; d: THREE.Material }) {
  const K = 9, g = new THREE.BufferGeometry(), P = new Float32Array((segs + 1) * K * 3), N = new Float32Array(P.length), U = new Float32Array((segs + 1) * K * 2), I: number[] = [];
  for (let i = 0; i < segs; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K); I.push(a, b, a + K, b, b + K, a + K); }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("along", new THREE.BufferAttribute(U, 2)); g.setIndex(I);
  const c = new THREE.CatmullRomCurve3([], false, "centripetal"), p = new THREE.Vector3(), q = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1), b = new THREE.Vector3();
  return { o: put(g, mat), set(points: THREE.Vector3[]) {
    c.points = points; n.set(0.3, 0.2, 1); let l = 0; q.copy(c.getPoint(0));
    for (let i = 0; i <= segs; i++) { c.getPoint(i / segs, p); c.getTangent(i / segs, d); l += p.distanceTo(q); q.copy(p); n.addScaledVector(d, -n.dot(d)).normalize(); b.crossVectors(d, n); for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, o = (i * K + k) * 3, x = Math.cos(a), y = Math.sin(a); N[o] = n.x * x + b.x * y; N[o + 1] = n.y * x + b.y * y; N[o + 2] = n.z * x + b.z * y; P[o] = p.x + N[o] * r; P[o + 1] = p.y + N[o + 1] * r; P[o + 2] = p.z + N[o + 2] * r; U[(i * K + k) * 2] = l / r; U[(i * K + k) * 2 + 1] = a; } }
    for (const k of ["position", "normal", "along"]) g.attributes[k].needsUpdate = true;
  } };
}

/** Under the cloth: the hook that carries the thread round the bobbin. Real size, seen from the front of the bobbin. */
export function hook(t: Maps, u: World) {
  const all = new THREE.Group(), R = 0.0112, H = 0.0165; all.position.copy(UNDER);
  const steel = (key: string, tint: string, extra = "") => lit(u, key, { ...FRAME, body: `float r = length(vOp.xy), n = n3(vec3(vOp.xy * 260.0, r * 6000.0)), a = atan(vOp.y, vOp.x); diffuseColor.rgb = ${tint} * (0.95 + 0.05 * n); rough = 0.25 + 0.05 * n; metal = 1.0; ${extra}`, slope: bump("abs(vOn.z) > 0.6 ? vec3(vOp.xy / max(length(vOp.xy), 1e-5), 0.0) * (n3(vec3(length(vOp.xy) * 7000.0, 1.0, 1.0)) - 0.5) * 0.012 : vec3(0.0)") });
  const lathe = (l: number[][], s = 72) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), s).rotateX(Math.PI / 2);
  const cup = put(lathe([[0.0013, 0.0036], [0.0021, 0.0042], [0.0072, 0.0042], [0.0089, 0.0038], [0.0093, 0.0031], [0.0093, -0.0036], [0.0086, -0.0042], [0, -0.0042]]), steel("cup", "vec3(0.62, 0.62, 0.63)", "if (vOn.z > 0.6 && r > 0.0032 && r < 0.0066 && a > 0.5 && a < 1.25) { diffuseColor.rgb = vec3(0.72, 0.66, 0.5) * (0.4 + 0.6 * smoothstep(-0.8, 0.5, sin(r * 7500.0))); metal = 0.0; rough = 0.8; open = 0.7; }"));
  const post = put(lathe([[0, 0.0062], [0.0008, 0.0061], [0.0011, 0.0056], [0.0011, 0.0035]], 24), steel("post", "vec3(0.75)")), latch = put(new THREE.ExtrudeGeometry((() => { const h = new THREE.Shape(); h.moveTo(-0.0052, -0.0008); h.lineTo(0.0036, -0.0014); h.absarc(0.0036, 0, 0.0014, -Math.PI / 2, Math.PI / 2, false); h.lineTo(-0.0052, 0.0008); h.absarc(-0.0052, 0, 0.0008, Math.PI / 2, Math.PI * 1.5, false); return h; })(), { depth: 0.0005, bevelEnabled: true, bevelThickness: 0.00015, bevelSize: 0.00015, bevelSegments: 2 }), steel("latch", "vec3(0.8)")); latch.position.set(-0.0008, -0.0028, 0.0042); latch.rotation.z = -0.3;
  const blade = new THREE.Shape(), a0 = Math.PI / 2, span = 3.7; // the ring of the hook: thin and sharp at its nose, heavy at its tail
  for (let i = 0; i <= 60; i++) { const s = i / 60, a = a0 + s * span, w = 0.0002 + 0.0021 * Math.min(1, s * 3.2) ** 0.75; blade[i ? "lineTo" : "moveTo"](Math.cos(a) * (R + w * 0.5), Math.sin(a) * (R + w * 0.5)); } for (let i = 60; i >= 0; i--) { const s = i / 60, a = a0 + s * span; blade.lineTo(Math.cos(a) * (R - 0.0009 * Math.min(1, s * 4)), Math.sin(a) * (R - 0.0009 * Math.min(1, s * 4))); }
  const ring = put(new THREE.ExtrudeGeometry(blade, { depth: 0.0018, bevelEnabled: true, bevelThickness: 0.0003, bevelSize: 0.0002, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, -0.0009), steel("ring", "vec3(0.78, 0.77, 0.75)")), turn = new THREE.Group(); turn.add(ring);
  const race = put(lathe([[0.0136, 0.002], [0.0142, 0.0026], [0.0158, 0.0026], [0.0164, 0.002], [0.0164, -0.0045], [0.0136, -0.0045], [0.0136, 0.002]], 96), steel("race", "vec3(0.3, 0.31, 0.33)"));
  // the cloth from below, its pale side, with the row of finished stitches walking along it
  const own = { tDenim: val(t.denim), tWeave: val(t.weave), uWalk: val(0) };
  const back = put(new THREE.PlaneGeometry(0.34, 0.34).rotateX(Math.PI / 2), lit(u, "back", { ...FRAME, own, pars: `${FRAME.pars} uniform sampler2D tDenim, tWeave; uniform float uWalk; vec2 q;`, body: "q = (vOp.xz + vec2(uWalk, 0.0)) / 0.34; vec3 c = texture2D(tDenim, q + 0.31).rgb; float l = dot(c, vec3(0.4)); diffuseColor.rgb = mix(vec3(0.2, 0.27, 0.42), vec3(0.62, 0.66, 0.72), smoothstep(0.12, 0.62, l)) * (0.75 + 0.4 * n3(vOp * 70.0)); rough = 0.95; open = 0.55 + 0.45 * smoothstep(0.004, 0.03, length(vOp.xz)); glow = vec3(1.0, 0.9, 0.75) * 0.03 * exp(-length(vOp.xz) * 14.0);", slope: "{ vec2 g = (texture2D(tWeave, q + 0.31).xy * 2.0 - 1.0) * 1.6; normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, -g.y, 0.0)).xyz); }" })); back.position.y = H;
  const strand = (key: string, c: string) => lit(u, key, { own: {}, vars: "attribute vec2 along; varying vec2 vA;", move: "vA = along;", pars: "varying vec2 vA;", body: `float tw = sin(vA.x * 1.1 + vA.y * 2.0), h = n3(vec3(vA.x * 7.0, vA.y * 6.0, 2.0)); diffuseColor.rgb = ${c} * (0.72 + 0.2 * tw + 0.25 * h); rough = 0.5 + 0.2 * h;`, slope: "normal = normalize(normal + vec3(0.0, 0.0, 0.12) * sin(vA.x * 1.1 + vA.y * 2.0));" });
  const red = cord(150, 0.00062, strand("red", "vec3(0.62, 0.012, 0.022)")), pale = cord(40, 0.0005, strand("pale", "vec3(0.72, 0.66, 0.5)"));
  const line = [[0, 0], [0.00008, 0.0003], [0.00042, 0.0026], [0.0006, 0.0046], [0.0006, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), needle = put(new THREE.LatheGeometry(line, 20), lit(u, "steel", { ...FRAME, body: "float n = n3(vOp * vec3(9000.0, 700.0, 9000.0)); diffuseColor.rgb = vec3(0.8); rough = 0.16 + 0.12 * n; metal = 1.0;" }));
  const rows = [red, pale], done: ReturnType<typeof cord>[] = []; for (let i = 0; i < 7; i++) { const c = cord(12, 0.00052, strand("pale", "vec3(0.72, 0.66, 0.5)")); c.set([new THREE.Vector3(0, H + 0.0004, 0), new THREE.Vector3(0.0006, H - 0.0005, 0), new THREE.Vector3(0.0023, H - 0.0007, 0), new THREE.Vector3(0.004, H - 0.0005, 0), new THREE.Vector3(0.0046, H + 0.0004, 0)]); done.push(c); }
  all.add(cup, post, latch, turn, race, back, needle, ...rows.map((c) => c.o), ...done.map((c) => c.o));
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), soft = (x: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  return { all, run(s: number) {
    const f = s - Math.floor(s), feed = soft(f, 0.55, 0.95); own.uWalk.value = (Math.floor(s) + feed) * PLAIN; done.forEach((c, i) => { c.o.position.x = -(i + 1) * PLAIN - feed * PLAIN; });
    const tip = H - 0.0035 - 0.0055 * Math.cos(f * Math.PI * 2) + 0.0005; needle.position.set(0, tip - 0.002, 0);
    const a = (f - 0.08) * Math.PI * 4; turn.rotation.z = -a; // two turns for every stitch
    const angle = a, out = soft(f, 0.37, 0.6), caught = f > 0.08 && f < 0.37, end = 3.75, ang = Math.min(Math.max(angle, 0), end), hold = V(Math.sin(ang) * (R + 0.0002), Math.cos(ang) * (R + 0.0002), 0), top = V(0, H + 0.0006, 0);
    if (f >= 0.37) hold.lerp(V(-0.0004, H - 0.0006, 0), out); if (f <= 0.08) hold.copy(V(0.0006 + 0.02 * f, Math.max(tip + 0.0026, H - 0.0135), 0)); const d = (caught || f >= 0.37 ? 0.0056 : 0.0008) * (1 - out) + 0.0004, mid = (k: number, z: number) => top.clone().lerp(hold, k).add(V(0, 0, z));
    red.set([V(0.0002, H + 0.002, 0), top, mid(0.3, d * 0.8), mid(0.72, d), hold.clone().add(V(0, 0, d * 0.35)), hold.clone().add(V(0, 0, -d * 0.35)), mid(0.72, -d), mid(0.3, -d * 0.8), V(-0.0004, H - 0.0002, 0), V(-0.0004 - feed * PLAIN, H + 0.0012, 0)]);
    const pull = 0.0008 * Math.sin(f * 6.28); pale.set([V(0.0042, 0.0035, 0.0043), V(0.0056 + pull, 0.0068, 0.0052), V(0.003 + pull, 0.0122, 0.0036), V(0.0004, H - 0.0011, 0.0008), V(-0.0012 - feed * PLAIN * 0.5, H - 0.0008, 0), V(-PLAIN * feed - 0.0006, H + 0.0004, 0)]);
  } };
}

/** The hall: one photograph of half a circle, laid on the floor, the walls and the ceiling of a room its own size. */
export function hall(t: Maps, u: World) {
  const own = { tHall: val(t.hall), tShade: val(t.shade), tShades: val(t.shades), uBlur: val(0), uC: val(new THREE.Vector3(1, 2.6, 1.5)), uCrowd: val(0), uField: val(new THREE.Vector4()) };
  const m = new THREE.ShaderMaterial({ uniforms: { ...own, ...u }, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP; void main() { vP = position + cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }", fragmentShader: /* glsl */ `
    varying vec3 vP; uniform sampler2D tHall, tShade, tShades; uniform vec3 uC; uniform vec4 uField; uniform float uBlur, uDim, uCrowd;
    vec3 look(vec2 q, vec2 dx, vec2 dy) { if (uBlur < 0.05) return textureGrad(tHall, q, dx, dy).rgb; vec2 s = exp2(uBlur) * 0.75 / vec2(4096.0, 3072.0); vec3 c = vec3(0.0); float w = 0.0;
      for (int i = 0; i < 14; i++) { float a = float(i) * 2.399963, r = sqrt((float(i) + 0.5) / 14.0) * 1.9; vec3 k = textureLod(tHall, q + vec2(cos(a), sin(a)) * r * s, max(0.0, uBlur - 1.0)).rgb; float g = 0.35 + dot(k, vec3(0.7)); c += k * g; w += g; } return c / w; }
    void main() {
      vec3 d = normalize(vP - cameraPosition), lo = uC + uC.y * vec3(-3.15, -1.0, -5.2), hi = uC + uC.y * vec3(3.35, 5.0, 5.2), k = max((lo - cameraPosition) / d, (hi - cameraPosition) / d); float s = min(min(k.x, k.y), k.z); vec3 P = cameraPosition + d * s, e = normalize(P - uC);
      float th = atan(e.x, -e.z), el = asin(clamp(e.y, -1.0, 1.0)); vec2 q = clamp(vec2(0.5 + th / 3.14159265, 0.5 + el / 3.14159265 * 4096.0 / 3072.0), 0.001, 0.999), dx = dFdx(q), dy = dFdy(q); if (abs(dx.x) + abs(dy.x) > 0.3) { dx = vec2(1e-4, 0.0); dy = vec2(0.0, 1e-4); }
      vec3 c = look(q, dx, dy);
      if (P.y < 0.01) { vec2 f = P.xz / 3.0; if (uCrowd < 0.5) { if (max(abs(f.x), abs(f.y)) < 0.5) { vec2 v = abs(f) * 2.0; c *= mix(1.0, pow(texture2D(tShade, vec2(f.x + 0.5, 0.5 - f.y)).r, 1.5), 0.9 * (1.0 - smoothstep(0.7, 1.0, max(v.x, v.y)))); } }
        else { vec2 g = P.xz / vec2(${GRID[0].toFixed(3)}, ${GRID[1].toFixed(3)}); float in_ = smoothstep(-0.3, 0.3, min(min(P.x - uField.x, uField.y - P.x), min(P.z - uField.z, uField.w - P.z))); c *= mix(1.0, pow(texture2D(tShades, vec2(g.x + 0.5, 0.5 - g.y)).r, 1.1), 0.92 * in_); } }
      gl_FragColor = vec4(c * uDim, 1.0);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), m); o.frustumCulled = false; o.renderOrder = -1;
  return { o, own };
}
/** Quads that always face the camera, stretched along the way they fly. */
function flakes(count: number, seed: number, material: THREE.ShaderMaterial) {
  const g = new THREE.InstancedBufferGeometry(), R = new Float32Array(count * 4); let s = seed; for (let i = 0; i < R.length; i++) { s = (s * 16807) % 2147483647; R[i] = s / 2147483647; }
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("rnd", new THREE.InstancedBufferAttribute(R, 4)); g.instanceCount = count;
  const o = new THREE.Mesh(g, material); o.frustumCulled = false; o.renderOrder = 5; return o;
}
/** Dust in the light of the old hall. */
export function dust() {
  const u = { uOn: val(1), uTime: val(0) };
  return Object.assign(flakes(130, 9, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */ `
    attribute vec4 rnd; uniform float uTime; varying vec2 vQ; varying float vA; void main() { vec3 p = vec3(rnd.x - 0.5, rnd.y, rnd.z - 0.5) * vec3(7.0, 3.0, 6.0) + 0.12 * vec3(sin(uTime * 0.2 + rnd.w * 40.0), sin(uTime * 0.13 + rnd.x * 50.0), cos(uTime * 0.17 + rnd.y * 60.0)); vec4 a = viewMatrix * vec4(p, 1.0); a.xy += position.xy * (0.0018 + 0.0035 * rnd.w * rnd.w) * clamp(-a.z * 0.4, 0.3, 1.4); vQ = position.xy; vA = smoothstep(0.35, 1.2, -a.z) * (0.4 + 0.6 * rnd.w); gl_Position = projectionMatrix * a; }`, fragmentShader: "varying vec2 vQ; varying float vA; uniform float uOn; void main() { gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * exp(-dot(vQ, vQ) * 3.0) * 0.32 * vA * uOn, 1.0); }" })), { u });
}

