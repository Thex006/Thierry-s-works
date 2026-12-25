import * as THREE from "three";

/* One unit is 10 cm. The table top is y = 0, the book lies around x = -0.2, the wall of books stands at z = -25. */
export const T = 0.2, W = 2.4, H = 3.2, BD = 0.035, TOP = BD + T, WALL = -25;
export const SUN = new THREE.Vector3(-0.78, 0.6, -0.1).normalize();
const ACROSS = new THREE.Vector3(-0.1, 0, 0.78).normalize(), UPWARD = new THREE.Vector3().crossVectors(SUN, ACROSS);
if (UPWARD.y < 0) UPWARD.negate();
const BRIGHT = 2; // what full white means in the light pictures

type Tex = THREE.Texture;
export type Maps = Record<string, Tex>;
type Part = { at: number; v: number; i: number; main: number; lo: number[]; hi: number[]; ulo: number[]; uhi: number[] };
export type Kit = { set: Record<string, Part>; bin: ArrayBuffer };
export const load = async (): Promise<Kit> => { const [set, bin] = await Promise.all([fetch("/set/set.json").then((r) => r.json()), fetch("/set/set.bin").then((r) => r.arrayBuffer())]); return { set, bin }; };

/** The light of the room, for everything that shines. Kept as an ordinary picture: (value / 24) to the power of 1/4. */
export function room(gl: THREE.WebGLRenderer, img: HTMLImageElement) {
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

/** A scanned thing out of the packed file: place, slope, picture place and how open it is to the light. */
function shape(kit: Kit, name: string) {
  const m = kit.set[name], g = new THREE.BufferGeometry(), q = new Uint16Array(kit.bin, m.at, m.v * 4), n = new Int8Array(kit.bin, m.at + m.v * 8, m.v * 4), t = new Uint16Array(kit.bin, m.at + m.v * 12, m.v * 2), P = new Float32Array(m.v * 3), N = new Float32Array(m.v * 3), U = new Float32Array(m.v * 2), A = new Float32Array(m.v);
  for (let i = 0; i < m.v; i++) {
    for (let k = 0; k < 3; k++) { P[i * 3 + k] = m.lo[k] + (q[i * 4 + k] / 65535) * (m.hi[k] - m.lo[k]); N[i * 3 + k] = n[i * 4 + k] / 127; }
    for (let k = 0; k < 2; k++) U[i * 2 + k] = m.ulo[k] + (t[i * 2 + k] / 65535) * (m.uhi[k] - m.ulo[k]);
    A[i] = q[i * 4 + 3] / 65535;
  }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("ao", new THREE.BufferAttribute(A, 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(kit.bin, m.at + m.v * 16, m.i), 1));
  if (m.main < m.i) { g.addGroup(0, m.main, 0); g.addGroup(m.main, m.i - m.main, 1); }
  return g;
}

export const BALLS = 14;
const val = <V,>(value: V) => ({ value });
export const world = () => ({
  uBall: val(Array.from({ length: BALLS }, () => new THREE.Vector4())), uSheet: val(new THREE.Vector4()), uSheetOn: val(0), uAway: val(0), uEmpty: val(0), uLeft: val(0),
  uS: val(SUN), uU: val(ACROSS), uV: val(UPWARD),
});
export type World = ReturnType<typeof world>;

const LIGHT = /* glsl */ `
  uniform vec4 uBall[${BALLS}], uSheet; uniform float uSheetOn, uAway, uEmpty, uLeft; uniform vec3 uS, uU, uV; varying vec3 vWp;
  float past(float x, float a) { return smoothstep(a - 0.24, a + 0.24, x); }
  float window(vec3 p) { // sun through the window frame, with its soft bars
    float a = dot(p, uU), c = dot(p, uV);
    float open = past(a, -3.6) * (1.0 - past(a, 4.4)) * past(c, -3.3) * (1.0 - past(c, 3.5));
    return open * (1.0 - past(a, -1.13) + past(a, -0.87)) * (1.0 - past(a, 1.57) + past(a, 1.83)) * (1.0 - past(c, 0.95) + past(c, 1.2));
  }
  vec2 under(vec3 p, vec3 n) { // shade of the food and of a turning page: x sun, y daylight
    vec2 o = vec2(1.0);
    for (int i = 0; i < ${BALLS}; i++) {
      vec4 b = uBall[i]; if (b.w < 0.002) continue;
      vec3 d = b.xyz - p; float t = dot(d, uS), l2 = dot(d, d), q = sqrt(max(0.0, l2 - t * t)), soft = 0.015 + 0.03 * max(t, 0.0);
      if (t > 0.0) o.x *= smoothstep(b.w - soft, b.w + soft, q);
      o.y *= 1.0 - 0.8 * clamp(dot(n, d) / sqrt(l2), 0.0, 1.0) * min(1.0, b.w * b.w / l2);
    }
    if (uSheetOn > 0.0 && abs(p.z) < 1.75) {
      vec2 g = uSheet.xy - p.xy, e = uSheet.zw - p.xy, s = uS.xy; float a = g.x * s.y - g.y * s.x, b = e.x * s.y - e.y * s.x;
      float hit = smoothstep(0.12, -0.02, a) * smoothstep(-0.02, 0.12, b) * step(0.0, dot(e, s) + 0.2); o *= 1.0 - vec2(1.0, 0.35) * hit * uSheetOn;
    }
    return o;
  }`;
const DIR = THREE.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= sunHere;");
const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;

type Own = Record<string, THREE.IUniform>;
/** Ordinary three.js material, with this room's sun, shade, baked light or ink added. */
function lit(m: THREE.MeshStandardMaterial, u: World, how: { shade?: boolean; ao?: boolean; baked?: Own & { box?: string }; ink?: Own; thin?: boolean }) {
  const { shade, ao, baked, ink, thin } = how;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, baked, ink);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; ${ao ? "attribute float ao; varying float vAo;" : ""} ${baked ? "varying vec2 vLit;" : ""} ${ink ? "uniform float uFlat, uPage; varying vec3 vOp, vNw;" : ""}`)
      .replace("#include <project_vertex>", `vec4 wp = modelMatrix * vec4(transformed, 1.0); ${ink ? "vOp = mat3(modelMatrix) * transformed; vNw = mat3(modelMatrix) * objectNormal; wp.y = uPage + (wp.y - uPage) * uFlat;" : ""} vWp = wp.xyz; ${ao ? "vAo = ao;" : ""} ${baked ? `vLit = ${baked.box ? `vec2((position.x + 9.0) / 16.0, (4.0 - position.z) / 9.0)` : "uv"};` : ""} vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
    let f = s.fragmentShader.replace("#include <common>", `#include <common>\n${LIGHT} ${ao ? "varying float vAo;" : ""} ${baked ? "varying vec2 vLit; uniform sampler2D tLitA, tLitB; uniform vec4 uCell;" : ""} ${ink ? `uniform float uReal, uInk, uUp, uPale; varying vec3 vOp, vNw; ${NOISE}` : ""}`)
      .replace("#include <lights_fragment_begin>", `vec2 cover = ${shade ? "under(vWp, inverseTransformDirection(normal, viewMatrix))" : "vec2(1.0)"}; float sunHere = ${baked ? "0.0" : "mix(window(vWp), 0.85, uAway) * cover.x"}; ${ao ? "sunHere *= smoothstep(0.05, 0.5, vAo);" : ""}\n${DIR}\n${thin ? "reflectedLight.directDiffuse += max(0.0, -dot(geometryNormal, directionalLights[0].direction)) * directionalLights[0].color * window(vWp) * vec3(0.5, 0.42, 0.3) * BRDF_Lambert(material.diffuseColor);" : ""}`)
      .replace("#include <aomap_fragment>", `{ float open = cover.y ${ao ? "* vAo" : ""}; reflectedLight.indirectDiffuse *= open${shade && ao ? " * vec3(1.16, 1.0, 0.82)" : ""}; reflectedLight.indirectSpecular *= open * open; }`);
    if (baked) f = f.replace("#include <lights_fragment_maps>", `{ vec2 at = uCell.xy + vLit * uCell.zw; vec3 l = mix(texture2D(tLitA, at).rgb, texture2D(tLitB, at).rgb, max(uEmpty, uLeft * smoothstep(0.1, -0.35, vWp.x))); irradiance += l * l * ${(BRIGHT * Math.PI).toFixed(4)} * mix(0.4, 1.0, cover.x); radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * min(1.0, dot(l, vec3(0.6))); }`);
    if (baked?.box) f = f.replace("#include <normal_fragment_maps>", `{ vec2 g = (texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0) * normalScale; normal = normalize(tbn * vec3(g, sqrt(max(0.05, 1.0 - dot(g, g))))); }`).replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(texture2D(normalMap, vNormalMapUv).b * roughness, 0.3, 1.0);");
    if (ink) f = f.replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>\n iblIrradiance += vec3(1.0, 0.9, 0.74) * 0.9 * clamp(0.35 - 0.65 * inverseTransformDirection(normal, viewMatrix).y, 0.0, 1.0);`) // light thrown back by the page
      .replace("#include <opaque_fragment>", /* glsl */ `
        vec3 flatN = normalize(vNw); float tone = clamp(pow(max(dot(outgoingLight, vec3(0.28, 0.6, 0.12)), 0.0), 0.62) * uPale, 0.0, 1.0); tone *= mix(0.12 + 0.88 * smoothstep(0.05, 0.5, flatN.y), 1.0, uUp);
        float c1 = (vOp.z * 0.9 + vOp.x * 0.32 - vOp.y * 0.6) * 25.0, c2 = (vOp.x * 0.9 - vOp.z * 0.42 - vOp.y * 0.6) * 25.0, a1 = fwidth(c1) * 1.6, a2 = fwidth(c2) * 1.6, w1 = 1.0 - tone, w2 = (0.5 - tone) * 1.7;
        float ink = max(1.0 - smoothstep(w1 - a1, w1 + a1, abs(fract(c1) - 0.5) * 2.0), 1.0 - smoothstep(w2 - a2, w2 + a2, abs(fract(c2) - 0.5) * 2.0));
        float real = smoothstep(0.0, 0.24, uReal * 1.24 - n3(vOp * 5.5) * 0.62 - n3(vOp * 14.0) * 0.38);
        gl_FragColor = vec4(mix(vec3(0.028, 0.017, 0.024), outgoingLight, real), mix(max(ink * uInk, uUp), 1.0, real)); gl_FragColor.rgb = mix(mix(vec3(0.62, 0.55, 0.44) * (0.35 + 0.75 * tone), gl_FragColor.rgb, max(real, mix(1.0, ink, uUp))), gl_FragColor.rgb, real);`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => [shade, ao, baked && (baked.box ? "t" : "p"), !!ink, thin].join();
  return m;
}
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ metalness: 0, ...p });

/** The table with everything that stays put on it. */
function table(kit: Kit, t: Maps, u: World) {
  const all = new THREE.Group(), g = new THREE.BufferGeometry(), oak = t.oak;
  g.setAttribute("position", new THREE.Float32BufferAttribute([-9, 0, 4, 7, 0, 4, 7, 0, -5, -9, 0, -5], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([-9, -4, 7, -4, 7, 5, -9, 5].map((v) => v / 12), 2)); g.setAttribute("tangent", new THREE.Float32BufferAttribute([1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1], 4)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const full = val(new THREE.Vector4(0, 0, 1, 1)), top = new THREE.Mesh(g, lit(std({ map: oak, normalMap: t["oak-n"], roughness: 1, normalScale: new THREE.Vector2(0.9, 0.9) }), u, { shade: true, baked: { tLitA: val(t.lightA), tLitB: val(t.lightB), uCell: full, box: "x" as never } }));
  const wood = std({ map: oak, roughness: 0.6, color: "#8d8078" }), leg = (x: number, y: number, z: number, w: number, h: number, d: number) => { const b = new THREE.BoxGeometry(w, h, d), k = b.attributes.uv; for (let i = 0; i < k.count; i++) k.setXY(i, k.getX(i) * w * 0.083, k.getY(i) * h * 0.083); const o = new THREE.Mesh(b, wood); o.position.set(x, y, z); all.add(o); };
  leg(-1, -0.215, -0.5, 16, 0.42, 9); for (const x of [-8.2, 6.2]) for (const z of [3.2, -4.2]) leg(x, -3.96, z, 0.8, 7.08, 0.8);
  all.add(top);
  ["wooden_cutting_board", "wooden_spoon", "wooden_bowl_01", "food_pears_asian_01", "pot_enamel_01", "yellow_onion"].forEach((n, i) => {
    const m = lit(std({ map: t[n], roughness: [0.6, 0.7, 0.6, 0.5, 0.16, 0.42][i] }), u, { baked: { tLitA: val(t["props-light"]), tLitB: val(t["props-light"]), uCell: val(new THREE.Vector4((i % 3) / 3, 1 - (((i / 3) | 0) + 1) / 2, 1 / 3, 1 / 2)) } });
    all.add(new THREE.Mesh(shape(kit, n), m));
  });
  return all;
}

export type Food = { all: THREE.Group; own: { uFlat: THREE.IUniform<number>; uPage: THREE.IUniform<number>; uReal: THREE.IUniform<number>; uInk: THREE.IUniform<number>; uUp: THREE.IUniform<number> } };
const own = (pale: number) => ({ uFlat: val(0.004), uPage: val(TOP + 0.006), uReal: val(0), uInk: val(1), uUp: val(0), uPale: val(pale) });
function food(kit: Kit, t: Maps, u: World) {
  const one = (n: string, rough: number, slope: number): Food => { const o = own(1.12), all = new THREE.Group(); all.add(new THREE.Mesh(shape(kit, n), lit(std({ map: t[n], normalMap: t[`${n}-n`], normalScale: new THREE.Vector2(slope, slope), roughness: rough, transparent: true }), u, { ao: true, ink: o }))); return { all, own: o }; };
  const o = own(2.1), all = new THREE.Group(), skin = lit(std({ map: t.cake, normalMap: t["cake-n"], roughness: 0.62, transparent: true }), u, { ao: true, ink: o }), cut = lit(std({ map: t.cut, bumpMap: t.cut, bumpScale: 1.5, roughness: 0.85, transparent: true }), u, { ao: true, ink: o });
  const rest = new THREE.Mesh(shape(kit, "rest"), [skin, cut]), slice = new THREE.Mesh(shape(kit, "slice"), [skin, cut]); all.add(rest, slice);
  return { apple: one("apple", 0.3, 1), lemon: one("lemon", 0.36, 1), ginger: one("ginger", 0.7, 1), cake: { all, own: o, slice } };
}

const M = 40, S1 = Array.from({ length: M }, (_, i) => (i / (M - 1)) ** 1.6);
/** The page surface from the fold (0) to the edge (1). open: 1 lying open, 0 shut. */
const ridge = (s: number, open: number): [number, number] => [-T * open + (W + T * open) * s, BD + T - (T - 0.06) * open * Math.exp(-s * 11)];

/** The cookbook: two halves that swing around the spine, and one page that turns. */
function book(t: Maps, u: World) {
  const all = new THREE.Group(), left = new THREE.Group(), right = new THREE.Group(), cloth = { normalMap: t["cloth-n"], normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.72, color: new THREE.Color("#4b1433") };
  const paper = (map: Tex, thin = false) => lit(std({ map, roughness: 0.78, color: new THREE.Color(0.8, 0.785, 0.74) }), u, { shade: true, ao: true, thin });
  const lines = (() => { const d = new Uint8Array(64 * 4); let s = 9; for (let i = 0; i < 64; i++) { s = (s * 16807) % 2147483647; const v = 150 + (s % 90); d.set([v, v - 6, v - 22, 255], i * 4); } const x = new THREE.DataTexture(d, 1, 64); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.needsUpdate = true; return x; })();
  const edge = lit(std({ map: lines, roughness: 0.9, side: THREE.DoubleSide }), u, { shade: true });
  const grid = (n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 4), 2)); g.setAttribute("ao", new THREE.BufferAttribute(new Float32Array(n * 2), 1)); return g; };
  const strip = (g: THREE.BufferGeometry, flip: boolean) => { const n = g.attributes.position.count / 2, k: number[] = []; for (let i = 0; i < n - 1; i++) { const a = i * 2, q = [a, a + 1, a + 2, a + 1, a + 3, a + 2]; if (flip) q.reverse(); k.push(...q); } g.setIndex(k); };
  /** Lays a sheet along a line of points; z runs over the height of the page. */
  const lay = (g: THREE.BufferGeometry, line: [number, number][], flip: number, back: boolean) => {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, A = g.attributes.ao, n = line.length;
    for (let i = 0; i < n; i++) {
      const [x, y] = line[i], a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * flip, ny = (dx / l) * flip;
      for (const j of [0, 1]) { const k = i * 2 + j; P.setXYZ(k, x, y, j ? H / 2 : -H / 2); N.setXYZ(k, nx, ny, 0); U.setXY(k, back ? 1 - S1[i] : S1[i], j ? 0 : 1); A.setX(k, 1 - 0.5 * Math.exp(-S1[i] * 10)); }
    }
    P.needsUpdate = N.needsUpdate = true; if (!g.userData.once) { U.needsUpdate = A.needsUpdate = g.userData.once = true; } g.boundingSphere = null;
  };
  const half = (side: 1 | -1, map: Tex, cover?: Tex) => {
    const g = grid(M), page = new THREE.Mesh(g, paper(map)), e = new THREE.BufferGeometry(), body = side > 0 ? right : left; strip(g, side < 0);
    e.setAttribute("position", new THREE.BufferAttribute(new Float32Array((M * 4 + 4) * 3), 3)); e.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((M * 4 + 4) * 2), 2)); e.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((M * 4 + 4) * 3), 3));
    const k: number[] = []; for (const o of [0, M * 2]) for (let i = 0; i < M - 1; i++) { const a = o + i * 2; k.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const z = M * 4; k.push(z, z + 1, z + 2, z + 1, z + 3, z + 2); e.setIndex(k);
    const box = new THREE.BoxGeometry(W + 0.07, BD, H + 0.12), mat = lit(std(cloth), u, { shade: true }), face = cover ? lit(std({ ...cloth, color: new THREE.Color("#fff"), map: cover }), u, {}) : mat, board = new THREE.Mesh(box, [mat, mat, mat, face, mat, mat]); board.position.set((side * (W + 0.07)) / 2, BD / 2, 0);
    if (cover) { const q = box.attributes.uv, at = box.attributes.position; for (let i = 0; i < q.count; i++) q.setXY(i, 0.5 - (at.getX(i) / (W + 0.07)) * 1, 0.5 - at.getZ(i) / (H + 0.12)); } // seen from outside, when the book is shut
    body.add(page, new THREE.Mesh(e, edge), board);
    return (open: number) => {
      const line = S1.map((s) => { const [x, y] = ridge(s, open); return [x * side, y] as [number, number]; }); lay(g, line, side, side < 0);
      const P = e.attributes.position, U = e.attributes.uv, N = e.attributes.normal;
      for (const [o, zz] of [[0, H / 2], [M * 2, -H / 2]]) line.forEach(([x, y], i) => { P.setXYZ(o + i * 2, x, y - 0.0015, zz); P.setXYZ(o + i * 2 + 1, x, BD, zz); U.setXY(o + i * 2, x * 0.3, 1); U.setXY(o + i * 2 + 1, x * 0.3, 0); N.setXYZ(o + i * 2, 0, 0, Math.sign(zz)); N.setXYZ(o + i * 2 + 1, 0, 0, Math.sign(zz)); });
      const [x, y] = line[M - 1]; [[y - 0.0015, H / 2], [BD, H / 2], [y - 0.0015, -H / 2], [BD, -H / 2]].forEach(([yy, zz], i) => { P.setXYZ(M * 4 + i, x, yy, zz); U.setXY(M * 4 + i, zz * 0.3, i % 2 ? 0 : 1); N.setXYZ(M * 4 + i, side, 0, 0); });
      P.needsUpdate = U.needsUpdate = N.needsUpdate = true; e.boundingSphere = null;
      return page;
    };
  };
  const shapeR = half(1, t.p4), shapeL = half(-1, t.p1, t.cover), front = grid(M), back = grid(M), sheet = new THREE.Group(), fm = new THREE.Mesh(front, paper(t.p2, true)), bm = new THREE.Mesh(back, paper(t.p3, true)); strip(front, false); strip(back, true); sheet.add(fm, bm);
  const sg = new THREE.BufferGeometry(), SN = 12; sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SN * 6), 3)); sg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(SN * 6), 3)); sg.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(SN * 4), 2)); strip(sg, false);
  const spine = new THREE.Mesh(sg, lit(std({ ...cloth, color: new THREE.Color("#fff"), map: t.spine, side: THREE.DoubleSide }), u, {})); all.add(left, right, sheet, spine);
  let was = -1, turned = -1;
  const set = (turn: number, shut: number) => {
    if (was !== shut) {
      was = shut; const open = (1 - shut) ** 1.5; const pr = shapeR(open), pl = shapeL(open); void pr; void pl;
      const th = Math.PI * shut, al = Math.PI * (1 - shut / 2), L = 2 * T + 2 * BD * shut, ex = L * Math.cos(al), ey = L * Math.sin(al); left.position.set(ex, ey, 0); left.rotation.z = -th;
      const P = sg.attributes.position, N = sg.attributes.normal, U = sg.attributes.uv;
      for (let i = 0; i < SN; i++) { const a = i / (SN - 1), out = Math.sin(Math.PI * a) * 0.075 * shut, nx = Math.sin(al) * -1, ny = Math.cos(al), k = Math.cos(Math.PI * a) * 0.7 * shut; for (const j of [0, 1]) { P.setXYZ(i * 2 + j, ex * a + nx * out, ey * a + ny * out + 0.004 * (1 - shut), j ? H / 2 + 0.06 : -H / 2 - 0.06); N.setXYZ(i * 2 + j, nx - k * ny * 0, ny - k, 0); U.setXY(i * 2 + j, j, a); } }
      P.needsUpdate = N.needsUpdate = U.needsUpdate = true; sg.boundingSphere = null;
    }
    if (turned !== turn) {
      turned = turn; sheet.visible = turn > 0 && turn < 1; const R = (right.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial, Lm = (left.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial; R.map = turn > 0 ? t.p4 : t.p2; Lm.map = turn < 1 ? t.p1 : t.p3;
      if (sheet.visible) {
        const a = Math.PI * turn, line: [number, number][] = []; let x = -T, y = BD + 0.075;
        for (let i = 0; i < M; i++) {
          if (i) { const s = (S1[i] + S1[i - 1]) / 2, d = a + Math.sin(a) * (0.95 * (s - 0.35) * Math.cos(a) - 0.55 * s * s) , ds = (S1[i] - S1[i - 1]) * (W + T); x += Math.cos(d) * ds; y += Math.sin(d) * ds; }
          const [rx, ry] = ridge(S1[i], 1), on = THREE.MathUtils.smoothstep(turn, 0, 0.16), off = THREE.MathUtils.smoothstep(turn, 0.84, 1); let px = rx + (x - rx) * on, py = ry + (y - ry) * on; px += (-2 * T - rx - px) * off; py += (ry - py) * off;
          const floor = ridge(Math.min(1, Math.max(0, (px > -T ? px + T : -T - px) / (W + T))), 1)[1]; line.push([px, Math.max(py, floor + 0.004)]);
        }
        lay(front, line, 1, false); lay(back, line, -1, true); u.uSheet.value.set(-T, 0.1, line[M - 1][0], line[M - 1][1]);
      }
    }
    if (shut > 0) { const th = Math.PI * shut; u.uSheet.value.set(left.position.x, left.position.y, left.position.x - Math.cos(th) * W, left.position.y + Math.sin(th) * W); }
    u.uSheetOn.value = sheet.visible ? Math.min(1, turn * 8, (1 - turn) * 8) : shut > 0 && shut < 1 ? Math.min(1, shut * 6) : 0;
  };
  set(0, 0); set(0.5, 0);
  return { all, set };
}

/** The wall of 8,000 books and the floor: pictures taken along the way back, laid over two flat surfaces. */
export const SPOTS: [number[], number[]][] = [[[1.93, 5.2, -18], [1.93, 5.2, -25]], [[1.9, 5.6, -11], [1.9, 5.6, -25]], [[1.4, 7.5, 5], [1.4, 8.5, -25]], [[0.6, 10, 35], [0.6, 14, -25]], [[0, 12, 69], [0, 18, -25]]];
function wall(t: Maps) {
  const cams = SPOTS.map(([a, b]) => { const c = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 500); c.position.fromArray(a); c.lookAt(b[0], b[1], b[2]); c.updateMatrixWorld(); c.updateProjectionMatrix(); return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); });
  const u = { tA: val(t.wall3), tB: val(t.wall4), tC: val(t.wall4), mC: val(cams[4]), mA: val(cams[3]), mB: val(cams[4]), uMix: val(0), uBlur: val(0), uDim: val(new THREE.Color(1, 1, 1)) };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", fragmentShader: /* glsl */ `
    varying vec3 vP; uniform sampler2D tA, tB, tC; uniform mat4 mA, mB, mC; uniform float uMix, uBlur; uniform vec3 uDim;
    vec3 look(sampler2D t, vec2 p, vec2 dx, vec2 dy) { vec2 q = clamp(p, 0.002, 0.998); if (uBlur < 0.05) return textureGrad(t, q, dx, dy).rgb; vec2 s = exp2(uBlur) * 0.75 / vec2(2048.0, 1152.0); vec3 c = vec3(0.0); // a round soft blur, not a square one
      for (int i = 0; i < 9; i++) { float a = float(i) * 2.399963, r = sqrt(float(i) / 9.0) * 1.7; c += textureLod(t, q + vec2(cos(a), sin(a)) * r * s, max(0.0, uBlur - 0.6)).rgb; } return c / 9.0; }
    void main() {
      vec4 a = mA * vec4(vP, 1.0), b = mB * vec4(vP, 1.0); vec2 p = a.xy / a.w * 0.5 + 0.5, q = b.xy / b.w * 0.5 + 0.5, e = min(p, 1.0 - p), f = min(q, 1.0 - q);
      float x = step(0.0, a.w) * smoothstep(-0.002, 0.04, min(e.x, e.y)) * (1.0 - uMix), y = step(0.0, b.w) * smoothstep(-0.002, 0.04, min(f.x, f.y)) * (uMix + 1e-3); vec4 c = mC * vec4(vP, 1.0); // past the edges of both: the farthest picture
      vec2 o = c.xy / c.w * 0.5 + 0.5, px = dFdx(p), py = dFdy(p), qx = dFdx(q), qy = dFdy(q), ox = dFdx(o), oy = dFdy(o); vec3 sum = vec3(0.0);
      if (x > 0.0) sum += look(tA, p, px, py) * x; if (y > 0.0) sum += look(tB, q, qx, qy) * y; if (x + y < 0.01) { sum += look(tC, o, ox, oy) * 1e-4; x += 1e-4; }
      gl_FragColor = vec4(sum / (x + y) * uDim, 1.0);
      #include <colorspace_fragment>
    }` });
  const all = new THREE.Group(); for (const p of [[-92, -7.5, WALL, 92, -7.5, WALL, 92, 70, WALL, -92, 70, WALL], [-92, -7.5, 110, 92, -7.5, 110, 92, -7.5, WALL, -92, -7.5, WALL]]) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new THREE.Mesh(g, m); o.frustumCulled = false; all.add(o); }
  const pics = [t.wall0, t.wall1, t.wall2, t.wall3, t.wall4]; pics.forEach((x, i) => { (m as unknown as Record<string, Tex>)[`keep${i}`] = x; });
  /** far: how far from the wall the camera stands. */
  const from = (far: number) => { const d = SPOTS.map(([a]) => Math.log(a[2] - WALL)), l = Math.log(Math.max(far, 1)); let i = 0; while (i < 3 && l > d[i + 1]) i++; u.tA.value = pics[i]; u.tB.value = pics[i + 1]; u.mA.value = cams[i]; u.mB.value = cams[i + 1]; u.uMix.value = Math.min(1, Math.max(0, (l - d[i]) / (d[i + 1] - d[i]))); };
  return { all, u, from };
}

export function build(kit: Kit, t: Maps, u: World) {
  const f = food(kit, t, u), b = book(t, u), w = wall(t), tab = table(kit, t, u);
  return { food: f, book: b, wall: w, table: tab, things: [w.all, tab, b.all, f.apple.all, f.lemon.all, f.ginger.all, f.cake.all] };
}
