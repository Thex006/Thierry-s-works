import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* One unit is a metre, the floor is y = 0. The drill press stands in the middle, its front to +z, its switches to -x. */
type Tex = THREE.Texture;
export type Maps = Record<string, Tex>;
type Set0 = { v: number; i: number; lo: number[]; hi: number[]; parts: [string, number, number, number, number, number, number][] };
export type Kit = { set: Set0; bin: ArrayBuffer };
export const load = async (): Promise<Kit> => { const [set, bin] = await Promise.all([fetch("/set/set.json").then((r) => r.json()), fetch("/set/set.bin").then((r) => r.arrayBuffer())]); return { set, bin }; };

/** The view the story is told from: to the right, and towards the camera. */
export const YAW = (41 * Math.PI) / 180, RIGHT = new THREE.Vector3(Math.cos(YAW), 0, Math.sin(YAW)), NEAR = new THREE.Vector3(-Math.sin(YAW), 0, Math.cos(YAW));
export const seat = (r: number, y: number, f: number, o = new THREE.Vector3()) => o.set(RIGHT.x * r + NEAR.x * f, y, RIGHT.z * r + NEAR.z * f);
/** Where the drill goes in: x, z, the top of the table, the height of the steel block, the radius of the hole. */
export const HOLE = { x: 0.0015, z: 0.2592, table: 0.4095, high: 0.13, r: 0.0125, tip: 0.6 }, TOP = HOLE.table + HOLE.high;
export const GEAR = seat(0.5, 1.12, 1.0), MIDDLE = seat(0.1, 1.3, 3.55);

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
export const world = (envB: Tex) => ({ tEnvB: val(envB), uWave: val(-9), uApart: val(0), uDim: val(1), uTime: val(0), uR: val(RIGHT) });
export type World = ReturnType<typeof world>;
type Own = Record<string, THREE.IUniform>;

const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float f3(vec3 p) { return n3(p) * 0.55 + n3(p * 2.1 + 7.0) * 0.3 + n3(p * 4.3 + 3.0) * 0.15; }`;
const COMMON = /* glsl */ `varying vec3 vWp, vOp, vOn; uniform float uWave, uApart, uDim, uTime; uniform vec3 uR; uniform samplerCube tEnvB; ${NOISE}
  float across(vec3 p) { return dot(p, uR); } float hallHere() { return smoothstep(-0.25, 0.25, uWave - across(vWp)); }`;
const ENV = THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/textureLod\( envMap, (envMapRotation \* \w+), ([^;]+) \);/g, "mix( textureLod( envMap, $1, $2 ), textureLod( tEnvB, $1, $2 ), hallHere() ) * uDim;");

/** Ordinary three.js material that knows both halls. body: runs once the picture colours are read and may change them. */
function lit<M extends THREE.MeshStandardMaterial>(m: M, u: World, key: string, how: { own?: Own; pars?: string; vars?: string; move?: string; body?: string; slope?: string; open?: string; end?: string }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, how.own);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp, vOp, vOn; ${how.vars ?? ""}`).replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nvOn = objectNormal; vec3 turned = position; ${how.move ?? ""}`)
      .replace("#include <begin_vertex>", "vec3 transformed = turned; vOp = position;").replace("#include <project_vertex>", "vec4 wp = modelMatrix * vec4(transformed, 1.0); vWp = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${COMMON} ${how.pars ?? ""}`).replace("#include <envmap_physical_pars_fragment>", ENV)
      .replace("#include <map_fragment>", `vec3 glow = vec3(0.0); float rough = 0.5, metal = 0.0, open = 1.0; vec2 tilt = vec2(0.0); ${how.body ?? ""}`).replace("#include <roughnessmap_fragment>", "float roughnessFactor = rough;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metal;")
      .replace("#include <normal_fragment_maps>", how.slope ?? "")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= mix(open, 1.0, 0.3); reflectedLight.directDiffuse *= smoothstep(0.0, 0.55, open) * uDim; reflectedLight.directSpecular *= smoothstep(0.1, 0.6, open) * uDim;")
      .replace("#include <opaque_fragment>", `outgoingLight += glow; ${how.end ?? ""}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
const std = (p: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial(p);
/** Bends the surface by the slope of a height written as a formula. */
const bend = (g: string) => `{ vec3 g = ${g}; normal = normalize(normal - mat3(viewMatrix) * mat3(vX, vY, vZ) * g); }`;

/** The plate on the front of the machine, as it leaves the workshop. The see-through part says how much is print. */
function plate() {
  const c = document.createElement("canvas"), x = c.getContext("2d")!, W = (c.width = 512), H = (c.height = 880), css = getComputedStyle(document.documentElement), face = css.getPropertyValue("--font-title") || "sans-serif", body = css.getPropertyValue("--font-text") || "sans-serif";
  const ink = "#15170f", put = (t: string, y: number, size: number, f = body, w = 600, a: CanvasTextAlign = "left", px = 44) => { x.font = `${w} ${size}px ${f}`; x.textAlign = a; x.fillText(t, px, y); };
  x.fillStyle = "#c9cac6"; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgb(${i % 2 ? 255 : 90} ${i % 2 ? 255 : 90} ${i % 2 ? 255 : 90} / .05)`; x.fillRect(0, (i * 7919) % H, W, 1); }
  x.fillStyle = ink; x.fillRect(22, 22, W - 44, 300); x.save(); x.translate(W / 2, 122); x.strokeStyle = "#e9e9e4"; x.lineWidth = 9; x.beginPath(); x.moveTo(0, -78); x.lineTo(96, 0); x.lineTo(0, 78); x.lineTo(-96, 0); x.closePath(); x.stroke(); x.lineWidth = 13; x.beginPath(); x.moveTo(-36, 32); x.lineTo(-36, -28); x.lineTo(0, 14); x.lineTo(36, -28); x.lineTo(36, 32); x.stroke(); x.restore();
  x.fillStyle = "#e9e9e4"; put("M-MAGÉV", 296, 96, face, 800, "center", W / 2); x.fillStyle = ink; put("FELÚJÍTVA", 418, 82, face, 800);
  [["Hol", "Nyíregyháza"], ["Garancia", "1 év, teljes körű"], ["Telefon", "+36 42 462 204"], ["Alapítva", "1990"]].forEach(([a, b], i) => { const y = 500 + i * 88; put(a, y, 30); put(b, y, 34, body, 700, "right", W - 44); x.fillRect(44, y + 22, W - 88, 3); });
  x.lineWidth = 5; x.strokeStyle = ink; x.strokeRect(22, 22, W - 44, H - 44);
  const d = x.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i] < 120 || d.data[i] > 228 ? 255 : 1; // alpha: print
  const t = new THREE.DataTexture(new Uint8Array(d.data.buffer), W, H); t.flipY = true; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/** The scanned drill press: 139 parts, each with a place and a turn of its own. */
function machine(kit: Kit, t: Maps, u: World) {
  const { set, bin } = kit, n = set.v, g = new THREE.BufferGeometry(), q = new Uint16Array(bin, 0, n * 4), s = new Int8Array(bin, n * 8, n * 4), w = new Uint16Array(bin, n * 12, n * 2), P = new Float32Array(n * 3), A = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const k = s[i * 4 + 3] & 255, c = set.parts[k]; for (let j = 0; j < 3; j++) P[i * 3 + j] = set.lo[j] + (q[i * 4 + j] / 65535) * (set.hi[j] - set.lo[j]) - (c[j + 1] as number); A[i * 2] = k; A[i * 2 + 1] = q[i * 4 + 3] / 65535; }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(s, 4), 3, 0, true)); g.setAttribute("uv", new THREE.BufferAttribute(w, 2, true)); g.setAttribute("about", new THREE.BufferAttribute(A, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, n * 16, set.i), 1));
  const pose = new Float32Array(set.parts.length * 8), tPose = new THREE.DataTexture(pose, set.parts.length, 2, THREE.RGBAFormat, THREE.FloatType); tPose.needsUpdate = true;
  const own = { tPose: val(tPose), tOld: val(t.old), tSlope: val(t.slope), tMask: val(t.mask), tPlate: val(plate()), uTray: val(new Float32Array(set.parts.map((p) => (p[0] === "tray" ? 1 : p[0] === "bit" ? 2 : 0)))) };
  const m = lit(std({ normalMap: t.slope }), u, "machine", {
    own, vars: `attribute vec2 about; uniform sampler2D tPose; uniform float uTray[${set.parts.length}]; varying vec3 vAb;`,
    move: "vec4 pa = texelFetch(tPose, ivec2(int(about.x), 0), 0), pb = texelFetch(tPose, ivec2(int(about.x), 1), 0); vAb = vec3(about.y, uTray[int(about.x)], pa.w); turned = position + 2.0 * cross(pb.xyz, cross(pb.xyz, position) + pb.w * position) + pa.xyz; objectNormal += 2.0 * cross(pb.xyz, cross(pb.xyz, objectNormal) + pb.w * objectNormal);",
    pars: "uniform sampler2D tOld, tSlope, tMask, tPlate; varying vec3 vAb; float bare, fresh, steel, paint;",
    body: /* glsl */ `
      vec3 slope = texture2D(tSlope, vNormalMapUv).rgb, mask = texture2D(tMask, vNormalMapUv).rgb, was = texture2D(tOld, vNormalMapUv).rgb; paint = smoothstep(0.35, 0.65, mask.r); steel = smoothstep(0.35, 0.65, mask.g);
      float rag = (f3(vOp * 38.0) - 0.5) * 0.22, at = uWave - across(vWp) + rag; bare = smoothstep(-0.012, 0.012, at); fresh = smoothstep(-0.02, 0.02, at - 0.42) ;
      float rusty = smoothstep(0.72, 0.86, slope.b), n = n3(vOp * 210.0);
      if (vAb.y > 1.5 && vOp.y < -0.044 && bare > 0.5) discard;
      vec3 c0 = was * 1.12; float r0 = clamp(slope.b * 1.02, 0.25, 1.0), m0 = steel * (1.0 - rusty) * 0.85;
      vec3 c1 = mix(vec3(0.36, 0.35, 0.33), vec3(0.6), steel) * (0.86 + 0.14 * n); float m1 = max(steel, paint * 0.75);
      vec2 pl = vec2((1.0 - vNormalMapUv.y - 0.9297) / 0.0426, (vNormalMapUv.x - 0.3678) / 0.0733); bool sign_ = all(greaterThan(pl, vec2(0.0))) && all(lessThan(pl, vec2(1.0))); vec3 coat = vAb.y > 0.5 && vAb.y < 1.5 ? vec3(0.42, 0.035, 0.022) : vec3(0.2, 0.375, 0.205);
      vec3 c2 = mix(c0, mix(vec3(0.68, 0.67, 0.65), coat, paint), max(paint, steel)); float r2 = mix(r0, mix(0.2 + 0.1 * n3(vOp * vec3(30.0, 420.0, 30.0)), 0.2 + 0.03 * n, paint), max(paint, steel)), m2 = steel; if (sign_) { vec4 k = texture2D(tPlate, pl); c2 = k.rgb; r2 = mix(0.34, 0.45, k.a); m2 = 1.0 - k.a; }
      float keep = 1.0 - max(paint, steel); vec3 c = mix(c0, mix(c1, c0, keep), bare); c = mix(c, c2, fresh);
      diffuseColor.rgb = c; rough = mix(mix(r0, mix(0.5, r0, keep), bare), r2, fresh); metal = mix(mix(m0, m1, bare), m2, fresh);
      open = mask.b * mix(pow(vAb.x, 0.6), 1.0, uApart * 0.75) * 1.1; open = clamp(open, 0.0, 1.0);
      glow = vec3(1.0, 0.86, 0.6) * 0.5 * exp(-pow((at - 0.42) * 16.0, 2.0)) * paint + vec3(1.0, 0.55, 0.2) * 1.6 * exp(-pow(at * 42.0, 2.0)) * step(0.55, n) * (1.0 - keep);`,
    slope: "{ vec2 g = (texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0) * mix(1.0, 0.55, fresh); normal = normalize(tbn * vec3(g, sqrt(max(0.05, 1.0 - dot(g, g))))); normal = normalize(normal + (vec3(n3(vOp * 95.0), n3(vOp * 95.0 + 9.0), n3(vOp * 95.0 + 17.0)) - 0.5) * 0.011 * fresh * paint); }",
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false;
  return { mesh: o, pose, tPose, parts: set.parts };
}

const FRAME = { vars: "varying vec3 vX, vY, vZ;", move: "vX = mat3(modelMatrix)[0]; vY = mat3(modelMatrix)[1]; vZ = mat3(modelMatrix)[2];", pars: "varying vec3 vX, vY, vZ;" };

/** One spur gear with true involute teeth: z teeth, module m, width w, the hole in the middle. */
function gearShape(z: number, m: number, w: number, bore: number, holes: number) {
  const pr = (z * m) / 2, br = pr * Math.cos(0.349), out = pr + m, foot = pr - 1.2 * m, inv = (r: number) => { const a = Math.acos(Math.min(1, br / r)); return Math.tan(a) - a; }, half = Math.PI / (2 * z) + inv(pr), pts: THREE.Vector2[] = [], put = (r: number, a: number) => pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  for (let i = 0; i < z; i++) {
    const c = (i / z) * Math.PI * 2, st = Math.max(br, foot * 1.004), gap = Math.PI / z;
    put(foot, c - gap); put(foot, c - half - 0.18 * gap); put(foot * 1.012, c - half - 0.05 * gap);
    for (let k = 0; k <= 7; k++) { const r = st + ((out - st) * k) / 7; put(r, c - half + inv(r)); } for (let k = 7; k >= 0; k--) { const r = st + ((out - st) * k) / 7; put(r, c + half - inv(r)); }
    put(foot * 1.012, c + half + 0.05 * gap); put(foot, c + half + 0.18 * gap);
  }
  const ring = (r: number) => new THREE.Path().absarc(0, 0, r, 0, Math.PI * 2, true), press = (s: THREE.Shape, d: number, b: number, seg = 48) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, -d / 2 + b); g.deleteAttribute("uv"); return g; };
  const teeth = new THREE.Shape(pts), list: THREE.BufferGeometry[] = [], hub = new THREE.Shape(), key = bore * 0.28;
  if (holes) {
    teeth.holes.push(ring(foot - 2.2 * m)); list.push(press(teeth, w, w * 0.035, 96));
    const web = new THREE.Shape().absarc(0, 0, foot - 2 * m, 0, Math.PI * 2, false) as THREE.Shape, wr = (foot - 2 * m + bore * 2) / 2; web.holes.push(ring(bore * 1.4)); for (let i = 0; i < holes; i++) { const a = (i / holes) * Math.PI * 2; web.holes.push(new THREE.Path().absarc(Math.cos(a) * wr, Math.sin(a) * wr, wr * 0.31, 0, Math.PI * 2, true)); } list.push(press(web, w * 0.42, w * 0.05));
    hub.absarc(0, 0, bore * 1.9, 0, Math.PI * 2, false); const b = new THREE.Path(); b.absarc(0, 0, bore, Math.PI / 2 - 0.29, Math.PI / 2 + 0.29 - Math.PI * 2, true); b.lineTo(-key, bore * 1.32); b.lineTo(key, bore * 1.32); hub.holes.push(b); list.push(press(hub, w * 1.16, w * 0.05, 64));
  } else { teeth.holes.push(ring(bore)); list.push(press(teeth, w, w * 0.035)); }
  return toCreasedNormals(mergeGeometries(list)!, 0.3);
}
export const TEETH = 29, MOD = 0.0074, RIM = (TEETH * MOD) / 2;

function gear(t: Maps, u: World) {
  const own = { tRust: val(t.rust), uHeat: val(0), uCold: val(0), uGround: val(0), uWheel: val(0) };
  const m = lit(std(), u, "gear", {
    ...FRAME, own, pars: `${FRAME.pars} uniform sampler2D tRust; uniform float uHeat, uCold, uGround, uWheel; float mirror; vec3 lay;`,
    body: /* glsl */ `
      vec3 n = abs(vOn); vec2 q = n.z > 0.6 ? vOp.xy : n.x > n.y ? vOp.yz : vOp.xz; float r = length(vOp.xy), a = atan(vOp.y, vOp.x), rim = smoothstep(${(RIM * 0.8).toFixed(4)}, ${(RIM * 0.93).toFixed(4)}, r), blot = f3(vOp * 60.0);
      vec3 rust = texture2D(tRust, q * 5.0).rgb; float left = smoothstep(0.38, 0.6, blot * 0.6 + n3(vOp * 24.0) * 0.4 + 0.1);
      vec3 worn = mix(vec3(0.13, 0.115, 0.1), rust * mix(vec3(0.38, 0.27, 0.2), vec3(0.75, 0.62, 0.5), n3(vOp * 170.0)), left); float wr = mix(0.42, 0.92, left), wm = mix(0.9, 0.05, left);
      vec3 dark = mix(vec3(0.075, 0.08, 0.1), vec3(0.16, 0.11, 0.1), smoothstep(0.3, 0.7, n3(vOp * 90.0)) * 0.6); // the skin steel gets from the quench
      float turn = fract((a - uWheel) / 6.2831853); mirror = step(turn, uGround); mirror = max(mirror * rim, uGround > 0.0 ? smoothstep(0.0, 1.0, uGround * 2.6 - 1.3 - r * 4.0) * (1.0 - rim) : 0.0);
      float band = 0.5 + 0.5 * sin(r * 5200.0); lay = n.z > 0.6 ? vec3(vOp.xy / max(r, 1e-4), 0.0) * cos(r * 5200.0) * 0.05 : vec3(0.0, 0.0, 0.045 * sin(vOp.z * 9000.0 + n3(vOp * 300.0) * 5.0));
      vec3 clean = vec3(0.86, 0.855, 0.84) * (0.95 + 0.05 * band);
      diffuseColor.rgb = mix(mix(worn, dark, uCold), clean, mirror); rough = mix(mix(wr, 0.5 - 0.12 * blot, uCold), 0.22 + 0.08 * n3(vOp * vec3(80.0, 80.0, 1400.0)), mirror); metal = mix(mix(wm, 0.75, uCold), 1.0, mirror);
      float hot = clamp(uHeat * (0.25 + 0.95 * smoothstep(${(RIM * 0.55).toFixed(4)}, ${(RIM * 1.04).toFixed(4)}, r)) - (1.0 - uHeat) * 0.4 * blot, 0.0, 1.0) * (0.92 + 0.08 * sin(uTime * 9.0 + a * 5.0)); hot *= 0.86 + 0.28 * blot;
      glow = vec3(pow(hot, 1.6) * 1.5, pow(hot, 3.4) * 0.56, pow(hot, 9.0) * 0.1); diffuseColor.rgb *= 1.0 - 0.75 * hot;
      open = 0.55 + 0.45 * smoothstep(${(RIM * 0.86).toFixed(4)}, ${(RIM * 1.02).toFixed(4)}, r);`,
    slope: bend("mix(vec3(n3(vOp * 420.0), n3(vOp * 420.0 + 5.0), n3(vOp * 420.0 + 11.0)) * 0.5 - 0.25, lay, mirror)"),
  });
  const all = new THREE.Group(), big = new THREE.Mesh(gearShape(TEETH, MOD, 0.034, 0.019, 6), m); all.add(big);
  // the grinding wheel, and the sparks it throws
  const stone = lit(std(), u, "stone", { ...FRAME, body: "float r = length(vOp.xz), g = n3(vOp * 2600.0); diffuseColor.rgb = r > 0.05 ? vec3(0.62, 0.64, 0.66) * (0.6 + 0.6 * g) : vec3(0.5, 0.045, 0.03); rough = r > 0.05 ? 0.95 : 0.5;", slope: bend("(vec3(n3(vOp * 2600.0), 0.0, n3(vOp * 2600.0 + 9.0)) - 0.5) * 0.9") });
  const wheel = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry([[0, 0.012], [0.05, 0.012], [0.05, 0.008], [0.106, 0.008], [0.109, 0.005], [0.109, -0.005], [0.106, -0.008], [0.05, -0.008], [0.05, -0.012], [0, -0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 72), 0.6), stone); wheel.rotation.x = Math.PI / 2; const mill = new THREE.Group(); mill.add(wheel); all.add(mill);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.ShaderMaterial({ uniforms: { uHeat: own.uHeat }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 q; void main() { q = position.xy / 0.31; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy; p.z += 0.06; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec2 q; uniform float uHeat; void main() { float r = length(q); gl_FragColor = vec4(vec3(1.0, 0.3, 0.06) * 0.34 * uHeat * exp(-pow(abs(r - 0.33) * 4.2, 1.5)) * smoothstep(1.0, 0.7, r), 1.0); }" })), lamp = new THREE.PointLight("#ff6a1c", 0, 1.6, 1.6); halo.renderOrder = 4; lamp.position.z = -0.14; all.add(halo, lamp);
  return { all, big, mill, wheel, own, halo, lamp };
}

/** Quads that always face the camera, stretched along the way they fly. */
function flakes(count: number, seed: number, material: THREE.ShaderMaterial) {
  const g = new THREE.InstancedBufferGeometry(), R = new Float32Array(count * 4); let s = seed; for (let i = 0; i < R.length; i++) { s = (s * 16807) % 2147483647; R[i] = s / 2147483647; }
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("rnd", new THREE.InstancedBufferAttribute(R, 4)); g.instanceCount = count;
  const o = new THREE.Mesh(g, material); o.frustumCulled = false; o.renderOrder = 5; return o;
}
function sparks() {
  const u = { uOn: val(0), uTime: val(0), uFrom: val(new THREE.Vector3()), uWay: val(new THREE.Vector3(1, 0, 0)), uSide: val(new THREE.Vector3(0, 0, 1)) };
  return Object.assign(flakes(340, 77, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */ `
    attribute vec4 rnd; uniform float uOn, uTime; uniform vec3 uFrom, uWay, uSide; varying float vT, vX; varying vec2 vQ;
    void main() { float t = fract(uTime * (1.5 + rnd.x) + rnd.y), age = t * 0.36; vec3 d = normalize(uWay + uSide * (rnd.z - 0.5) * 0.7 + cross(uWay, uSide) * (rnd.w - 0.5) * 0.55), v = d * (0.55 + 1.3 * rnd.x * rnd.x), g = vec3(0.0, -1.7, 0.0);
      vec3 p = uFrom + v * age + 0.5 * g * age * age, w = v + g * age; vec4 a = viewMatrix * vec4(p, 1.0), b = viewMatrix * vec4(p + w * 0.014, 1.0); vec2 dir = normalize((b.xy / b.z - a.xy / a.z) * -1.0 + 1e-6); vec3 at = mix(a.xyz, b.xyz, position.x * 0.5 + 0.5); at.xy += vec2(-dir.y, dir.x) * position.y * 0.00085;
      vT = t; vX = position.x; vQ = position.xy; gl_Position = projectionMatrix * vec4(at, 1.0); if (rnd.w > uOn) gl_Position = vec4(2.0); }`, fragmentShader: /* glsl */ `
    varying float vT; varying vec2 vQ; void main() { float a = (1.0 - vQ.y * vQ.y) * smoothstep(-1.0, 0.7, vQ.x) * (1.0 - vT * vT); gl_FragColor = vec4(mix(vec3(1.0, 0.93, 0.72), vec3(1.0, 0.36, 0.06), vT) * a, 1.0); }` })), { u });
}
function steam() {
  const u = { uOn: val(0), uTime: val(0), uFrom: val(new THREE.Vector3()) };
  return Object.assign(flakes(26, 5, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: /* glsl */ `
    attribute vec4 rnd; uniform float uTime; uniform vec3 uFrom; varying vec2 vQ; varying float vT, vS;
    void main() { float t = fract(uTime * (0.26 + 0.2 * rnd.x) + rnd.y), a = rnd.z * 6.283; vec4 p = viewMatrix * vec4(uFrom + vec3(0.0, 0.02 + t * 0.3, 0.0), 1.0); p.xy += vec2(cos(a), sin(a) * 0.8) * (0.09 + 0.07 * t) * (0.4 + 0.6 * rnd.w); p.xy += position.xy * (0.05 + 0.16 * t); p.z += 0.05 * rnd.w; vQ = position.xy; vT = t; vS = rnd.x * 40.0; gl_Position = projectionMatrix * p; }`, fragmentShader: /* glsl */ `
    varying vec2 vQ; varying float vT, vS; uniform float uOn; ${NOISE} void main() { float n = f3(vec3(vQ * 1.6 + vS, vT * 2.0)), a = smoothstep(1.0, 0.1, length(vQ) + (n - 0.5) * 1.1) * smoothstep(0.0, 0.12, vT) * (1.0 - vT) * uOn * 0.34; gl_FragColor = vec4(vec3(0.86, 0.87, 0.9), a * (0.5 + n)); }` })), { u });
}

/** The block of steel on the table, the drill, the rod it comes down on, and the chips. */
function job(u: World) {
  const all = new THREE.Group(), { x, z, table, high, r } = HOLE, own = { uDeep: val(0) };
  const s = new THREE.Shape(), X = 0.13, Z = 0.095, c = 0.006; s.moveTo(-X + c, -Z); s.lineTo(X - c, -Z); s.quadraticCurveTo(X, -Z, X, -Z + c); s.lineTo(X, Z - c); s.quadraticCurveTo(X, Z, X - c, Z); s.lineTo(-X + c, Z); s.quadraticCurveTo(-X, Z, -X, Z - c); s.lineTo(-X, -Z + c); s.quadraticCurveTo(-X, -Z, -X + c, -Z); s.holes.push(new THREE.Path().absarc(0, 0, r, 0, Math.PI * 2, true));
  const e = new THREE.ExtrudeGeometry(s, { depth: high - 0.003, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelOffset: -0.0015, bevelSegments: 2, curveSegments: 40 }); e.deleteAttribute("uv"); e.translate(0, 0, 0.0015); e.rotateX(-Math.PI / 2);
  const steel = (key: string, body: string, slope: string) => lit(std(), u, key, { ...FRAME, own, pars: `${FRAME.pars} uniform float uDeep; vec3 lay;`, body, slope });
  // milled faces with the sweeping marks of the cutter; the hole has the fine thread a drill leaves
  const milled = steel("block", /* glsl */ `
    vec3 n = abs(vOn); float r = length(vOp.xz); vec2 q = n.y > 0.6 ? vOp.xz : n.x > n.z ? vec2(vOp.z, vOp.y - 0.06) : vec2(vOp.x, vOp.y - 0.06); bool inside = r < ${(r * 1.12).toFixed(4)} && n.y < 0.6;
    float lane = floor(q.y / 0.075 + 0.5), y = q.y - lane * 0.075, arc = q.x + sqrt(max(0.0, 0.0025 - y * y)), w = arc * 2400.0, g = cos(w) * (0.6 + 0.4 * n3(vec3(w * 0.16, lane, 3.0))); vec2 dir = normalize(vec2(1.0, -y / sqrt(max(1e-5, 0.0025 - y * y)))) * g * 0.055;
    lay = n.y > 0.6 ? vec3(dir.x, 0.0, dir.y) : n.x > n.z ? vec3(0.0, dir.y, dir.x) : vec3(dir.x, dir.y, 0.0); if (inside) lay = vec3(0.0, cos(vOp.y * 5200.0 + atan(vOp.z, vOp.x)) * 0.16, 0.0);
    diffuseColor.rgb = vec3(0.6, 0.605, 0.615) * (0.94 + 0.06 * g); rough = inside ? 0.3 : 0.27 + 0.08 * n3(vOp * 160.0); metal = 1.0; open = inside ? 0.35 + 0.65 * smoothstep(0.0, ${high.toFixed(3)}, vOp.y) : n.y > 0.6 ? 1.0 : 0.55 + 0.45 * smoothstep(0.0, 0.07, vOp.y);
    if (inside) glow = vec3(1.0, 0.95, 0.85) * 0.75 * smoothstep(0.75, 0.0, vOp.y / ${high.toFixed(3)}) * uDeep;`, bend("lay"));
  const block = new THREE.Mesh(toCreasedNormals(e, 0.25), milled); block.position.set(x, table, z);
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, high, 40).toNonIndexed(), milled); plug.geometry.deleteAttribute("uv"); plug.geometry.translate(0, high / 2, 0); plug.position.copy(block.position);
  const light = new THREE.Mesh(new THREE.CircleGeometry(r * 0.995, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#f4f1e8", toneMapped: false })); light.position.set(x, table + 0.0016, z);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: `varying vec2 q; void main() { vec2 d = max(abs(q) - vec2(${X}, ${Z}), 0.0); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.7 * exp(-length(d) * 38.0)); }` })); under.position.set(x, table + 0.001, z);

  // a twist drill, tin coated: two flutes wound round the core
  const N = 120, L = 150, long = 0.21, P: number[] = [], I: number[] = [];
  for (let i = 0; i <= L; i++) { const y = (i / L) ** 1.25 * long, tip = Math.min(1, 0.02 + y / (r * 0.6)), wind = y * 47; for (let j = 0; j < N; j++) { const a = (j / N) * Math.PI * 2, f = ((a * 2) / (Math.PI * 2)) % 1, cut = f < 0.52 ? Math.sin((f / 0.52) * Math.PI) ** 0.7 : 0, rr = r * 0.985 * (f > 0.6 ? 0.955 : 1) * (1 - 0.66 * cut) * tip; P.push(Math.cos(a + wind) * rr, y, Math.sin(a + wind) * rr); } }
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N); I.push(a, a + N, b, b, a + N, b + N); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); dg.setIndex(I);
  const drill = new THREE.Mesh((dg.computeVertexNormals(), dg), lit(std(), u, "drill", { ...FRAME, body: "float n = n3(vOp * vec3(900.0, 200.0, 900.0)); diffuseColor.rgb = vec3(0.83, 0.56, 0.2) * (0.92 + 0.08 * n); rough = 0.2 + 0.08 * n; metal = 1.0;", slope: "" }));
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 40), lit(std(), u, "rod", { ...FRAME, body: "diffuseColor.rgb = vec3(0.7); rough = 0.16; metal = 1.0; open = smoothstep(0.2, -0.1, vOp.y);", slope: "" }));
  all.add(block, plug, light, under, drill, rod);

  // chips: a ribbon of steel wound like a spring, blue where it got hot
  const ribbon = (turns: number, rad: number, lean: number) => {
    const n = Math.round(turns * 30), p: number[] = [], k: number[] = [], C = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), W = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { const s = i / n, l = s * turns * 0.0105, bow = lean * s; C.set(l * Math.sin(bow) * 1.1, l * Math.cos(bow * 0.8) - s * s * s * 0.012, l * 0.3 * Math.sin(s * 5)); W.set(Math.sin(bow), Math.cos(bow), 0); A.set(Math.cos(bow), -Math.sin(bow), 0); B.set(0, 0, 1); const a = s * turns * Math.PI * 2, rr = rad * (0.7 + 0.45 * s + 0.05 * Math.sin(s * 31)); for (const h of [-1, 1]) { const v = C.clone().addScaledVector(A, Math.cos(a) * rr).addScaledVector(B, Math.sin(a) * rr).addScaledVector(W, h * 0.0042); p.push(v.x, v.y, v.z); } if (i < n) { const b = i * 2; k.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(k); g.computeVertexNormals(); return g;
  };
  const shiny = lit(std({ side: THREE.DoubleSide }), u, "chip", { ...FRAME, body: "float n = n3(vOp * 330.0), b = smoothstep(0.35, 0.8, n3(vOp * 45.0)); diffuseColor.rgb = mix(vec3(0.74, 0.73, 0.71), vec3(0.42, 0.4, 0.62), b * 0.55) * (0.85 + 0.15 * n); rough = 0.22 + 0.16 * n; metal = 1.0;", slope: "" });
  const curls = [ribbon(11, 0.0115, 1.5), ribbon(8, 0.0105, 1.2)].map((g, i) => { const h = new THREE.Group(), o = new THREE.Mesh(g, shiny); o.position.x = 0.012; h.rotation.y = i * Math.PI + 0.4; h.add(o); h.position.set(x, TOP, z); all.add(h); return { h, o, n: g.index!.count }; });
  const bits = new THREE.InstancedMesh(ribbon(2.6, 0.0085, 0.8), shiny, 34), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); let sd = 41; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) { const a = rn() * 6.283, d = 0.032 + rn() * 0.055, px = Math.cos(a) * d * 1.25, pz = Math.sin(a) * d; Q.setFromEuler(E.set(1.2 + rn() * 0.7, rn() * 6.3, rn() * 6.3)); M.compose(new THREE.Vector3(x + px, TOP + 0.0075, z + pz), Q, new THREE.Vector3().setScalar(0.6 + rn() * 0.6)); bits.setMatrixAt(i, M); }
  bits.frustumCulled = false; all.add(bits);
  return { all, block, plug, light, under, drill, rod, curls, bits, own };
}

/** The hall around it: two photographs of half a circle, laid on the floor and on far walls. */
function hall(t: Maps, u: World) {
  const own = { tA: val(t.hall3), tB: val(t.hall1), tShade: val(t.shade), uBlur: val(0), uC: val(MIDDLE), uShade: val(1), uSpot: val(0) };
  const m = new THREE.ShaderMaterial({ uniforms: { ...own, ...u }, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP; void main() { vP = position + cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }", fragmentShader: /* glsl */ `
    varying vec3 vP; uniform sampler2D tA, tB, tShade; uniform vec3 uC; uniform float uBlur, uWave, uApart, uDim, uShade, uSpot;
    vec3 look(sampler2D t, vec2 q, vec2 dx, vec2 dy) { if (uBlur < 0.05) return textureGrad(t, q, dx, dy).rgb; vec2 s = exp2(uBlur) * 0.75 / vec2(4096.0, 2616.0); vec3 c = vec3(0.0); float w = 0.0;
      for (int i = 0; i < 14; i++) { float a = float(i) * 2.399963, r = sqrt((float(i) + 0.5) / 14.0) * 1.9; vec3 k = textureLod(t, q + vec2(cos(a), sin(a)) * r * s, max(0.0, uBlur - 1.0)).rgb; float g = 0.35 + dot(k, vec3(0.7)); c += k * g; w += g; } return c / w; }
    void main() {
      vec3 d = normalize(vP - cameraPosition), P; vec2 o = cameraPosition.xz - uC.xz; float b = dot(o, d.xz), a = dot(d.xz, d.xz), k = (-b + sqrt(max(0.0, b * b - a * (dot(o, o) - 33.0)))) / a, f = d.y < -1e-4 ? -cameraPosition.y / d.y : 1e6; bool floor_ = f < k; P = cameraPosition + d * min(f, k);
      vec3 e = normalize(P - uC); float th = atan(e.x, -e.z) - ${YAW.toFixed(5)}, el = asin(clamp(e.y, -1.0, 1.0)); th = atan(sin(th), cos(th)); vec2 q = vec2(0.5 + th / 3.14159265, 1.0 - ((1.5707963 - el) / 3.14159265 * 4096.0 - 910.0) / 2616.0); q = clamp(q, 0.001, 0.999);
      vec2 dx = dFdx(q), dy = dFdy(q); if (abs(dx.x) + abs(dy.x) > 0.3) { dx = vec2(1e-4, 0.0); dy = vec2(0.0, 1e-4); }
      float side = th * 3.4 + 0.15, w = smoothstep(-0.5, 0.5, uWave - side); vec3 c = vec3(0.0);
      if (w < 1.0) { vec3 x = look(tA, q, dx, dy); c += x * vec3(0.86, 0.87, 0.88) * (1.0 - w); } if (w > 0.0) c += look(tB, q, dx, dy) * w;
      if (floor_) { vec2 s = vec2(P.x / 5.0 + 0.5, 0.5 - P.z / 5.0); if (all(greaterThan(s, vec2(0.0))) && all(lessThan(s, vec2(1.0)))) { float sh = mix(pow(texture2D(tShade, s).r, 1.8), textureLod(tShade, s, 4.2).r * 0.5 + 0.5, uApart); vec2 v = abs(s - 0.5) * 2.0; c *= mix(1.0, sh, 0.86 * uShade * (1.0 - smoothstep(0.75, 1.0, max(v.x, v.y)))); } }
      gl_FragColor = vec4(c * uDim, 1.0);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 24), m); o.frustumCulled = false; o.renderOrder = -1;
  return { mesh: o, own };
}
/** Dust in the light of the old hall. */
function dust() {
  const u = { uOn: val(1), uTime: val(0) };
  return Object.assign(flakes(150, 9, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */ `
    attribute vec4 rnd; uniform float uTime; varying vec2 vQ; varying float vA; void main() { vec3 p = vec3(rnd.x - 0.5, rnd.y, rnd.z - 0.5) * vec3(5.0, 2.8, 5.0) + 0.12 * vec3(sin(uTime * 0.2 + rnd.w * 40.0), sin(uTime * 0.13 + rnd.x * 50.0), cos(uTime * 0.17 + rnd.y * 60.0)); vec4 a = viewMatrix * vec4(p, 1.0); a.xy += position.xy * (0.0018 + 0.0035 * rnd.w * rnd.w) * clamp(-a.z * 0.4, 0.3, 1.4); vQ = position.xy; vA = smoothstep(0.35, 1.2, -a.z) * (0.4 + 0.6 * rnd.w); gl_Position = projectionMatrix * a; }`, fragmentShader: "varying vec2 vQ; varying float vA; uniform float uOn; void main() { gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * exp(-dot(vQ, vQ) * 3.0) * 0.32 * vA * uOn, 1.0); }" })), { u });
}

export function build(kit: Kit, t: Maps, u: World) {
  const m = machine(kit, t, u), g = gear(t, u), s = sparks(), st = steam(), j = job(u), h = hall(t, u), d = dust();
  return { machine: m, gear: g, sparks: s, steam: st, job: j, hall: h, dust: d, things: [h.mesh, m.mesh, g.all, j.all, d, st, s] };
}
