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
    g.setAttribute("aCut", new THREE.InterleavedBufferAttribute(n, 1, 3, true)); // 1 where a thread is cut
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
  const x = new THREE.InstancedInterleavedBuffer(new Uint8Array(kit.bin, s.x, s.n * s.w), s.w);
  split.reduce((at, n, i) => { g.setAttribute(`i${"ABC"[i]}`, new THREE.InterleavedBufferAttribute(x, n, at, true)); return at + n; }, 0);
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

/** Real metal for the heap: thread, and the light that reaches both ends of each piece. */
export function metal(color: string, rough: number, pitch: number, dark: THREE.IUniform<number>, instanced = true) {
  const m = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough });
  m.onBeforeCompile = (s) => {
    s.uniforms.uDark = dark; s.uniforms.uPitch = { value: pitch };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute float aCut; varying float vCut, vAo; varying vec3 vObj, vAxis; ${instanced ? `attribute vec3 iPos; attribute vec4 iTurn, iA, iB; ${turn}` : ""}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
      vObj = position; vCut = aCut; vAo = 1.0; vec3 ax = vec3(0.0, 1.0, 0.0);
      ${instanced ? `vec4 q = normalize(iTurn); vec2 d = normalize(position.xz + 1e-4); vec4 w = max(vec4(d.x, d.y, -d.x, -d.y), 0.0); w *= w;
      float up = clamp(position.y * 0.5 + 0.5, 0.0, 1.0); vAo = dot(mix(iB, iA, up), w); objectNormal = turn(q, objectNormal); ax = turn(q, ax);` : ""}
      vAxis = normalize(normalMatrix * ax);`)
      .replace("#include <begin_vertex>", instanced ? "vec3 transformed = turn(normalize(iTurn), position) + iPos;" : "#include <begin_vertex>");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform float uDark, uPitch; varying float vCut, vAo; varying vec3 vObj, vAxis; ${thread}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      float smooth1 = 1.0 - clamp(vCut, 0.0, 1.0); if (smooth1 > 0.5) { // turned rings and zinc bloom, so a flat head is never one plain grey
        float r1 = length(vObj.xz), end1 = smoothstep(0.93, 0.99, abs(dot(normal, normalize(vAxis)))), bloom = sin(vObj.x * 4.3 + 2.0 * sin(vObj.z * 3.1 + vObj.y)) * sin(vObj.z * 5.2 + 1.7 * sin(vObj.y * 2.9 + vObj.x));
        float h1 = end1 * (0.0032 * sin(r1 * 24.0) - 0.09 * r1 * r1) + 0.012 * bloom; vec3 at1 = -vViewPosition, sx = dFdx(at1), sy = dFdy(at1), r2 = cross(sy, normal), r3 = cross(normal, sx); float det1 = dot(sx, r2);
        normal = normalize(abs(det1) * normal - sign(det1) * (dFdx(h1) * r2 + dFdy(h1) * r3)); roughnessFactor = clamp(roughnessFactor * (1.0 + 0.3 * bloom), 0.05, 1.0); diffuseColor.rgb *= 0.9 + 0.1 * bloom; }
      float deep = 1.0; normal = cutThread(normal, normalize(vAxis), vObj, vCut, uPitch, deep);`)
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>
      float ao = (0.05 + 0.95 * pow(clamp(vAo, 0.0, 1.0), 0.75)) * deep * uDark; reflectedLight.indirectSpecular *= ao; reflectedLight.directSpecular *= min(1.0, ao * 1.3); reflectedLight.indirectDiffuse *= ao;`);
  };
  m.customProgramCacheKey = () => `metal${instanced}`;
  return m;
}

/** The river at night, seen in any direction. Straight ahead it is the photo as it was taken; to the sides it goes on. */
const river = /* glsl */ `
  uniform sampler2D tRiver, tBridge; uniform float uShow, uTime;
  vec3 night(vec3 d){
    float th = atan(d.x, -d.z), flat2 = length(d.xz), c = max(cos(th), 0.8386), a = abs(th) < 0.5761 ? d.x / max(-d.z, 1e-4) : sign(th) * (0.6497 + (abs(th) - 0.5761) * 1.4221);
    vec2 p = vec2(640.0 + 985.0 * a, 293.0 - 985.0 * d.y / (flat2 * c));
    float wet = smoothstep(462.0, 500.0, p.y); p.x += wet * sin(p.y * 0.55 + uTime * 1.7 + sin(p.x * 0.03) * 2.0) * 0.9;
    vec2 uv = vec2((p.x + 260.0) / 2160.0, 1.0 - p.y / 586.5);
    vec3 col = mix(texture2D(tRiver, uv).rgb, texture2DLodEXT(tRiver, vec2(uv.x, clamp(uv.y, 0.03, 0.97)), 5.0).rgb, max(smoothstep(0.93, 1.0, uv.y), smoothstep(0.05, 0.0, uv.y)));
    float from = abs(p.x - 745.0) / 760.0, on = smoothstep(from, from + 0.12, uShow * 1.14);
    vec2 b = vec2(p.x / 1280.0, uv.y);
    vec3 full = texture2D(tBridge, clamp(b, 0.001, 0.999)).rgb;
    return mix(col, full, on * step(0.001, b.x) * step(b.x, 0.999) * smoothstep(1.0, 0.985, b.y) * smoothstep(0.0, 0.03, b.y)) * (1.0 + 0.5 * on * (1.0 - smoothstep(from + 0.12, from + 0.4, uShow * 1.14)) * step(0.12, full.g));
  }`.replaceAll("texture2DLodEXT", "textureLod");

export type Night = { tRiver: THREE.IUniform; tBridge: THREE.IUniform; uShow: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uStorm: THREE.IUniform<number>; uBuild: THREE.IUniform<number>; uEye: THREE.IUniform<THREE.Vector3>; uSize: THREE.IUniform<THREE.Vector2>; uLens: THREE.IUniform<number> };

export function dome(u: Night) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vD; ${river}\nvoid main(){ gl_FragColor = vec4(night(normalize(vD)), 1.0);\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -1; m.frustumCulled = false;
  return m;
}

/** The bottom of the cross in the screw head: a window to the river. */
export const windowTo = (u: Night) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
  vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec2 uSize; uniform float uLens; ${river}\nvoid main(){ vec2 n = gl_FragCoord.xy / uSize * 2.0 - 1.0; gl_FragColor = vec4(night(normalize(vec3(n.x * uLens * uSize.x / uSize.y, n.y * uLens, -1.0))), 1.0);\n#include <colorspace_fragment>\n}` });

/** A stone pier of the bridge, cut from the photo and stood at its own distance. */
export function pier(map: THREE.Texture, box: number[], far: number) {
  const at = (x: number, y: number) => [((x - 640) / 985) * far, ((293 - y) / 985) * far, -far], [x0, x1, y0, y1] = box, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...at(x0, y0), ...at(x1, y0), ...at(x1, y1), ...at(x0, y1)], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false })); m.renderOrder = 0;
  return m;
}

const steel = /* glsl */ `
  uniform vec3 uEye; uniform float uShow; varying vec3 vN, vW, vObj, vAxis, vCol; varying float vCut, vSet, vS; ${thread}
  void main(){
    float deep = 1.0; vec3 n = cutThread(normalize(vN), normalize(vAxis), vObj, vCut, 0.32, deep), e = normalize(vW - uEye), r = reflect(e, n);
    float up = r.y, town = exp(-pow((up + 0.02) * 6.0, 2.0)) * (0.55 + 0.45 * sin(atan(r.x, r.z) * 23.0) * sin(atan(r.x, r.z) * 9.0 + 1.0));
    vec3 sky = mix(vec3(0.012, 0.016, 0.028), vec3(0.07, 0.13, 0.27), smoothstep(-0.1, 0.8, up)) + vec3(1.0, 0.66, 0.26) * town * 1.0 + vec3(0.62, 0.7, 0.82) * smoothstep(0.55, 0.62, up) * smoothstep(0.8, 0.72, up) * 0.5 + vec3(0.75, 0.9, 1.0) * pow(max(dot(r, normalize(vec3(0.36, 0.45, -0.4))), 0.0), 26.0) * 2.2 + vec3(0.12, 0.2, 0.22) * smoothstep(0.1, -0.7, up) * 0.45;
    vec3 col = sky * (0.82 + 0.5 * pow(1.0 - abs(dot(n, e)), 4.0)) * deep;
    col = mix(col, vCol * (0.65 + 0.5 * max(dot(n, -e), 0.0)) * deep + col * 0.35, vSet * 0.72);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

/** Thousands of screws, nuts and washers: they come from behind us, circle over the river, and each finds its place. */
export function swarm(kit: Kit, u: Night) {
  const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: steel, vertexShader: /* glsl */ `
    attribute float aCut; attribute vec3 iPos; attribute vec4 iTurn, iA, iB; uniform float uStorm, uBuild, uShow, uTime;
    varying vec3 vN, vW, vObj, vAxis, vCol; varying float vCut, vSet, vS; ${turn}
    vec4 mul(vec4 a, vec4 b){ return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
    void main(){
      float s1 = iB.x, s2 = iB.w, s3 = fract(s1 * 7.31 + s2 * 3.77), s4 = fract(s1 * 13.7 + s2 * 5.1), order = iA.w;
      float come = smoothstep(0.0, 1.0, clamp(uStorm * 1.7 - s3 * 0.7, 0.0, 1.0)), t = clamp((uBuild * 1.36 - order) / 0.36, 0.0, 1.0), go = t * t * (3.0 - 2.0 * t);
      float an = s1 * 6.2831853 + uTime * (0.10 + 0.1 * s4) + uStorm * (2.4 + 1.6 * s2) + s3 * 2.0, rad = 16.0 + 46.0 * s2;
      vec3 from = vec3((s1 - 0.5) * 34.0, -6.0 + 22.0 * s4, 14.0 + 40.0 * s3), ring = vec3(4.0 + cos(an) * rad, -4.0 + s4 * 34.0 + sin(an * 2.0) * 3.0, -104.0 + sin(an) * rad * 0.9);
      vec3 p = mix(mix(from, ring, come), iPos, go); p.y += sin(go * 3.14159) * (4.0 + 10.0 * s4);
      float spin = (1.0 - go) * (6.0 + 14.0 * s1) + (1.0 - go) * uTime * (0.4 + s2); vec3 ax = normalize(vec3(s1 - 0.5, s2 - 0.5, s4 - 0.5) + 1e-3);
      vec4 q = normalize(mul(vec4(ax * sin(spin * 0.5), cos(spin * 0.5)), normalize(iTurn)));
      float px = 640.0 - 985.0 * iPos.x / iPos.z, from2 = abs(px - 745.0) / 760.0, gone = smoothstep(from2 + 0.02, from2 + 0.14, uShow * 1.14);
      float size = iB.y * 2.55 * 0.56 * mix(0.62 + 0.5 * s4, 1.0, go) * (1.0 - gone);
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

/** The bench, cut open along the screw: chipboard on top, a pine beam below. */
export function bench(chip: THREE.Texture, pine: THREE.Texture, shade: THREE.Texture, u: Record<string, THREE.IUniform>) {
  const mat = (front: boolean, beam: boolean) => new THREE.ShaderMaterial({ uniforms: { ...u, tWood: { value: beam ? pine : chip }, tChip: { value: chip }, tShade: { value: shade } }, defines: { FRONT: front ? 1 : 0, BEAM: beam ? 1 : 0 },
    vertexShader: "varying vec3 vP, vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `
      uniform sampler2D tWood, tShade; uniform float uDeep, uGap, uDark; varying vec3 vP, vW;
      void main(){
        vec3 c; float x = vW.x, y = vW.y;
        #if FRONT == 1
          float hy = y + uDeep - 6.0, body = hy > -0.05 ? 0.5 : mix(0.5, 0.16, clamp((-0.05 - hy) / 0.3, 0.0, 1.0)); if (abs(x) < body - 0.02 && hy > -5.0) discard;
        #else
          if (length(vW.xz) < 0.5 * clamp((uDeep - 5.68) / 0.27, 0.0, 1.0) - 0.012) discard;
        #endif
        #if FRONT == 1
          float in1 = smoothstep(-uDeep - 0.25, -uDeep + 0.5, y), near = exp(-abs(x) / 0.34) * in1, r = abs(x);
          vec2 q = vec2(x, y - near * 0.16); // the fibres are pushed down along the thread
          #if BEAM == 1
            vec2 g = vec2(q.x / 34.0 + 0.27, (q.y + 7.6) / 6.4), t = 1.3 / vec2(textureSize(tWood, 0)); // four soft samples, then fine fibres, so it holds up right beside the screw
            c = 0.25 * (texture2D(tWood, g + t).rgb + texture2D(tWood, g - t).rgb + texture2D(tWood, g + vec2(t.x, -t.y)).rgb + texture2D(tWood, g + vec2(-t.x, t.y)).rgb) * vec3(1.62, 1.62, 1.38);
            c *= 0.62 + 0.38 * texture2D(tWood, vec2(q.x / 5.0, q.y / 0.9)).g / 0.5; c *= 0.9 + 0.1 * texture2D(tWood, vec2(q.x / 1.7 + 0.4, q.y / 0.31)).g / 0.5; c = pow(c, vec3(1.25)) * 1.25;
            c *= 1.0 - 0.75 * exp(-max(0.0, -1.8 - uGap - y) * 7.0) * step(0.001, uGap + 0.02);
          #else
            c = texture2D(tWood, q.yx * vec2(0.15, 0.085) + 0.31).rgb; vec3 fine = texture2D(tWood, q * vec2(0.27, 0.34)).rgb; float mid = smoothstep(0.0, 0.5, -y) * smoothstep(1.8, 1.35, -y);
            c = mix(fine * 1.06, c * 0.86, mid); c *= 1.0 - 0.35 * exp(-(y + 1.8) * 8.0);
          #endif
          float hole = smoothstep(-uDeep + 0.02, -uDeep + 0.5, y); // light cannot get in beside the screw
          c *= 1.0 - 0.72 * hole * exp(-max(0.0, r - 0.2) * 9.0); c *= 1.0 - 0.5 * hole * smoothstep(0.0, 0.12, -x) * smoothstep(0.75, 0.24, -x);
          c *= 0.93 - 0.05 * y / 7.0;
          c *= 0.9 * mix(0.45 + 0.55 * exp(-(x * x) / 160.0), 0.26 + 0.74 * exp(-(x * x) / 9.0), uDark);
        #else
          vec2 s = vec2((x + 30.0) / 74.0, 1.0 + vW.z / 46.0); float l = texture2D(tShade, vec2(s.x, s.y)).r; l = mix(l, 1.0, max(smoothstep(0.96, 1.0, s.x), smoothstep(0.04, 0.0, s.x)));
          c = texture2D(tWood, vW.xz * 0.072).rgb * (0.1 + 0.9 * pow(l, 0.8));
          float r = length(vW.xz * vec2(1.0, 1.0)), stand = 1.0 - smoothstep(0.0, 0.5, uDeep); c *= 1.0 - 0.6 * exp(-r * 3.2) * (0.4 + 0.6 * stand);
          vec2 sh = vec2(x * 0.86 + vW.z * -0.51, x * 0.51 + vW.z * 0.86); float len = (6.0 - uDeep) * 1.05; c *= 1.0 - 0.55 * smoothstep(0.42, 0.1, abs(sh.y + 0.0)) * smoothstep(0.1, -0.2, sh.x) * smoothstep(-len - 0.5, -len + 0.3, sh.x);
          vec2 far = (vW.xz - vec2(3.0, -6.0)) / vec2(17.0, 13.0); c *= mix(0.3, 0.92, exp(-dot(far, far) * 0.8)) * mix(1.0, 0.45, uDark);
        #endif
        c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 0.76) * vec3(1.07, 1.02, 1.0); gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const X = 46, Z = 46, plane = (p: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const all = new THREE.Group(), beam = new THREE.Group();
  all.add(new THREE.Mesh(plane([-X, 0, 0, X, 0, 0, X, 0, -Z, -X, 0, -Z]), mat(false, false)), new THREE.Mesh(plane([-X, -1.8, 0, X, -1.8, 0, X, 0, 0, -X, 0, 0]), mat(true, false)));
  beam.add(new THREE.Mesh(plane([-X, -8, 0, X, -8, 0, X, -1.8, 0, -X, -1.8, 0]), mat(true, true)));
  const slit = new THREE.Mesh(plane([-X, -2.4, -0.2, X, -2.4, -0.2, X, -1.7, -0.2, -X, -1.7, -0.2]), new THREE.MeshBasicMaterial({ color: "#120c07" })); all.add(beam, slit);
  return { all, beam };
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
