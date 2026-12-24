import * as THREE from "three";

/** Everything the journey is made of. 1 = 10 cm outside, 1 = 1 cm inside the parts. The sun of the photo stands behind the coil. */
const DAWN = 0.197; // the sun's direction in the photo, right of straight ahead
export const EYE = new THREE.Vector3(0, 13, 26); // where the photo of the field is taken from
export const SUN = new THREE.Vector3(Math.sin(DAWN), 0.27, -Math.cos(DAWN)).normalize();
export type U = Record<string, THREE.IUniform>;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const buffer = (pos: number[], nor: number[] | null, idx: number[] | null, more: Record<string, [number[], number]> = {}) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (idx) g.setIndex(idx);
  for (const [k, [v, n]] of Object.entries(more)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  if (nor) g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals();
  return g;
};

/* The coil: one long copper pipe. It comes out of the snow, turns seven times and ends open, towards the visitor. */
const R = 3.3, TURNS = 7, Y0 = 0.95, Y1 = 9;
const way = (() => {
  const p = [[R, -0.9, -6.4], [R, 0.1, -3.8], [R, 0.72, -1.7]].map((a) => new THREE.Vector3(...(a as [number, number, number])));
  for (let i = 0; i <= TURNS * 28; i++) { const f = (i / 28) * Math.PI * 2; p.push(new THREE.Vector3(R * Math.cos(f), lerp(Y0, Y1, i / (TURNS * 28)), R * Math.sin(f))); }
  for (const a of [[R, 9.1, 1.4], [R, 9.17, 2.8], [R, 9.2, 4.2], [R, 9.2, 5.4]]) p.push(new THREE.Vector3(...(a as [number, number, number])));
  const c = new THREE.CatmullRomCurve3(p, false, "centripetal"); c.arcLengthDivisions = 5000; return c;
})();
export const LONG = way.getLength();
const END = way.getPointAt(1), OUT = way.getTangentAt(1);
/** A place on the middle line of the pipe: 0 at the open end, more is deeper inside, less than 0 is in front of it. */
export function inside(d: number, to: THREE.Vector3) { return d <= 0 ? to.copy(END).addScaledVector(OUT, -d) : way.getPointAt(Math.max(0, 1 - d / LONG), to); }

function pipe(r: number, along: number, round: number, inner = false) {
  const pos: number[] = [], nor: number[] = [], at: number[] = [], idx: number[] = [], P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= along; i++) {
    way.getPointAt(i / along, P); way.getTangentAt(i / along, T);
    if (P.z < -3.35 || P.z > 3.35 || Math.abs(Math.hypot(P.x, P.z) - R) > 0.02) N.set(1, 0, 0); else N.set(P.x, 0, P.z);
    N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
    for (let j = 0; j <= round; j++) {
      const a = (j / round) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = inner ? -1 : 1, x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s;
      pos.push(P.x + x * r, P.y + y * r, P.z + z * r); nor.push(x * k, y * k, z * k); at.push((i / along) * LONG, j / round);
      if (i < along && j < round) { const q = i * (round + 1) + j, w = q + round + 1; if (inner) idx.push(q, w, q + 1, q + 1, w, w + 1); else idx.push(q, q + 1, w, q + 1, w + 1, w); }
    }
  }
  return buffer(pos, nor, idx, { aTube: [at, 2] });
}

const blots = "float dot2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float blot(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dot2(i), dot2(i + vec2(1, 0)), f.x), mix(dot2(i + vec2(0, 1)), dot2(i + vec2(1, 1)), f.x), f.y); }";

/** Copper that freezes over. The ice pictures hold when each point froze (red), how thick it is (green) and where it is solid (blue). */
function icyCopper(u: U, front: THREE.IUniform = u.uFront) {
  const m = new THREE.MeshStandardMaterial({ color: "#df7a45", metalness: 1, roughness: 0.24 });
  m.onBeforeCompile = (s) => {
    s.uniforms.tIce = u.tIce; s.uniforms.uFront = front;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aTube; varying vec2 vTube;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTube = aTube;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", /* glsl */ `#include <common>
      uniform sampler2D tIce; uniform float uFront; varying vec2 vTube; ${blots}
      vec3 frozen(vec2 uv, float since, float old){ vec4 i = texture2D(tIce, uv); float on = smoothstep(0.0, 0.05, since / 15.0 - i.r) * mix(smoothstep(0.2, 0.65, i.b), 1.0, old * old); return vec3(on, i.g, on * (0.35 + i.g)); }`)
      .replace("#include <normal_fragment_maps>", /* glsl */ `#include <normal_fragment_maps>
      vec2 uv1 = vec2(vTube.y, vTube.x / 2.85); float since = uFront - vTube.x, old = clamp(since / 34.0 - 0.25, 0.0, 1.0), e = 0.0022; vec3 ice = frozen(uv1, since, old);
      float drawn = blot(vec2(vTube.y * 90.0, vTube.x * 0.5)), smear = blot(vec2(vTube.y * 5.0, vTube.x * 0.7)) - 0.5;
      vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a1 = cross(sy, normal), b1 = cross(normal, sx); float det = dot(sx, a1); det = abs(det) < 1e-9 ? 1e-9 : det;
      vec3 alongS = (dFdx(vTube.x) * a1 + dFdy(vTube.x) * b1) / det, roundT = normalize(cross(normal, alongS) + 1e-6); if (dot(alongS, alongS) > 1e-6) alongS = normalize(alongS);
      float hS = frozen(uv1 + vec2(0.0, e), since, old).z - ice.z, hT = frozen(uv1 + vec2(e, 0.0), since, old).z - ice.z, sgn = gl_FrontFacing ? 1.0 : -1.0;
      normal = normalize(normal - (alongS * hS + roundT * hT * sgn) * 1.5 + roundT * (drawn - 0.5) * 0.045 * (1.0 - ice.x));
      diffuseColor.rgb = mix(diffuseColor.rgb * (0.94 + 0.3 * smear), vec3(0.76, 0.88, 0.97) * (0.55 + 0.62 * ice.y), ice.x * mix(0.9, 1.0, old));
      roughnessFactor = mix(roughnessFactor * (1.0 + 0.8 * smear), 0.45, ice.x); metalnessFactor = mix(1.0, 0.0, ice.x);`);
  };
  return m;
}
/** A straight piece of the same pipe, seen from inside. It lies along z. */
function straight(r: number, from: number, to: number, m: THREE.Material) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(to - from), 48, 40, true), uv = g.getAttribute("uv"), at: number[] = []; for (let i = 0; i < uv.count; i++) at.push((1 - uv.getY(i)) * Math.abs(to - from), uv.getX(i));
  g.setAttribute("aTube", new THREE.Float32BufferAttribute(at, 2)); g.rotateX(Math.PI / 2); g.translate(0, 0, (from + to) / 2); m.side = THREE.BackSide; return new THREE.Mesh(g, m);
}

/** Loose needles of frost that stand up on the pipe where it has been cold the longest. */
function needles(u: U, n = 9000) {
  const g = new THREE.InstancedBufferGeometry(), rnd = seeded(7), at = new Float32Array(n * 4), turn = new Float32Array(n * 4), P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  g.setAttribute("position", new THREE.Float32BufferAttribute([1, 0, 0, 0, 0, 0.35, -1, 0, 0, 0, 0, -0.35, 0, 1, 0], 3)); g.setIndex([0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]);
  for (let i = 0; i < n; i++) {
    const k = 0.03 + 0.95 * rnd(), a = rnd() * Math.PI * 2; way.getPointAt(k, P); way.getTangentAt(k, T);
    N.set(Math.abs(P.z) > 3.35 ? 1 : P.x, 0, Math.abs(P.z) > 3.35 ? 0 : P.z); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
    D.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); at.set([P.x + D.x * 0.45, P.y + D.y * 0.45, P.z + D.z * 0.45, k * LONG], i * 4);
    D.x += (rnd() - 0.5) * 1.1; D.y += (rnd() - 0.5) * 1.1; D.z += (rnd() - 0.5) * 1.1; D.normalize(); turn.set([D.x, D.y, D.z, 0.05 + 0.2 * rnd() ** 2.2], i * 4);
  }
  g.setAttribute("iAt", new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute("iTo", new THREE.InstancedBufferAttribute(turn, 4)); g.instanceCount = n;
  const m = new THREE.MeshStandardMaterial({ color: "#dcecf6", roughness: 0.35, metalness: 0, flatShading: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uFront = u.uFront;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 iAt, iTo; uniform float uFront;")
      .replace("#include <begin_vertex>", "float up = smoothstep(9.0, 46.0, uFront - iAt.w); vec3 sd = normalize(cross(iTo.xyz, vec3(0.31, 0.2, 0.93))), fw = cross(sd, iTo.xyz); vec3 transformed = iAt.xyz + (sd * position.x + fw * position.z) * iTo.w * 0.17 * up + iTo.xyz * position.y * iTo.w * up;");
  };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return mesh;
}

export function coil(u: U) {
  const all = new THREE.Group(), wall = icyCopper(u, { value: 900 }); // inside it has been cold for a long time, but only the crystals stay
  const tube = new THREE.Mesh(pipe(0.46, 1100, 20), icyCopper(u)), lining = new THREE.Mesh(pipe(0.37, 700, 16, true), wall), rim = new THREE.Mesh(new THREE.RingGeometry(0.37, 0.46, 40), new THREE.MeshStandardMaterial({ color: "#e59a70", metalness: 1, roughness: 0.3 }));
  rim.position.copy(END); rim.lookAt(END.clone().add(OUT)); all.add(tube, lining, rim, needles(u));
  return { all, tube };
}

/* The compressor: two spirals, one standing still, one circling. The gas between them is pushed to the middle. */
const A = 0.3183, THICK = 0.36, TALL = 2.2; export const ORBIT = Math.PI * A - THICK;
function spiral(from: number, to: number) {
  const n = 220, pos: number[] = [], idx: number[] = [], at = (t: number, off: number) => { const c = Math.cos(t), s = Math.sin(t), x = A * (c + t * s), z = A * (s - t * c); return [x + s * off, z - c * off]; };
  const strip = (f: (t: number) => number[][]) => { const b = pos.length / 3; for (let i = 0; i <= n; i++) for (const v of f(lerp(from, to, i / n))) pos.push(...v); for (let i = 0; i < n; i++) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } };
  const h = THICK / 2, e = 0.05;
  strip((t) => { const [x, z] = at(t, h); return [[x, 0, z], [x, TALL - e, z]]; }); strip((t) => { const [x, z] = at(t, -h); return [[x, TALL - e, z], [x, 0, z]]; });
  strip((t) => { const [x, z] = at(t, h), [a, b] = at(t, h - e); return [[x, TALL - e, z], [a, TALL, b]]; }); strip((t) => { const [x, z] = at(t, h - e), [a, b] = at(t, e - h); return [[x, TALL, z], [a, TALL, b]]; }); strip((t) => { const [x, z] = at(t, e - h), [a, b] = at(t, -h); return [[x, TALL, z], [a, TALL - e, b]]; });
  for (const t of [from, to]) { const b = pos.length / 3, [x, z] = at(t, h), [c, d] = at(t, -h); pos.push(x, 0, z, x, TALL, z, c, 0, d, c, TALL, d); if (t === from) idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); else idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  return buffer(pos, null, idx);
}
const heat = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float puff(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 warm(float t){ return t < 0.5 ? mix(vec3(0.05, 0.24, 0.42), vec3(0.62, 0.34, 0.42), t * 2.0) : mix(vec3(0.62, 0.34, 0.42), vec3(1.5, 0.42, 0.06), t * 2.0 - 1.0); }`;
/** Machined steel, lit from below by the gas: cold blue outside, hot orange in the middle. */
function steel(color: string, rough: number, u: U) {
  const m = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = u.uTime; s.uniforms.uGas = u.uGas;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHere;").replace("#include <project_vertex>", "#include <project_vertex>\nvHere = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vHere; uniform float uTime, uGas; ${heat}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * (0.8 + 0.5 * puff(vHere.xz * 1.7 + vHere.y));")
      .replace("#include <aomap_fragment>", `float low = clamp(vHere.y / ${TALL.toFixed(1)}, 0.0, 1.0), open1 = 0.16 + 0.84 * low * low; reflectedLight.indirectSpecular *= open1; reflectedLight.directSpecular *= low; float mid = clamp(1.0 - length(vHere.xz) / 6.6, 0.0, 1.0); totalEmissiveRadiance += warm(mid) * uGas * (1.0 - low) * (0.25 + 0.75 * mid) * 0.7;`);
  };
  return m;
}
export function compressor(u: U) {
  const all = new THREE.Group(), fixed = new THREE.Mesh(spiral(4.4, 18.4), steel("#cfd6da", 0.3, u)), mover = new THREE.Mesh(spiral(4.4, 18.4), steel("#e8d9c4", 0.26, u)); mover.rotation.y = Math.PI;
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.52, 7.4, 96, 6), new THREE.ShaderMaterial({ uniforms: { uTime: u.uTime, uGas: u.uGas }, vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTime, uGas; ${heat} void main(){ float r = length(vP.xz), a = atan(vP.z, vP.x), mid = clamp(1.0 - r / 6.6, 0.0, 1.0); vec2 q = vec2(a * 1.6 + r * 1.9 - uTime * 0.9, r * 1.5 + uTime * 1.5); float g = puff(vec2(cos(a), sin(a)) * r * 1.4 + uTime * 0.7) * 0.55 + puff(q * vec2(1.0, 2.0)) * 0.45; gl_FragColor = vec4(mix(vec3(0.03), warm(mid) * (0.35 + 0.9 * g) * (0.45 + 0.9 * mid), uGas), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); floor.rotation.x = -Math.PI / 2;
  const gas = [0.5, 1.0, 1.5, 1.95].map((y, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.4, 7.2, 72, 1), new THREE.ShaderMaterial({ uniforms: { uTime: u.uTime, uGas: u.uGas, uK: { value: i * 7.3 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTime, uGas, uK; ${heat} void main(){ float r = length(vP.xz), mid = clamp(1.0 - r / 6.6, 0.0, 1.0), sp = uTime * 0.8 + r * 0.55, c = cos(sp), s = sin(sp); vec2 q = mat2(c, -s, s, c) * vP.xz; float g = puff(q * 1.1 + uK) * 0.6 + puff(q * 2.7 - uK) * 0.4; gl_FragColor = vec4(warm(mid) * smoothstep(0.35, 0.85, g) * uGas * (0.12 + 0.24 * mid), 1.0); }` })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; });
  // the housing: a turned ring with a way in on the right
  const lathe = new THREE.Mesh(new THREE.LatheGeometry([[7.3, 0], [7.3, 2.5], [7.36, 2.56], [8.9, 2.56], [9.0, 2.46], [9.0, 1.9], [9.3, 1.8], [9.3, -1]].map(([x, y]) => new THREE.Vector2(x, y)), 96, 0.12 + Math.PI / 2, Math.PI * 2 - 0.24), steel("#8f9aa1", 0.36, { uTime: u.uTime, uGas: { value: 0 } }));
  const bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 6), new THREE.MeshStandardMaterial({ color: "#aab4ba", metalness: 1, roughness: 0.3, flatShading: true }), 12), M = new THREE.Matrix4();
  for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2; M.makeRotationY(a * 1.7).setPosition(Math.cos(a) * 8.1, 2.72, Math.sin(a) * 8.1); bolts.setMatrixAt(i, M); }
  const intake = straight(0.78, 7.2, 21.2, icyCopper(u, { value: 24 })); intake.rotation.y = Math.PI / 2; intake.position.y = 1.2;
  const ember = icyCopper(u, { value: -9 }); ember.emissive.set("#ff4a0c"); ember.emissiveIntensity = 0.55; const hot = straight(0.52, -14, 0, ember); hot.rotation.x = -Math.PI / 2;
  all.add(fixed, mover, floor, ...gas, lathe, bolts, intake, hot);
  return { all, mover };
}

/** White painted steel that has stood outside: lighter near the snow, a little worn. */
function enamel() {
  const m = new THREE.MeshStandardMaterial({ color: "#eef1ee", metalness: 0.05, roughness: 0.36 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHere;").replace("#include <project_vertex>", "#include <project_vertex>\nvHere = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vHere; ${blots}`).replace("#include <color_fragment>", `#include <color_fragment>
      float worn = blot(vHere.xy * 0.7 + vHere.z) * 0.5 + blot(vHere.xy * vec2(5.0, 0.8)) * 0.3 + blot(vHere.xy * 19.0) * 0.2, ring = length(vHere.xy - vec2(0.0, 5.1)); diffuseColor.rgb *= 0.86 + 0.2 * worn; diffuseColor.rgb *= 1.0 - 0.42 * smoothstep(4.5, 3.75, ring) * step(1.6, vHere.z); diffuseColor.rgb *= mix(1.22, 0.86, smoothstep(0.6, 9.4, vHere.y));
      vec2 at = abs(vHere.xy - vec2(0.0, 5.1)); float face = step(1.8, vHere.z), seam = abs(max(at.x - 5.12, at.y - 3.86)); diffuseColor.rgb *= 1.0 - face * 0.5 * smoothstep(0.045, 0.0, seam); diffuseColor.rgb *= 1.0 + face * 0.25 * smoothstep(0.05, 0.0, abs(seam - 0.075));
      float slot = step(at.x, 4.9) * step(3.9, at.x) * step(2.75, at.y) * step(at.y, 3.62), saw = fract(vHere.y / 0.17); diffuseColor.rgb *= 1.0 - face * slot * (0.7 * smoothstep(0.55, 0.35, saw) - 0.12);`);
  };
  return m;
}

/* The condenser: a steel case on the snow, fins and hot copper bends inside, one big fan. */
export function condenser(u: U) {
  const all = new THREE.Group(), W = 5.6, H = 4.3, MID = 5.1, paint = enamel(), dark = new THREE.MeshStandardMaterial({ color: "#3a4349", metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const face = new THREE.Shape([[-W, -H], [W, -H], [W, H], [-W, H]].map(([x, y]) => new THREE.Vector2(x, y))), hole = new THREE.Path(); hole.absarc(0, 0, 3.72, 0, Math.PI * 2, true); face.holes.push(hole);
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(face, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 48 }), paint); front.position.set(0, MID, 1.7);
  const lip = new THREE.Mesh(new THREE.LatheGeometry([[3.72, 0], [3.66, 0.3], [3.72, 0.5], [3.86, 0.52]].map(([x, y]) => new THREE.Vector2(x, y)), 72), new THREE.MeshStandardMaterial({ color: "#c9d1d3", metalness: 0.2, roughness: 0.4, side: THREE.DoubleSide })); lip.rotation.x = Math.PI / 2; lip.position.set(0, MID, 1.5);
  const slab = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = paint) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); all.add(b); return b; };
  slab(W * 2 + 0.1, 0.14, 3.9, 0, MID + H, -0.1); slab(W * 2 + 0.1, 0.2, 3.9, 0, MID - H, -0.1); slab(0.12, H * 2, 3.8, -W, MID, -0.1); slab(1.4, 0.75, 0.9, -3.6, 0.42, 1); slab(1.4, 0.75, 0.9, 3.6, 0.42, 1); slab(1.4, 0.75, 0.9, -3.6, 0.42, -1.2); slab(1.4, 0.75, 0.9, 3.6, 0.42, -1.2);
  // fins: thin sheets, glowing where the hot pipe goes through
  const N = 128, fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, H * 2 - 0.2, 1.5), (() => {
    const m = new THREE.MeshStandardMaterial({ color: "#9fa9ad", metalness: 0.9, roughness: 0.42 });
    m.onBeforeCompile = (s) => { s.uniforms.uHot = u.uHot; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vF;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvF = position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vF; uniform float uHot;").replace("#include <aomap_fragment>", `float dy = abs(fract(vF.y / 0.82) - 0.5) * 0.82, dz = abs(abs(vF.z) - 0.36), nearPipe = exp(-length(vec2(0.41 - dy, dz)) * 2.4); reflectedLight.indirectSpecular *= mix(0.3, 1.0, smoothstep(0.2, 0.75, abs(vF.z))); totalEmissiveRadiance += vec3(1.0, 0.16, 0.012) * uHot * (0.02 + 0.8 * nearPipe * nearPipe);`); };
    return m; })(), N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) fins.setMatrixAt(i, M.makeTranslation(lerp(-W + 0.25, W - 0.35, i / (N - 1)), MID, -0.9)); fins.frustumCulled = false;
  const hotCopper = new THREE.MeshStandardMaterial({ color: "#d77a4c", metalness: 1, roughness: 0.26, emissive: "#d81c00", emissiveIntensity: 0 }), rows = 10;
  const bends = new THREE.InstancedMesh(new THREE.TorusGeometry(0.41, 0.17, 14, 24, Math.PI), hotCopper, rows * 2), rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, W * 2 - 0.1, 12), hotCopper, rows * 2), sleeve = new THREE.InstancedMesh(new THREE.TorusGeometry(0.19, 0.035, 8, 20), new THREE.MeshStandardMaterial({ color: "#e0c08a", metalness: 1, roughness: 0.3 }), rows * 2), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < rows; i++) for (const j of [0, 1]) {
    const y = MID - H + 0.5 + i * 0.82, z = j ? -0.54 : -1.26, k = i * 2 + j;
    rods.setMatrixAt(k, M.compose(new THREE.Vector3(0, y, z), Q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), S)); sleeve.setMatrixAt(k, M.compose(new THREE.Vector3(W - 0.02, y, z), Q.setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), S));
    const pair = i + (j ? 0 : 1); // the two rows of bends are staggered, like the real thing
    bends.setMatrixAt(k, pair % 2 && i < rows - 1 ? M.compose(new THREE.Vector3(W - 0.05, y + 0.41, z), Q.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), S) : M.makeScale(0, 0, 0));
  }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, H * 2 - 0.1), new THREE.MeshStandardMaterial({ color: "#b9c2c5", metalness: 0.9, roughness: 0.42, side: THREE.DoubleSide })); plate.rotation.y = Math.PI / 2; plate.position.set(W - 0.16, MID, -0.9);
  // the fan
  const fan = new THREE.Group(), blade = (() => { const pos: number[] = [], idx: number[] = [], n = 12, k = 8; for (let i = 0; i <= n; i++) { const r = lerp(0.72, 3.5, i / n), w = lerp(0.62, 0.66, i / n) * (0.55 + 0.6 * Math.sin(lerp(0.5, 2.4, i / n))), sweep = 0.34 * (i / n) ** 1.6, pitch = lerp(0.95, 0.42, i / n); for (let j = 0; j <= k; j++) { const c = j / k - 0.5, a = sweep + c * w * 1.5, bow = 0.16 * (1 - 4 * c * c); pos.push(Math.cos(a) * r, Math.sin(a) * r, -c * w * r * Math.tan(pitch) * 0.55 + bow); if (i < n && j < k) { const q = i * (k + 1) + j; idx.push(q, q + k + 1, q + 1, q + 1, q + k + 1, q + k + 2); } } } return buffer(pos, null, idx); })();
  const bladeMat = new THREE.MeshStandardMaterial({ color: "#7d888d", metalness: 0.85, roughness: 0.4, side: THREE.DoubleSide }); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(blade, bladeMat); b.rotation.z = (i / 5) * Math.PI * 2; fan.add(b); }
  const hub = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.62], [0.5, 0.6], [0.78, 0.46], [0.86, 0.2], [0.86, -0.7]].map(([x, y]) => new THREE.Vector2(x, y)), 48), dark); hub.rotation.x = Math.PI / 2; fan.add(hub); fan.position.set(0, MID, 0.95);
  const wire = new THREE.MeshStandardMaterial({ color: "#aab4b8", metalness: 0.8, roughness: 0.35 }), guard = new THREE.Group();
  for (const r of [1.15, 3.35, 3.6]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 90), wire); guard.add(t); } for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 8), wire), a = (i / 4) * Math.PI * 2 + 0.785; b.position.set(Math.cos(a) * 2.38, Math.sin(a) * 2.38, 0); b.rotation.z = a + Math.PI / 2; guard.add(b); } guard.position.set(0, MID, 2.0);
  const glow = new THREE.PointLight("#ff6a22", 0, 14, 1.6); glow.position.set(0, MID, 0.2);
  // warm air that leaves with the fan
  const L = 340, lp: number[] = [], rnd = seeded(11); for (let i = 0; i < L; i++) { const a = [rnd(), rnd(), rnd()]; lp.push(...a, 0, ...a, 1); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("aR", new THREE.Float32BufferAttribute(lp, 4)); lg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(L * 6), 3));
  const air = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ uniforms: { uTime: u.uTime, uAir: u.uAir, uMid: { value: MID } }, transparent: true, depthWrite: false, vertexShader: "attribute vec4 aR; uniform float uTime, uAir, uMid; varying float vA; void main(){ float t = fract(aR.z + uTime * (0.22 + 0.2 * aR.x)) + aR.w * 0.035, a = aR.y * 6.2832 + t * 2.6, r = mix(0.9, 3.3, sqrt(aR.x)) * (1.0 + t * 0.7); vec3 p = vec3(cos(a) * r, uMid + sin(a) * r + t * t * 2.0, 2.0 + t * 17.0); vA = uAir * smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.3, t); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }", fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(1.0, 0.5, 0.2, vA * vA * 0.55);\n#include <colorspace_fragment>\n}" })); air.frustumCulled = false;
  // a night's snow on the lid, and a few screws in the panel
  const heap1 = new THREE.PlaneGeometry(W * 2 + 0.24, 3.9, 90, 30), hp = heap1.getAttribute("position"); for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), e1 = Math.min(1, Math.min(W + 0.12 - Math.abs(x), 1.95 - Math.abs(y)) / 0.6); hp.setZ(i, -0.04 + Math.sqrt(Math.max(0, 1 - (1 - e1) ** 2)) * (0.72 + 0.09 * Math.sin(x * 0.7 + y) + 0.03 * Math.sin(x * 2.3 - y * 1.9))); } heap1.computeVertexNormals();
  const cap = new THREE.Mesh(heap1, new THREE.MeshStandardMaterial({ color: "#eef5fb", roughness: 0.75, metalness: 0 })); cap.rotation.x = -Math.PI / 2; cap.position.set(0, MID + H + 0.06, -0.1); all.add(cap);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), wire, 8); [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [-1, 0], [1, 0]].forEach(([x, y], i) => heads.setMatrixAt(i, M.compose(new THREE.Vector3(x * (W - 0.35), MID + y * (H - 0.3), 1.87), Q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), S))); all.add(heads);
  all.add(front, lip, fins, rods, bends, sleeve, plate, fan, guard, glow, air);
  return { all, fan, hotCopper, glow, air };
}

/* The valve: a needle in a tiny brass hole. */
export function valve(u: U) {
  const all = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: "#f3b483", metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
  brass.onBeforeCompile = (s) => { // the marks of the lathe
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut = vec2(length(position.xz), position.y);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vCut; ${blots}`).replace("#include <roughnessmap_fragment>", "float cut1 = blot(vec2((vCut.x - vCut.y) * 46.0, 1.0)); float roughnessFactor = roughness * (0.6 + 1.1 * cut1);").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 0.72 + 0.34 * blot(vec2((vCut.x - vCut.y) * 71.0, 4.0));");
  };
  const steps: number[][] = [[0.9, 3.0], [0.8, 2.95], [0.8, 2.62], [0.84, 2.58], [0.84, 2.42], [0.78, 2.36]]; for (let i = 0; i <= 16; i++) { const t = i / 16; steps.push([lerp(0.76, 0.3, Math.sin((t * Math.PI) / 2) ** 1.4), lerp(2.3, 0.36, t)]); } steps.push([0.34, 0.34], [0.34, 0.26], [0.28, 0.22], [0.28, -0.2], [0.36, -0.3], [0.9, -0.9], [2.2, -2]);
  const seat = new THREE.Mesh(new THREE.LatheGeometry(steps.map(([r, z]) => new THREE.Vector2(r, z)), 80), brass); seat.rotation.x = Math.PI / 2;
  const line = straight(0.86, 2.9, 17, icyCopper(u, { value: -9 }));
  const needle = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.42], [0.035, -0.4], [0.2, 0.06], [0.2, 0.3], [0.24, 0.34], [0.24, 0.42], [0.2, 0.46], [0.2, 3.4]].map(([x, y]) => new THREE.Vector2(x, y)), 48), new THREE.MeshStandardMaterial({ color: "#e4eaee", metalness: 1, roughness: 0.12 })); needle.position.z = 0.42;
  all.add(seat, line, needle);
  return { all, needle };
}

/** Streaks that fly past while we ride with the gas. They hang on the camera. */
export function rush(u: U) {
  const n = 420, v: number[] = [], rnd = seeded(3); for (let i = 0; i < n; i++) { const a = [rnd(), rnd(), rnd()]; v.push(...a, 0, ...a, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("aR", new THREE.Float32BufferAttribute(v, 4)); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 6), 3));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { uTime: u.uTime, uRush: u.uRush, uWide: u.uWide, uTint: u.uTint }, transparent: true, depthWrite: false, vertexShader: "attribute vec4 aR; uniform float uTime, uRush, uWide; varying float vA; void main(){ float t = fract(aR.z - uTime * (0.35 + 0.5 * aR.x)) + aR.w * 0.05, a = aR.y * 6.2832; float r = uWide * sqrt(0.05 + 0.95 * aR.x); vec3 p = vec3(cos(a) * r, sin(a) * r, -0.12 - t * 7.0 * max(uWide, 0.3) * 1.6); vA = uRush * smoothstep(1.0, 0.5, t) * smoothstep(0.0, 0.08, t); gl_Position = projectionMatrix * vec4(p, 1.0); }", fragmentShader: "uniform vec3 uTint; varying float vA; void main(){ gl_FragColor = vec4(uTint, vA * 0.75); }" }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}

/** Real snowflakes, always around the camera. */
export function snowfall(u: U, flake: THREE.Texture) {
  const n = 900, v: number[] = [], rnd = seeded(5); for (let i = 0; i < n; i++) v.push(rnd(), rnd(), rnd()); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: u.uTime, uSnow: u.uSnow, uTall: u.uTall, tFlake: { value: flake } }, transparent: true, depthWrite: false,
    vertexShader: "uniform float uTime, uSnow, uTall; varying float vA, vT; void main(){ float k = fract(position.x * 57.0 + position.y * 13.0); vec3 box = vec3(34.0, 22.0, 34.0), p = position * box + vec3(sin(uTime * 0.5 + k * 9.0) * 0.7 + uTime * 0.5, -uTime * (0.9 + 0.8 * k), cos(uTime * 0.4 + k * 7.0) * 0.5); p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5; vec4 e = viewMatrix * vec4(p + cameraPosition, 1.0); float z = -e.z; gl_Position = projectionMatrix * e; gl_PointSize = clamp((0.05 + 0.08 * k) * uTall / max(z, 0.5), 1.5, 46.0); vA = step(k, uSnow) * smoothstep(0.8, 3.0, z) * smoothstep(17.0, 9.0, z); vT = uTime * (k - 0.5) * 1.5 + k * 40.0; }",
    fragmentShader: "uniform sampler2D tFlake; varying float vA, vT; void main(){ vec2 q = gl_PointCoord - 0.5; float c = cos(vT), s = sin(vT); q = mat2(c, -s, s, c) * q; float a = texture2D(tFlake, q + 0.5).r * step(dot(q, q), 0.25); gl_FragColor = vec4(vec3(0.97, 0.985, 1.0), a * vA); if (gl_FragColor.a < 0.02) discard; }" }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}

/** The snowy field at sunrise: the photo, laid on the ground it was taken over. */
export function field(photo: THREE.Texture, snow: THREE.Texture, u: U) {
  const pos: number[] = [], idx: number[] = [], w = 80, h = 90, a = (75 * Math.PI) / 180, top = (45.9 * Math.PI) / 180, low = (-79.9 * Math.PI) / 180;
  for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) {
    const t = j / h, el = t < 0.3 ? lerp(top, 0, t / 0.3) : low * ((t - 0.3) / 0.7) ** 2, th = lerp(-a, a, i / w), far = Math.min(150, el < 0 ? EYE.y / -Math.sin(el) : 150);
    pos.push(EYE.x + Math.sin(th) * Math.cos(el) * far, EYE.y + Math.sin(el) * far, EYE.z - Math.cos(th) * Math.cos(el) * far);
    if (i < w && j < h) { const q = j * (w + 1) + i; idx.push(q, q + w + 1, q + 1, q + 1, q + w + 1, q + w + 2); }
  }
  const m = new THREE.Mesh(buffer(pos, null, idx), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tField: { value: photo }, tSnow: { value: snow }, tShade: u.tShade, uSoft: u.uSoft, uDim: u.uDim, uEye: { value: EYE } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `uniform sampler2D tField, tSnow, tShade; uniform vec3 uEye; uniform float uSoft, uDim; varying vec3 vP;
      void main(){
        vec3 d = normalize(vP - uEye); vec2 uv = vec2(atan(d.x, -d.z) / 2.61799 + 0.5, 1.0 - (0.80285 - asin(d.y)) / 2.19911);
        vec3 c = texture2D(tField, uv, uSoft).rgb; float ground = smoothstep(0.3, 0.0, vP.y), off = distance(vP, cameraPosition), close1 = ground * smoothstep(46.0, 10.0, off);
        float grain = texture2D(tSnow, vP.xz * 0.11, uSoft * 0.7).r * 0.6 + texture2D(tSnow, vP.zx * 0.43, uSoft * 0.7).r * 0.4; c *= mix(1.0, 0.45 + 1.1 * grain, close1 * 0.8);
        vec2 s = vec2((15.0 - vP.x) / 28.0, (vP.z + 7.0) / 49.0); float spread = 0.002 + 0.0032 * max(vP.z, 0.0) / 10.0, k = 0.0; for (int i = -2; i <= 2; i++) for (int j = -1; j <= 1; j++) k += texture2D(tShade, s + vec2(float(i) * 1.5, float(j)) * spread).r; k /= 15.0;
        float edge = step(0.0, s.x) * step(s.x, 1.0) * step(0.0, s.y) * smoothstep(1.0, 0.7, s.y); c *= mix(vec3(1.0), vec3(0.42, 0.52, 0.76), k * edge * ground * 0.85);
        gl_FragColor = vec4(c * uDim, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

/** The long shadow a thing throws towards us, drawn once from above. */
export function shadowOf(gl: THREE.WebGLRenderer, thing: THREE.Object3D) {
  const t = new THREE.WebGLRenderTarget(512, 1024), s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-14, 14, 24.5, -24.5, 0.1, 200), keep = thing.parent, k = 1 / Math.tan(Math.asin(SUN.y)), hor = new THREE.Vector2(SUN.x, SUN.z).normalize(), bg = gl.getClearColor(new THREE.Color()), al = gl.getClearAlpha();
  cam.position.set(1, 100, 17.5); cam.up.set(0, 0, 1); cam.lookAt(1, 0, 17.5); // picture: x to the left, z upwards
  const flat = new THREE.Group(); flat.matrixAutoUpdate = false; flat.matrixWorldNeedsUpdate = true; flat.matrix.set(1, -hor.x * k, 0, 0, 0, 0.0001, 0, 0, 0, -hor.y * k, 1, 0, 0, 0, 0, 1); flat.add(thing); s.add(flat);
  s.overrideMaterial = new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.DoubleSide }); gl.setRenderTarget(t); gl.setClearColor("#000", 1); gl.clear(); gl.render(s, cam); gl.setRenderTarget(null); gl.setClearColor(bg, al);
  flat.remove(thing); keep?.add(thing);
  return t.texture;
}

/** Frost that creeps in from the edges of the screen: the same crystals, the outer ones first. */
export function pane(u: U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tIce: u.tIce, uPane: u.uPane, uShape: u.uShape }, transparent: true, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vAt; void main(){ vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D tIce; uniform float uPane, uShape; varying vec2 vAt; ${blots} void main(){ if (uPane <= 0.0) discard; vec2 q = vAt * vec2(max(uShape, 1.0), max(1.0 / uShape, 1.0)), rim = vec2(max(uShape, 1.0), max(1.0 / uShape, 1.0)) - abs(q); float in1 = min(rim.x, rim.y) + 0.22 * (blot(q * 2.3) - 0.5); vec4 i = texture2D(tIce, q * 0.72 + 0.2); float since = uPane * 0.85 - in1 * 1.5, on = smoothstep(0.0, 0.06, since - i.r * 0.55) * smoothstep(0.2, 0.7, i.b), full = smoothstep(0.35, 0.75, since); float a = mix(on * (0.3 + 0.75 * i.g), 0.72 + 0.28 * i.g, full * 0.75); gl_FragColor = vec4(mix(vec3(0.8, 0.9, 0.97), vec3(1.0), i.g), a); }` }));
  m.frustumCulled = false; m.renderOrder = 9; return m;
}

/** The light of that sunrise, for everything that shines. Kept as an ordinary picture: (value / 24) to the power of 1/4. */
export function sunrise(gl: THREE.WebGLRenderer, img: HTMLImageElement) {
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
