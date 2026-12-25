import * as THREE from "three";

type Shape = { v: number; i: number; lo: number[]; hi: number[]; c: number[]; p: number; n: number; x: number };
type Spots = { n: number; lo: number[]; hi: number[]; w: number; p: number; q: number; x: number };
export type Kit = { geo: Record<string, THREE.BufferGeometry>; at: Record<string, Spots>; bin: ArrayBuffer };

/** Reads every shape and every place from one file. 1 = 1 cm, y along the screw, head up. */
export async function load(): Promise<Kit> {
  const [meta, bin] = await Promise.all([fetch("/set/set.json").then((r) => r.json()), fetch("/set/set.bin").then((r) => r.arrayBuffer())]);
  const geo: Kit["geo"] = {};
  for (const [name, s] of Object.entries(meta.geo as Record<string, Shape>)) {
    const g = new THREE.BufferGeometry(), q = new Uint16Array(bin, s.p, s.v * 3), pos = new Float32Array(s.v * 3);
    for (let i = 0; i < q.length; i++) pos[i] = s.lo[i % 3] + (q[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
    const n = new THREE.InterleavedBuffer(new Int8Array(bin, s.n, s.v * 4), 4);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(n, 3, 0, true));
    g.setAttribute("aCut", new THREE.InterleavedBufferAttribute(n, 1, 3, true)); // how open it is to the light, or 1 where a thread is cut
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, s.x, s.i), 1));
    g.computeBoundingSphere();
    geo[name] = g;
  }
  return { geo, at: meta.inst, bin };
}

/** The same shape in many places, each with its own bytes (light, colour, order). */
export function many(kit: Kit, name: string, split: number[]) {
  const s = kit.at[name], base = kit.geo[name], g = new THREE.InstancedBufferGeometry(), p = new Float32Array(s.n * 3), q = new Uint16Array(kit.bin, s.p, s.n * 3);
  for (let i = 0; i < q.length; i++) p[i] = s.lo[i % 3] + (q[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
  g.index = base.index; for (const k of ["position", "normal", "aCut"]) g.setAttribute(k, base.getAttribute(k));
  g.setAttribute("iPos", new THREE.InstancedBufferAttribute(p, 3));
  g.setAttribute("iTurn", new THREE.InstancedBufferAttribute(new Int16Array(kit.bin, s.q, s.n * 4), 4, true));
  if (s.w) {
    const x = new THREE.InstancedInterleavedBuffer(new Uint8Array(kit.bin, s.x, s.n * s.w), s.w);
    split.reduce((at, n, i) => { g.setAttribute(`i${"ABC"[i]}`, new THREE.InterleavedBufferAttribute(x, n, at, true)); return at + n; }, 0);
  }
  g.instanceCount = s.n;
  return g;
}

const turn = "vec3 turn(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }";
const thread = /* glsl */ `
  // a cut thread, drawn as light: the two flanks lean up and down the screw
  vec3 cutThread(vec3 n, vec3 axis, vec3 o, float cut, float pitch, inout float deep){
    float ph = o.y / pitch - atan(-o.z, o.x) / 6.2831853, w = clamp(length(vec2(dFdx(o.y), dFdy(o.y))) / pitch * 1.6, 0.0, 1.0), f = fract(ph) - 0.5;
    float on = cut * (1.0 - smoothstep(0.25, 0.7, w)), s = smoothstep(-0.5, -0.42, f) * 2.0 - 1.0; s = f < 0.0 ? s : 1.0 - 2.0 * smoothstep(0.0, 0.08, f);
    deep = mix(1.0, 0.62 + 0.76 * (0.5 - abs(f)), on) * mix(1.0, 0.82, cut);
    return normalize(n + axis * s * 0.8 * on);
  }`;

/** One place along the scroll, with the finished picture from there. */
export type View = { at: number; m: THREE.Matrix4; cam: THREE.PerspectiveCamera; map: THREE.Texture; far: THREE.DepthTexture };
const NEAR = 0.05, FAR = 300;

/**
 * The bench and the heap. The light was worked out beforehand, as pictures from places along the scroll.
 * Here the two nearest pictures are laid over the real shapes, each only where that place could see, and mixed.
 */
export function workshop(gl: THREE.WebGLRenderer, kit: Kit, spots: { at: number; cam: THREE.PerspectiveCamera; map: THREE.Texture }[]) {
  const all = new THREE.Group(), size = [1024, Math.round(1024 / spots[0].cam.aspect)];
  const u = { tA: { value: null as THREE.Texture | null }, tB: { value: null as THREE.Texture | null }, dA: { value: null as THREE.Texture | null }, dB: { value: null as THREE.Texture | null }, mA: { value: new THREE.Matrix4() }, mB: { value: new THREE.Matrix4() }, uMix: { value: 0 }, uSunk: { value: 0 } };
  const place = (many: boolean) => `varying vec3 vW; ${many ? `attribute vec3 iPos; attribute vec4 iTurn; ${turn}` : ""} void main(){ vW = ${many ? "turn(normalize(iTurn), position) + iPos" : "position"}; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`;
  const paint = (many: boolean) => new THREE.ShaderMaterial({ uniforms: u, defines: { STEP: "0.0032", SHAPE: spots[0].cam.aspect.toFixed(3) }, side: many ? THREE.FrontSide : THREE.DoubleSide, vertexShader: place(many), fragmentShader: /* glsl */ `
    uniform sampler2D tA, tB, dA, dB; uniform mat4 mA, mB; uniform float uMix, uSunk; varying vec3 vW;
    float seen(mat4 m, sampler2D d, out vec2 uv){
      vec4 c = m * vec4(vW, 1.0); uv = c.xy / c.w * 0.5 + 0.5; vec2 e = min(uv, 1.0 - uv); float near1 = min(texture2D(d, uv).r, min(min(texture2D(d, uv + vec2(STEP, 0.0)).r, texture2D(d, uv - vec2(STEP, 0.0)).r), min(texture2D(d, uv + vec2(0.0, STEP * SHAPE)).r, texture2D(d, uv - vec2(0.0, STEP * SHAPE)).r))), far = ${(NEAR * FAR).toFixed(1)} / (${FAR.toFixed(1)} - near1 * ${(FAR - NEAR).toFixed(2)}); // a little wider than the shape, for soft edges
      return step(0.0, c.w) * (0.0004 + smoothstep(-0.002, 0.012, min(e.x, e.y)) * (0.002 + 1.0 - smoothstep(1.0, 2.6, (c.w - far) / (0.1 + 0.012 * c.w + min(0.12 * c.w, STEP * SHAPE * 1.3 * length(vec2(dFdx(c.w), dFdy(c.w))) / max(length(vec2(dFdx(uv.y), dFdy(uv.y))), 1e-6))))));
    }
    void main(){
      if (vW.y > -0.22 && length(vW.xz) < min(0.48, 0.5 + vW.y * 0.9) * uSunk) discard; // where the head has gone in
      vec2 a, b; float x = seen(mA, dA, a) * (1.0 - uMix), y = seen(mB, dB, b) * uMix;
      vec3 p1 = texture2D(tA, a).rgb, p2 = texture2D(tB, b).rgb;
      gl_FragColor = vec4(mix(vW.y < -0.15 ? mix(textureLod(tA, 1.0 - abs(1.0 - mod(a, 2.0)), 0.5).rgb, textureLod(tB, 1.0 - abs(1.0 - mod(b, 2.0)), 0.5).rgb, uMix) : mix(mix(p1, p2, uMix), min(p1, p2) * (length(vW) > 99.0 ? 1.0 : 0.6), smoothstep(0.0, 0.4, min(uMix, 1.0 - uMix))), (p1 * x + p2 * y) / max(x + y, 1e-6), smoothstep(0.004, 0.06, x + y)), 1.0); // seen from neither place: a dark gap, or plain wood on the boards. Standing where a picture was taken, that picture is right everywhere
      #include <colorspace_fragment>
    }` });
  const quad = (p: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const X = 60, E = 0.12, one = paint(false), lots = paint(true), solid: THREE.Mesh[] = [];
  for (const p of [[-X, 0, -E, X, 0, -E, X, 0, -46, -X, 0, -46], [-X, -E, 0, X, -E, 0, X, 0, -E, -X, 0, -E], [-X, -9, 0, X, -9, 0, X, -E, 0, -X, -E, 0]]) solid.push(new THREE.Mesh(quad(p), one));
  for (const k of ["b10", "b8", "n10", "w10", "chip", "long"]) solid.push(new THREE.Mesh(many(kit, k, []), lots));
  const room = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), one);
  for (const m of [...solid, room]) { m.frustumCulled = false; all.add(m); }

  // how far each place could see, drawn once
  const plain = [false, true].map((many) => new THREE.ShaderMaterial({ side: many ? THREE.FrontSide : THREE.DoubleSide, vertexShader: place(many), fragmentShader: "void main(){ gl_FragColor = vec4(1.0); }" })), shapes = new THREE.Scene();
  for (const m of solid) { const c = new THREE.Mesh(m.geometry, m.material === lots ? plain[1] : plain[0]); c.frustumCulled = false; shapes.add(c); }
  const views: View[] = spots.map((s) => {
    const far = new THREE.DepthTexture(size[0], size[1], THREE.UnsignedIntType), t = new THREE.WebGLRenderTarget(size[0], size[1], { depthTexture: far });
    far.minFilter = far.magFilter = THREE.NearestFilter; s.cam.near = NEAR; s.cam.far = FAR; s.cam.updateProjectionMatrix(); s.cam.updateMatrixWorld();
    gl.setRenderTarget(t); gl.clear(); gl.render(shapes, s.cam);
    return { ...s, far, m: new THREE.Matrix4().multiplyMatrices(s.cam.projectionMatrix, s.cam.matrixWorldInverse) };
  });
  gl.setRenderTarget(null);
  const show = (p: number, sunk = 0) => {
    u.uSunk.value = sunk;
    let i = 0; while (i < views.length - 2 && p > views[i + 1].at) i++;
    const a = views[i], b = views[i + 1], t = Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at)));
    u.tA.value = a.map; u.tB.value = b.map; u.dA.value = a.far; u.dB.value = b.far; u.mA.value = a.m; u.mB.value = b.m; u.uMix.value = t * t * (3 - 2 * t);
  };
  show(0);
  return { all, show };
}

/** The yellow zinc of the wood screw, live, in the same light as the pictures. */
export function zinc() {
  const m = new THREE.MeshStandardMaterial({ color: "#e9c67e", metalness: 1, roughness: 0.2 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aCut; varying float vOpen; varying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOpen = aCut; vObj = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vOpen; varying vec3 vObj;
      float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      uniform mat3 normalMatrix;
      vec3 slope(vec3 p){ // which way the noise climbs
        vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f);
        float a = h3(i), b = h3(i + vec3(1,0,0)), c = h3(i + vec3(0,1,0)), e = h3(i + vec3(1,1,0)), g = h3(i + vec3(0,0,1)), h = h3(i + vec3(1,0,1)), k = h3(i + vec3(0,1,1)), l = h3(i + vec3(1,1,1));
        float x0 = b - a, y0 = c - a, z0 = g - a, xy = a - b - c + e, yz = a - c - g + k, zx = a - b - g + h, xyz = -a + b + c - e + g - h - k + l;
        return d * (vec3(x0, y0, z0) + u.yzx * vec3(xy, yz, zx) + u.zxy * vec3(zx, xy, yz) + u.yzx * u.zxy * xyz); }`)
      .replace("#include <roughnessmap_fragment>", `float cloud = n3(vObj * 7.0) * 0.6 + n3(vObj * 17.0) * 0.4, grit = n3(vObj * 60.0), open1 = clamp(vOpen, 0.0, 1.0);
      float roughnessFactor = roughness * (0.72 + 0.75 * cloud) + 0.1 * grit * grit; // the plating is never quite even
      diffuseColor.rgb *= mix(vec3(1.02, 0.93, 0.92), vec3(0.95, 1.03, 1.04), smoothstep(0.3, 0.7, cloud));
      diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.0 + 1.25 * (1.0 - open1))); // deep in the thread the light has bounced off zinc before`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float near1 = 1.0 - smoothstep(0.004, 0.016, length(dFdx(vViewPosition))), ring = length(vObj.xz), flat1 = smoothstep(-0.03, -0.004, vObj.y);
        vec3 lean = slope(vObj * 38.0) * 0.045 + slope(vObj * vec3(150.0, 26.0, 150.0)) * vec3(0.02, 0.004, 0.02) * (1.0 - flat1); lean.xz += vObj.xz / max(ring, 1e-3) * sin(ring * 420.0 + 5.0 * n3(vObj * 9.0)) * 0.018 * flat1; // turned rings on the head
        normal = normalize(normal - normalMatrix * lean * near1); }`)
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>
      { vec3 off = reflect(-normalize(vViewPosition), normal); float lamp = smoothstep(0.3, 1.0, dot(off, normalize(vec3(-0.6, 0.62, 0.5)))), edge = smoothstep(0.55, 0.95, dot(off, normalize(vec3(0.9, 0.25, 0.3)))); // the lamp over the bench, seen in the metal
        reflectedLight.indirectSpecular += pow(diffuseColor.rgb, vec3(1.7)) * (vec3(1.0, 0.92, 0.8) * lamp * lamp * 0.62 + vec3(0.8, 0.9, 1.0) * edge * 0.2);
        float ao = mix(0.2, 1.0, open1); reflectedLight.indirectSpecular *= ao; reflectedLight.directSpecular *= ao; reflectedLight.indirectDiffuse *= ao; }`);
  };
  return m;
}

/** The river at dusk, seen in any direction. Straight ahead it is the photo as it was taken; to the sides it goes on. */
const river = /* glsl */ `
  uniform sampler2D tRiver, tBridge; uniform float uShow, uTime;
  vec3 night(vec3 d){
    float th = atan(d.x, -d.z), flat2 = length(d.xz), c = max(cos(th), 0.8386), a = abs(th) < 0.5761 ? d.x / max(-d.z, 1e-4) : sign(th) * (0.6497 + (abs(th) - 0.5761) * 1.4221);
    vec2 p = vec2(640.0 + 985.0 * a, 300.0 - 985.0 * d.y / (flat2 * c));
    float wet = smoothstep(436.0, 466.0, p.y); p.x += wet * sin(p.y * 0.55 + uTime * 1.7 + sin(p.x * 0.03) * 2.0) * 0.9;
    vec2 uv = vec2((p.x + 200.0) / 1900.0, 1.0 - p.y / 600.0);
    vec3 col = mix(texture2D(tRiver, uv).rgb, texture2DLodEXT(tRiver, vec2(uv.x, clamp(uv.y, 0.03, 0.97)), 7.5).rgb, max(smoothstep(0.93, 1.0, uv.y), smoothstep(0.05, 0.0, uv.y)));
    float from = abs(p.x - 770.0) / 780.0, on = smoothstep(from, from + 0.12, uShow * 1.14);
    vec2 b = vec2(p.x / 1280.0, uv.y);
    vec3 full = texture2D(tBridge, clamp(b, 0.001, 0.999)).rgb;
    return mix(col, full, on * step(0.001, b.x) * step(b.x, 0.999) * smoothstep(1.0, 0.985, b.y) * smoothstep(0.0, 0.03, b.y)) * (1.0 + 0.9 * on * (1.0 - smoothstep(from + 0.12, from + 0.4, uShow * 1.14)) * smoothstep(0.02, 0.14, distance(full, col)));
  }`.replaceAll("texture2DLodEXT", "textureLod");

export type Night = { tEnv: THREE.IUniform; tRiver: THREE.IUniform; tBridge: THREE.IUniform; uShow: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uStorm: THREE.IUniform<number>; uBuild: THREE.IUniform<number>; uEye: THREE.IUniform<THREE.Vector3>; uSize: THREE.IUniform<THREE.Vector2>; uLens: THREE.IUniform<number> };

export function dome(u: Night) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vD; ${river}\nvoid main(){ gl_FragColor = vec4(night(normalize(vD)), 1.0);\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -1; m.frustumCulled = false;
  return m;
}

/** The bottom of the star in the screw head: a window to the river. */
export const windowTo = (u: Night) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
  vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec2 uSize; uniform float uLens; ${river}\nvoid main(){ vec2 n = gl_FragCoord.xy / uSize * 2.0 - 1.0; gl_FragColor = vec4(night(normalize(vec3(n.x * uLens * uSize.x / uSize.y, n.y * uLens, -1.0))), 1.0);\n#include <colorspace_fragment>\n}` });

/** A stone pier of the bridge, cut from the photo and stood at its own distance. */
export function pier(map: THREE.Texture, box: number[], far: number) {
  const at = (x: number, y: number) => [((x - 640) / 985) * far, ((300 - y) / 985) * far, -far], [x0, x1, y0, y1] = box, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...at(x0, y0), ...at(x1, y0), ...at(x1, y1), ...at(x0, y1)], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false })); m.renderOrder = 0;
  return m;
}

const steel = /* glsl */ `
  uniform vec3 uEye; uniform float uShow; uniform sampler2D tEnv; varying vec3 vN, vW, vObj, vAxis, vCol; varying float vCut, vSet, vS; ${thread}
  void main(){
    float deep = 1.0; vec3 n = cutThread(normalize(vN), normalize(vAxis), vObj, vCut, 0.21, deep), e = normalize(vW - uEye), r = reflect(e, n);
    vec2 at = vec2(atan(r.x, -r.z) / 6.2831853 + 0.5, asin(clamp(r.y, -1.0, 1.0)) / 3.14159265 + 0.5); // the evening itself, on brushed steel
    float face = abs(dot(n, e)), rim = pow(1.0 - face, 5.0), low = max(dot(r, normalize(vec3(0.12, -0.02, -1.0))), 0.0);
    vec3 sky = textureLod(tEnv, at, 1.0).rgb; sky = pow(sky, vec3(1.35)) * 1.7; sky = mix(vec3(dot(sky, vec3(0.3, 0.55, 0.15))), sky, 0.62);
    sky *= 0.55 + 0.45 * smoothstep(-0.25, 0.25, r.y); sky += vec3(2.6, 1.05, 0.42) * (pow(low, 30.0) + pow(low, 6.0) * 0.12) + vec3(0.95, 1.0, 1.15) * smoothstep(0.86, 0.97, dot(r, normalize(vec3(-0.5, 0.75, 0.35)))) * 0.75;
    vec3 col = sky * mix(vec3(0.56, 0.55, 0.53), vec3(1.0), rim) * deep;
    col = mix(col, vCol * (0.6 + 0.5 * face) * deep + col * 0.5, vSet * 0.55);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

/** Thousands of screws, nuts and washers: they come from behind us, circle over the river, and each finds its place. */
export function swarm(kit: Kit, u: Night) {
  const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: steel, vertexShader: /* glsl */ `
    attribute float aCut; attribute vec3 iPos; attribute vec4 iTurn, iA, iB; uniform vec3 uEye; uniform float uStorm, uBuild, uShow, uTime;
    varying vec3 vN, vW, vObj, vAxis, vCol; varying float vCut, vSet, vS; ${turn}
    vec4 mul(vec4 a, vec4 b){ return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
    void main(){
      float s1 = iB.x, s2 = iB.w, s3 = fract(s1 * 7.31 + s2 * 3.77), s4 = fract(s1 * 13.7 + s2 * 5.1), order = iA.w;
      float come = smoothstep(0.0, 1.0, clamp(uStorm * 1.7 - s3 * 0.7, 0.0, 1.0)), t = clamp((uBuild * 1.36 - order) / 0.36, 0.0, 1.0), go = t * t * (3.0 - 2.0 * t);
      float an = s1 * 6.2831853 + uTime * (0.10 + 0.1 * s4) + uStorm * (2.4 + 1.6 * s2) + s3 * 2.0, rad = 24.0 + 84.0 * s2;
      vec3 from = vec3((s1 - 0.5) * 44.0, -10.0 + 28.0 * s4, 16.0 + 50.0 * s3), ring = vec3(40.0 + cos(an) * rad, -26.0 + s4 * 62.0 + sin(an * 2.0) * 4.0, -150.0 + sin(an) * rad);
      vec3 p = mix(mix(from, ring, come), iPos, go); p.y += sin(go * 3.14159) * (4.0 + 10.0 * s4);
      float spin = (1.0 - go) * (6.0 + 14.0 * s1) + (1.0 - go) * uTime * (0.4 + s2); vec3 ax = normalize(vec3(s1 - 0.5, s2 - 0.5, s4 - 0.5) + 1e-3);
      vec4 q = normalize(mul(vec4(ax * sin(spin * 0.5), cos(spin * 0.5)), normalize(iTurn)));
      float px = 640.0 - 985.0 * iPos.x / iPos.z, from2 = abs(px - 770.0) / 780.0, gone = smoothstep(from2 + 0.02, from2 + 0.14, uShow * 1.14);
      float size = iB.y * 2.55 * 0.56 * mix(1.7 + 1.9 * s4 * s4, 1.0, go) * (1.0 - gone) * smoothstep(7.0, 30.0, distance(p, uEye));
      vObj = position; vCut = aCut; vCol = pow(iA.rgb, vec3(2.2)); vSet = smoothstep(0.8, 1.0, go); vS = 0.0;
      vN = turn(q, normal); vAxis = turn(q, vec3(0.0, 1.0, 0.0)); vec4 w = modelMatrix * vec4(p + turn(q, position) * size, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
    }` });
  const all = new THREE.Group();
  for (const k of ["tb", "tn", "tw"]) { const m = new THREE.Mesh(many(kit, k, [4, 4]), mat); m.frustumCulled = false; all.add(m); }
  return all;
}

/** The last bolt and its nut, in the same light. */
export function last(kit: Kit, u: Night) {
  const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: steel, vertexShader: /* glsl */ `
    attribute float aCut; varying vec3 vN, vW, vObj, vAxis, vCol; varying float vCut, vSet, vS;
    void main(){ vObj = position; vCut = 0.0; vCol = vec3(0.0); vSet = 0.0; vS = 0.0; mat3 m = mat3(modelMatrix); vN = normalize(m * normal); vAxis = normalize(m * vec3(0.0, 1.0, 0.0)); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }` });
  const all = new THREE.Group(), bolt = new THREE.Mesh(kit.geo.last, mat), nut = new THREE.Mesh(kit.geo.lastnut, mat); all.add(bolt, nut);
  return { all, nut };
}

/** The light of the workshop, for the shine on the metal. Kept as an ordinary picture: (value / 24) to the power of 1/4. */
export function shopLight(gl: THREE.WebGLRenderer, img: HTMLImageElement) {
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
