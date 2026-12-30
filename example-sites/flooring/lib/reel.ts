import * as THREE from "three";
import { AIR, BASE, BUMP } from "./glsl";

/* The film kit: things made and lit in Blender (tools/kit/kit.py) are drawn here with their light already in them.
   A demo's own lib/film.ts says which things there are, how they move and where the camera goes. */
export const V3 = THREE.Vector3, RAD = Math.PI / 180, val = <V,>(value: V) => ({ value });
export const lin = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const part = (x: number, a: number, b: number) => { const t = lin(x, a, b); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
export function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h));
  const slope = (j: number) => { const x = k[j - 1], y = k[j], z = k[j + 1]; if (!x || !z) return 0; const l = (y[c] - x[c]) / (y[0] - x[0]), r = (z[c] - y[c]) / (z[0] - y[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return a[c] * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + b[c] * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}
/** Opens on scroll place a, closes on b, softly over d. */
export const between = (p: number, a: number, b: number, d = 0.01) => part(p, a - d, a) * (1 - part(p, b, b + d));

type About = { name: string; skin?: string; metal: number; rough: number; tile: number[]; tint: number[]; lit?: string; home?: number[] };
type List = { things: About[]; pics: string[] };
export async function load() {
  const list: List = await (await fetch("/set/set.json")).json();
  const picture = async (f: string) => createImageBitmap(await (await fetch(`/set/${f}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const body = async (f: string) => new Response((await fetch(`/set/${f}.bin`)).body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [b, p] = await Promise.all([Promise.all(list.things.map((t) => body(t.name))), Promise.all(list.pics.map(picture))]);
  return { list, body: new Map(list.things.map((t, i) => [t.name, b[i]])), pic: new Map(list.pics.map((f, i) => [f, p[i]])) };
}
export type Kit = Awaited<ReturnType<typeof load>>;

/** A mesh from kit.py: head, places, directions, light, place in the picture, corners. */
function open(b: ArrayBuffer) {
  const h = new DataView(b), n = h.getUint32(0, true), t = h.getUint32(4, true) * 3, c = h.getUint32(8, true), uv = h.getUint32(12, true), lo = [16, 20, 24].map((o) => h.getFloat32(o, true)), s = h.getFloat32(28, true), g = new THREE.BufferGeometry(); let o = 32;
  const q = new Uint16Array(b, o, n * 4), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = lo[k] + (q[i * 4 + k] / 65535) * s; o += n * 8;
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(b, o, n * 4), 4, true)); o += n * 4;
  for (let k = 0; k < c; k++) { g.setAttribute(k ? "aB" : "aA", new THREE.BufferAttribute(new Uint8Array(b, o, n * 4), 4, true)); o += n * 4; }
  if (uv) { g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(b, o, n * 2), 2, true)); o += n * 4; }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, t), 1)); return g;
}

/** Random numbers for the shaders, 256 by 256. */
function grain() {
  const a = new Uint16Array(65536); for (let i = 0; i < a.length; i++) a[i] = THREE.DataUtils.toHalfFloat(rnd(i % 256, i >> 8));
  const t = new THREE.DataTexture(a, 256, 256, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export const PASS = "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }";
export const PLAIN = "varying vec3 vP, vN; varying vec2 vU; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }";
/** Bits of shader a demo can put into the usual one. `vert` and `head` declare things for the two halves, `bend` changes q (place) and m (direction). `spot`: vO is the place on the thing itself, vP in the room; change a (colour), n, r (roughness), l (light), or discard. `last`: change c. */
type Code = { vert?: string; bend?: string; head?: string; spot?: string; last?: string };
export type Look = { code?: Code; uniforms?: Record<string, THREE.IUniform>; both?: boolean; mirror?: number; o?: Partial<THREE.ShaderMaterialParameters>; copies?: THREE.Matrix4[]; tint?: number[]; rough?: number; metal?: number; gain?: number };
export const over: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

export function studio(gl: THREE.WebGLRenderer, kit: Kit) {
  const sharp = Math.min(4, gl.capabilities.getMaxAnisotropy()), all: THREE.Texture[] = [], had = new Map<string, THREE.Texture>();
  const tex = (f: string, wrap: "tile" | "round" | "no" = "tile") => {
    const old = had.get(f + wrap); if (old) return old; const t = new THREE.Texture(kit.pic.get(f)); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = sharp;
    if (wrap === "tile") t.wrapS = t.wrapT = THREE.RepeatWrapping; if (wrap === "round") t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; all.push(t); had.set(f + wrap, t); return t;
  };
  const eye = new THREE.PerspectiveCamera(30, 1, 0.02, 400), ray = val(new THREE.Matrix4()), one = { uEye: val(new V3()), uFade: val(0), uVeil: val(new V3(1, 1, 1)), uTime: val(0), uExpo: val(1), tNoise: val(grain()) };
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform> = {}, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ vertexShader: "uniform vec3 uEye; uniform float uTime;\n" + vertexShader, fragmentShader: BASE + fragmentShader, uniforms: { ...one, ...uniforms }, ...o });
  const quad = new THREE.PlaneGeometry(2, 2), still = <M extends THREE.Mesh>(m: M) => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

  /** One place: its photo all round (from kit.py), the sun in it, and everything that stands there. */
  const place = (air: string, s: { yaw?: number; gain?: number; sun?: number[]; sunC?: number[]; fog?: number[]; fogK?: number } = {}) => {
    const scene = new THREE.Scene(), u = { tAir: val(tex(air, "round")), tSoft: val(tex(air + "_soft", "round")), uYaw: val((s.yaw ?? 0) * RAD), uAir: val(new V3().setScalar(s.gain ?? 1)), uSun: val(new V3(...(s.sun ?? [0, 1, 0])).normalize()), uSunC: val(new V3(...(s.sunC ?? [0, 0, 0]))), uFog: val(new V3(...(s.fog ?? [0, 0, 0]))), uFogK: val(s.fogK ?? 0) };
    const put = <M extends THREE.Mesh>(m: M, order = 3) => { still(m).renderOrder = order; scene.add(m); return m; };
    /** The photo behind everything. how: "sharp", "soft", or shader code that sets c from the direction d. */
    const behind = (how = "soft", k = 1) => put(new THREE.Mesh(quad, mat(PASS, `varying vec2 vQ; uniform mat4 uRay; ${AIR} void main() { vec4 a = uRay * vec4(vQ, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye), c; ${how === "sharp" ? "c = air(d, 0.0);" : how === "soft" ? "c = soft(d);" : how} gl_FragColor = show(c * ${k.toFixed(3)}); }`, { ...u, uRay: ray }, { depthWrite: false })), 9);
    /** A thing from the set, with its light in it. Move it with matrix. */
    const thing = (name: string, l: Look = {}) => {
      const about = kit.list.things.find((t) => t.name === name)!, g = open(kit.body.get(name)!), c = l.code ?? {}, skin = !!about.skin, lit = !!about.lit, many = l.copies;
      const uniforms = { ...u, uTile: val(new THREE.Vector2(...about.tile)), uTint: val(new V3(...(l.tint ?? about.tint))), uRough: val(l.rough ?? about.rough), uMetal: val(l.metal ?? about.metal), uGain: val(l.gain ?? 1), ...(skin ? { tSkin: val(tex(about.skin!)), tSkinN: val(tex(about.skin! + "_n")) } : {}), ...(lit ? { tLit: val(tex(about.lit!, "no")) } : {}), ...l.uniforms };
      const vert = `${many ? "#define modelMatrix instanceMatrix\n" : ""}attribute vec4 aA; ${c.vert ?? ""} uniform float uFlip; varying vec3 vP, vN, vL, vO; varying vec2 vU; varying float vI; void main() { vec3 q = position, m = normal; vO = position; vL = aA.rgb * aA.rgb * 4.0; vU = uv; vI = ${many ? "float(gl_InstanceID)" : "0.0"}; ${c.bend ?? ""} vec4 p = modelMatrix * vec4(q, 1.0); p.y *= uFlip; vP = p.xyz; vN = mat3(modelMatrix) * m; vN.y *= uFlip; gl_Position = projectionMatrix * viewMatrix * p; }`;
      const frag = `varying vec3 vP, vN, vL, vO; varying vec2 vU; varying float vI; ${skin ? "uniform sampler2D tSkin, tSkinN;" : ""} ${lit ? "uniform sampler2D tLit;" : ""} uniform vec3 uTint; uniform vec2 uTile; uniform float uRough, uMetal, uGain, uFlip; ${AIR}${BUMP}${c.head ?? ""}
        void main() { vec3 toEye = uEye - vP; float far = length(toEye); vec3 v = toEye / far, n = normalize(vN), g; if (dot(n, v) < 0.0) n = -n; g = n; vec2 q = vec2(vU.x, -vU.y) * uTile; vec3 a = vec3(1.0), l = ${lit ? "texture2D(tLit, vec2(vU.x, 1.0 - vU.y)).rgb; l = l * l * 4.0" : "vL"}; float r = uRough;
          ${skin ? "vec4 k = texture2D(tSkin, q); vec3 m = texture2D(tSkinN, q).rgb; a = k.rgb * k.rgb; n = bump(n, vP, q, m.xy * 2.0 - 1.0, 1.0); r = m.z * uRough;" : ""} a *= uTint; ${c.spot ?? ""}
          l *= uGain; r = clamp(r, 0.06, 1.0); float lum = dot(l, vec3(0.3, 0.6, 0.1)), sunny = smoothstep(0.5, 1.5, lum), open_ = clamp(lum * 1.3, 0.0, 1.0), nv = max(dot(n, v), 0.0);
          vec3 c = a * l * (1.0 - uMetal); c *= clamp(1.0 + (dot(n, uSun) - dot(g, uSun)) * mix(0.35, 0.8, sunny), 0.2, 2.0);
          vec3 f0 = mix(vec3(0.04), a, uMetal), f = f0 + (1.0 - f0) * pow(1.0 - nv, 5.0) * (1.0 - r * 0.8); c += mirror(reflect(-v, n), r) * f * mix(open_, 1.0, 0.12) * (1.0 - r * 0.45 * (1.0 - uMetal)); c += uSunC * shine(n, v, uSun, max(r, 0.12)) * f * 6.0 * sunny;
          ${c.last ?? ""} c = fog(c, far); gl_FragColor = show(c); if (uFlip < 0.0) { float z = FLOOR * fresnel(abs(v.y), 0.06) * exp(vP.y * 0.05); gl_FragColor = vec4(gl_FragColor.rgb * z, z); } }`.replace("FLOOR", (l.mirror ?? 0).toFixed(3));
      const make = (flip: number, o: Partial<THREE.ShaderMaterialParameters>) => { const m = mat(vert, frag, { ...uniforms, uFlip: val(flip) }, { side: l.both ? THREE.DoubleSide : THREE.FrontSide, ...l.o, ...o }); if (!many) return new THREE.Mesh(g, m); const i = new THREE.InstancedMesh(g, m, many.length); many.forEach((x, j) => i.setMatrixAt(j, x)); return i; };
      const mesh = put(make(1, {})); if (about.home && !many) mesh.matrix.fromArray(about.home); if (l.mirror) { const b = put(make(-1, { ...over, transparent: false, side: THREE.BackSide, depthFunc: THREE.GreaterDepth }), 1); b.matrix = mesh.matrix; mesh.userData.twin = b; }
      return Object.assign(mesh, { u: uniforms as Record<string, THREE.IUniform> });
    };
    /** A soft dark spot on the floor under something that moves. Set its matrix, uK is how dark. */
    const blot = (w: number, d: number, k = 0.6) => { const uK = val(k); return Object.assign(put(new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat(PLAIN, "varying vec2 vU; uniform float uK; void main() { float l = length(vU * 2.0 - 1.0), a = uK * pow(max(0.0, 1.0 - l), 1.6) * (1.0 - uFade); gl_FragColor = vec4(0.0, 0.0, 0.0, a); }", { uK }, { ...over, polygonOffset: true, polygonOffsetFactor: -2 })), 2), { uK }); };
    /** Many small things in the air: sparks, steam, snow, crumbs. `at` gives p (place), z (size), and may set way (stretched along it) and b (brightness) from r, four random numbers a piece, and s (the time given in uGo). `paint` gives c and w (how solid) from q, -1 to 1 across the piece. */
    const swarm = (count: number, at: string, paint: string, o: { uniforms?: Record<string, THREE.IUniform>; glow?: boolean; order?: number } = {}) => {
      const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = rnd(i + 1, 7); g.setIndex(quad.index); g.setAttribute("position", quad.attributes.position); g.setAttribute("aR", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count; const uGo = val(0), names = Object.entries(o.uniforms ?? {}).map(([k, v]) => `uniform ${typeof v.value === "number" ? "float" : v.value instanceof THREE.Vector4 ? "vec4" : v.value instanceof THREE.Texture ? "sampler2D" : v.value instanceof THREE.Matrix4 ? "mat4" : "vec3"} ${k};`).join(" ");
      return Object.assign(put(new THREE.Mesh(g, mat(`attribute vec4 aR; uniform float uGo; ${names} varying vec2 vQ; varying vec4 vR; varying float vB; varying vec3 vP; float h1(float x) { return fract(sin(x * 91.7) * 4375.5); } void main() { vec4 r = aR; float s = uGo, z = 1.0, b = 1.0; vec3 p = vec3(0.0), way = vec3(0.0); ${at} vQ = position.xy; vR = r; vB = b; vP = p; vec4 m = viewMatrix * vec4(p, 1.0); vec2 e = position.xy * z; if (dot(way, way) > 0.0) { vec2 y = (viewMatrix * vec4(way, 0.0)).xy; float k = length(y); vec2 i = k > 0.0 ? y / k : vec2(0.0, 1.0); e = i * position.y * (z + k) + vec2(i.y, -i.x) * position.x * z; } m.xy += e; gl_Position = projectionMatrix * m; if (b <= 0.0 || z <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
        `varying vec2 vQ; varying vec4 vR; varying float vB; varying vec3 vP; uniform float uGo; ${names} ${AIR} void main() { vec2 q = vQ; vec4 r = vR; vec3 c = vec3(1.0); float w = smoothstep(1.0, 0.0, length(q)), b = vB; ${paint} w *= 1.0 - uFade; vec3 t = show(c).rgb; gl_FragColor = vec4(t * w, ${o.glow ? "0.0" : "w"}); }`, { ...u, uGo, ...o.uniforms }, over)), o.order ?? 12), { uGo });
    };
    return { scene, u, put, behind, thing, blot, swarm };
  };

  const aim = new V3(), ex = new V3(), ey = new V3();
  /** Puts the camera at a place on its way. A key is [scroll, x, y, z, looks at x, y, z, lens]. aside moves the picture away from the words. */
  const film = (keys: number[][], p: number, w: number, h: number, o: { sx?: number; sy?: number; sway?: number; aside?: number; drop?: number; wide?: number; near?: number; far?: number; roll?: number; time?: number } = {}) => {
    const v = (c: number) => along(keys, p, c), tall = w < h; eye.position.set(v(1), v(2), v(3)); aim.set(v(4), v(5), v(6)); eye.up.set(Math.sin(o.roll ?? 0), Math.cos(o.roll ?? 0), 0); eye.fov = Math.min(100, v(7) * (tall ? o.wide ?? 1.7 : 1)); eye.aspect = w / h; eye.near = o.near ?? 0.5; eye.far = o.far ?? 600; eye.lookAt(aim); eye.updateMatrix();
    ex.setFromMatrixColumn(eye.matrix, 0); ey.setFromMatrixColumn(eye.matrix, 1); eye.position.addScaledVector(ex, (o.sx ?? 0) * (o.sway ?? 0)).addScaledVector(ey, -(o.sy ?? 0) * (o.sway ?? 0) * 0.6); eye.lookAt(aim); eye.updateMatrixWorld(true); eye.updateProjectionMatrix();
    if (tall) eye.projectionMatrix.elements[9] += o.drop ?? (o.aside ?? 0) * 0.85; else eye.projectionMatrix.elements[8] -= o.aside ?? 0;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); one.uEye.value.copy(eye.position); one.uTime.value = o.time ?? 0; ray.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert();
  };
  /** Cuts from one place to the next through a colour. A cut is [scroll, before, after, r, g, b]. */
  const cuts = (list: number[][], p: number) => { let top = 0, c = list[0]; for (const k of list) { const f = p < k[0] ? part(p, k[0] - k[1], k[0] - 0.0005) : 1 - part(p, k[0], k[0] + k[2]); if (f > top) { top = f; c = k; } } one.uFade.value = top; one.uVeil.value.set(c[3], c[4], c[5]); };
  return { gl, eye, one, ray, all, tex, mat, place, film, cuts, quad, still };
}
export type Studio = ReturnType<typeof studio>;
/** What lib/film.ts gives to the page. */
export type Film = { scenes: THREE.Scene[]; textures: THREE.Texture[]; eye: THREE.PerspectiveCamera; draw: (p: number, time: number, w: number, h: number, sx: number, sy: number) => void };
