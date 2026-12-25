import * as THREE from "three";

/** 1 = 1 cm. x to the thin strings, y up to the scroll, z to the player's eye. The violin never moves: the camera and the rooms turn round it. */
type Part = { v: number; i: number; at: number; lo: number[]; hi: number[]; ul: number[]; uh: number[] };
type Meta = { parts: Record<string, Part>; wood_max: number; seats: number[][]; stands: number[][]; str: number[][] };
export type U = Record<string, { value: unknown }>;
export const KEY = new THREE.Vector3(0.45, 0.62, 0.75).normalize();

/** Reads every shape from one file: places and picture places in 16 bits, the rest in 8. */
export async function load() {
  const [meta, buf] = await Promise.all([fetch("/set/set.json").then((r) => r.json() as Promise<Meta>), fetch("/set/set.bin").then((r) => r.arrayBuffer())]), geo: Record<string, THREE.BufferGeometry> = {};
  for (const [name, s] of Object.entries(meta.parts)) {
    let o = s.at; const take = (n: number) => { const a = o; o += (n + 3) & ~3; return a; }, wide = (q: Uint16Array, k: number, lo: number[], hi: number[]) => Float32Array.from(q, (x, i) => lo[i % k] + (x / 65535) * (hi[i % k] - lo[i % k]));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(wide(new Uint16Array(buf, take(s.v * 6), s.v * 3), 3, s.lo, s.hi), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(buf, take(s.v * 4), s.v * 4), 4, true));
    g.setAttribute("uv", new THREE.BufferAttribute(wide(new Uint16Array(buf, take(s.v * 4), s.v * 2), 2, s.ul, s.uh), 2));
    g.setAttribute("aLit", new THREE.BufferAttribute(new Uint8Array(buf, take(s.v * 4), s.v * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o, s.i), 1));
    geo[name] = g;
  }
  return { geo, meta };
}

/** The light of a room, for everything that shines. Kept as an ordinary picture: (value / 24) to the power of 1/4. */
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

const RAW = `
  const vec3 PALE = vec3(0.80, 0.60, 0.36);
  vec3 raw(vec3 c, vec3 near) { return PALE * pow(clamp(dot(c, vec3(0.3, 0.55, 0.15)) / max(dot(near, vec3(0.3, 0.55, 0.15)), 0.004), 0.02, 1.7), 0.55); }`;

/** Outside wood: the museum's photographs, bare until the varnish has run over it. */
function wood(map: THREE.Texture, u: U, shade: boolean) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.3, envMapIntensity: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aLit; varying float vAo; varying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAo = aLit.r; vAt = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vAo; varying vec3 vAt; uniform float uFront, uApart, uBow; uniform sampler2D tShade;${RAW}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      float wob = sin(vAt.x * 1.3 + 0.6) * 0.5 + sin(vAt.x * 3.1 + vAt.z * 2.0) * 0.28 + sin(vAt.x * 7.3) * 0.1, over = vAt.y - uFront - wob, on = smoothstep(0.0, 0.18, over), wet = on * exp(-over * 0.16);
      vec3 stain = pow(diffuseColor.rgb, vec3(1.08, 1.16, 1.2)) * vec3(1.5, 1.18, 0.95); diffuseColor.rgb = mix(raw(diffuseColor.rgb, textureLod(map, vMapUv, 4.6).rgb), stain * (1.0 - 0.25 * wet), on);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.68, mix(0.27, 0.09, wet), on);")
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      ${shade ? "vec2 far = texture2D(tShade, vMapUv).rg; far = mix(far, vec2(1.0), uApart); float bow = 1.0 - uBow * 0.5 * smoothstep(1.3, 0.1, abs(vAt.y - 16.2));" : "vec2 far = vec2(1.0, vAo); float bow = 1.0;"}
      reflectedLight.directDiffuse *= far.x * bow; reflectedLight.directSpecular *= far.x * bow; reflectedLight.indirectDiffuse *= far.y; reflectedLight.indirectSpecular *= mix(0.25, 1.0, far.y);`);
  };
  m.customProgramCacheKey = () => `wood${shade}`;
  return m;
}
/** Ebony, silver, horn: dark or shiny things, with the soft shade from the points. */
function plain(o: THREE.MeshStandardMaterialParameters) {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aLit; varying float vAo;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAo = aLit.r;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vAo;").replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= vAo; reflectedLight.indirectSpecular *= mix(0.3, 1.0, vAo);");
  };
  m.customProgramCacheKey = () => "plain";
  return m;
}

/** Sunlight through the two f-holes: how much reaches a place, and how much the dusty air sends to the eye on the way. */
const AIR = `
  uniform sampler2D tHoles; uniform float uBeam, uOpen, uTime;
  const vec3 SUN = vec3(0.25, 0.5, 1.0), GOLD = vec3(1.0, 0.80, 0.55);
  float sunAt(vec3 p, float least) { vec2 q = p.xy + SUN.xy * (4.35 - p.z); return p.z > 4.35 ? 0.0 : textureLod(tHoles, vec2((q.x + 11.0) / 22.0, (q.y + 0.75) / 37.0), max(log2(1.0 + (4.35 - p.z) * 0.9), least)).r; }
  vec3 air(vec3 a, vec3 b) {
    if (uBeam < 0.01) return vec3(0.0);
    if (a.z > 4.35) a = mix(a, b, clamp((a.z - 4.35) / (a.z - b.z), 0.0, 1.0));
    vec3 d = b - a; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), s = 0.0, least = log2(1.0 + length(d) * 0.42);
    for (int i = 0; i < 24; i++) { vec3 p = a + d * ((float(i) + j) / 24.0); s += sunAt(p, least) * (0.75 + 0.35 * sin(p.x * 1.7 + p.z * 2.3 + uTime * 0.21) * sin(p.y * 1.3 - uTime * 0.17 + p.z)); }
    return GOLD * s / 24.0 * min(length(d), 24.0) * 0.17 * uBeam;
  }`;
const OPEN = `vec3 daylight(vec3 n) { return mix(vec3(0.17, 0.14, 0.12), vec3(0.62, 0.64, 0.68), n.z * 0.5 + 0.5) + vec3(1.35, 1.25, 1.1) * max(dot(n, vec3(${KEY.x.toFixed(4)}, ${KEY.y.toFixed(4)}, ${KEY.z.toFixed(4)})), 0.0); }`;
const SHELL = "varying vec3 vP, vN; varying vec2 vUv; varying vec4 vLit; attribute vec4 aLit; void main() { vP = position; vN = normal; vUv = uv; vLit = aLit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

/** Inside wood. Its light was worked out once; only the beams are live. */
function inner(kind: "floor" | "roof" | "ribs" | "bits", u: U, map: THREE.Texture, most: number) {
  const look = { floor: "vec3 l = texture2D(tFloor, vUv).rgb; l *= l * 2.4; vec2 w = vUv;", roof: "vec3 l = texture2D(tWalls, vec2(vUv.x * 264.0 / 700.0, 40.0 / 484.0 + vUv.y * 444.0 / 484.0)).rgb; l *= l * 0.9; vec2 w = vUv;", ribs: "vec3 l = texture2D(tWalls, vec2(vUv.x, (0.75 + vUv.y * 38.5) / 484.0)).rgb; l *= l * 0.9; vec2 w = vec2(0.36 + vP.z * 0.04, 0.2 + 0.6 * abs(fract(vUv.x * 1.7) - 0.5));", bits: `vec3 l = vLit.rgb; l *= l * ${most.toFixed(2)}; vec2 w = vec2(0.17 + 0.16 * abs(fract(vUv.x) * 2.0 - 1.0), 0.12 + 0.18 * abs(fract(vUv.y * 0.4) * 2.0 - 1.0));` }[kind];
  return new THREE.ShaderMaterial({
    uniforms: { ...u, map: { value: map } }, side: kind === "bits" ? THREE.DoubleSide : THREE.FrontSide, vertexShader: SHELL,
    fragmentShader: `varying vec3 vP, vN; varying vec2 vUv; varying vec4 vLit; uniform sampler2D map, tFloor, tWalls; uniform float uGain, uEdge;${RAW}${AIR}${OPEN}
      void main() {
        ${look} vec3 c = texture2D(map, w).rgb, near = textureLod(map, w, 4.6).rgb;
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), old = raw(c, near) * vec3(0.98, 0.86, 0.70);
        gl_FragColor = vec4(old * mix(l * uGain${kind === "bits" ? " * mix(1.0, 0.3, uEdge)" : ""} + vec3(0.008, 0.006, 0.005) * uGain, daylight(n) * ${kind === "roof" ? "0.8" : "0.95"}, uOpen) + air(cameraPosition, vP), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
/** Chairs, stands and sheets of music for an orchestra a hundred times smaller than ours. */
function seat(u: U, map: THREE.Texture | null, tint: string) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, map: { value: map }, uTint: { value: new THREE.Color(tint) } }, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP, vN, vSoft; varying vec2 vUv; uniform sampler2D tFloor; uniform float uSeats;
      void main() { vec4 p = instanceMatrix * vec4(position * uSeats, 1.0); vP = p.xyz; vN = normalize(mat3(instanceMatrix) * normal); vUv = uv;
        vec3 f = textureLod(tFloor, vec2((instanceMatrix[3].x + 11.0) / 22.0, (instanceMatrix[3].y + 0.75) / 37.0), 5.5).rgb; vSoft = min(f * f * 2.4 + 0.035, vec3(0.6)) * 1.5; gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec3 vP, vN, vSoft; varying vec2 vUv; uniform sampler2D map; uniform vec3 uTint; uniform float uGain;${AIR}${OPEN}
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), c = uTint${map ? " * texture2D(map, vUv).rgb" : ""};
        vec3 l = vSoft * (0.75 - 0.35 * n.z) * uGain + GOLD * sunAt(vP, 0.0) * 11.0 * uGain * max(dot(n, normalize(SUN)), 0.0);
        gl_FragColor = vec4(c * mix(l + 0.01, daylight(n) * 0.9, uOpen) + air(cameraPosition, vP), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
function many(g: THREE.BufferGeometry, m: THREE.Material, at: number[][], size: number) {
  const o = new THREE.InstancedMesh(g, m, at.length), t = new THREE.Object3D(); t.scale.setScalar(size);
  at.forEach(([x, y, z, r], i) => { t.position.set(x, y, z); t.rotation.set(0, 0, r); t.updateMatrix(); o.setMatrixAt(i, t.matrix); });
  o.frustumCulled = false; return o;
}
/** Four staves of music, just big enough to read as music. */
function music() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 172; const x = c.getContext("2d")!; x.fillStyle = "#f3ead2"; x.fillRect(0, 0, 128, 172); x.strokeStyle = x.fillStyle = "#2a211c";
  for (let s = 0; s < 6; s++) for (let l = 0; l < 5; l++) { x.globalAlpha = 0.55; x.fillRect(10, 16 + s * 25 + l * 3, 108, 0.8); if (l) continue; x.globalAlpha = 0.95; for (let n = 0; n < 13; n++) { const X = 20 + n * 7.5, Y = 17 + s * 25 + ((n * 7 + s * 5) % 11); x.beginPath(); x.ellipse(X, Y, 2, 1.5, -0.4, 0, 7); x.fill(); x.fillRect(X + 1.4, Y - 8, 0.8, 8); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const GROUPS = ["top", "bar", "fit", "neck", "rib", "back"] as const;
export type Maps = Record<"top" | "back" | "scroll" | "chair" | "holes" | "floor" | "walls" | "shade" | "arti" | "thea", THREE.Texture>;

export function violin({ geo, meta }: Awaited<ReturnType<typeof load>>, t: Maps, u: U) {
  const g = Object.fromEntries(GROUPS.map((n) => [n, new THREE.Group()])) as Record<(typeof GROUPS)[number], THREE.Group>, all = new THREE.Group(); all.add(...Object.values(g));
  const put = (to: keyof typeof g, n: string, m: THREE.Material) => { const o = new THREE.Mesh(geo[n], m); g[to].add(o); return o; };
  const front = wood(t.top, u, true), maple = wood(t.back, u, false), carved = wood(t.scroll, u, false), ebony = plain({ color: "#14100e", roughness: 0.36 }), pale = plain({ color: "#d49a66", roughness: 0.5 });
  put("top", "top", front); put("top", "edge", maple); put("back", "back", maple); put("back", "edgeb", maple); put("rib", "ribs", maple); put("neck", "neck", maple); put("neck", "scroll", carved); put("neck", "ebonyn", ebony); put("fit", "ebonyf", ebony); put("fit", "bridge", pale);
  const bits = inner("bits", u, t.top, meta.wood_max);
  put("top", "intop", inner("roof", u, t.top, 1)); put("top", "fwall", bits); put("bar", "bar", bits); put("back", "post", bits); put("rib", "wood", bits); put("rib", "inribs", inner("ribs", u, t.back, 1)); put("back", "inback", inner("floor", u, t.back, 1));
  g.back.add(many(geo.chair, seat(u, t.chair, "#ffb27a"), meta.seats, 1), many(geo.stand, seat(u, null, "#17130f"), meta.stands, 0.72), many(geo.page, seat(u, music(), "#ffffff"), meta.stands, 0.72));

  // strings: they swing so fast that the eye sees a ribbon
  const silver = new THREE.MeshStandardMaterial({ color: "#d5d2cb", metalness: 1, roughness: 0.28 });
  const swing = "float sIdx = floor(uv.y + 0.5), sAt = clamp((position.y - 15.45) / 33.27, 0.0, 1.0), sAmp = (sIdx < 0.5 ? uShake.x : sIdx < 1.5 ? uShake.y : sIdx < 2.5 ? uShake.z : uShake.w) * sin(sAt * 3.14159);";
  silver.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec4 uShake; uniform float uTime;").replace("#include <begin_vertex>", `#include <begin_vertex>\n${swing} transformed.x += sAmp * sin(uTime * (61.0 + sIdx * 17.0));`); };
  put("fit", "strings", silver);
  const rp: number[] = [], ru: number[] = [], ri: number[] = [];
  meta.str.forEach(([a, b, za, zb], j) => { for (let i = 0; i <= 40; i++) { const k = i / 40; for (const s of [-1, 1]) { rp.push(a + (b - a) * k, 15.45 + 33.27 * k, za + (zb - za) * k); ru.push(s, j); } if (i < 40) { const q = (j * 41 + i) * 2; ri.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } });
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(ru, 2)); rg.setIndex(ri);
  const ribbon = new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: u as Record<string, THREE.IUniform>, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform vec4 uShake; varying float vS, vA; void main() { ${swing} vS = uv.x; vA = sAmp; vec3 p = position; p.x += uv.x * sAmp; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying float vS, vA; void main() { float e = min(1.0, 0.36 / sqrt(max(1.0 - vS * vS, 0.02))); gl_FragColor = vec4(vec3(0.95, 0.9, 0.8), e * 0.62 * smoothstep(0.0, 0.05, vA)); }` }));
  ribbon.frustumCulled = false; g.fit.add(ribbon);

  // the bow
  const bow = new THREE.Group(), hc = document.createElement("canvas"); hc.width = 8; hc.height = 128; const hx = hc.getContext("2d")!;
  for (let y = 0; y < 128; y++) { const v = 120 + ((y * 73) % 97), a = Math.min(1, Math.min(y, 127 - y) / 9 + ((y * 37) % 10) / 14); hx.fillStyle = `rgba(${v},${v - 10},${v - 38},${a})`; hx.fillRect(0, y, 8, 1); }
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace; ht.anisotropy = 8; const hg = new THREE.PlaneGeometry(69.9, 1); hg.translate(0.45, 0, 0);
  const hair = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ map: ht, transparent: true, side: THREE.DoubleSide, roughness: 0.55, emissive: "#fff4dc", emissiveMap: ht, emissiveIntensity: 0.05 }));
  bow.add(hair, new THREE.Mesh(geo.stick, plain({ color: "#4a1409", roughness: 0.24 })), new THREE.Mesh(geo.ebony4, ebony)); all.add(bow);
  const [a, b, za, zb] = meta.str[2], AT = 18.7, k = (AT - 15.45) / 33.27;
  return { all, g, bow, touch: new THREE.Vector3(a + (b - a) * k, AT, za + (zb - za) * k + 0.05) };
}

/** The room outside, painted on the sky. It turns with the player, from hanging upright to lying flat. */
export function rooms(t: Maps, u: U) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ uniforms: { ...u, tA: { value: t.arti }, tB: { value: t.thea } } as Record<string, THREE.IUniform>, side: THREE.BackSide, depthTest: false, depthWrite: false,
    vertexShader: "varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 50.0, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `varying vec3 vD; uniform sampler2D tA, tB; uniform float uTurn, uStage, uSky; uniform vec3 uWarm;
      void main() { vec3 d = normalize(vD); float c = cos(uTurn), s = sin(uTurn); d = vec3(d.x, c * d.y + s * d.z, c * d.z - s * d.y);
        vec2 p = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5); gl_FragColor = vec4((uStage < 0.5 ? textureLod(tA, p, 0.0) : textureLod(tB, p, 0.0)).rgb * uSky * uWarm, 1.0);
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}

/** Dust: rosin that jumps off the string, and motes that only show inside a beam. */
export function dust(u: U, n: number, inside: boolean, touch: THREE.Vector3) {
  const p = new Float32Array(n * 3), r = new Float32Array(n * 3), R = (() => { let s = inside ? 7 : 3; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < n; i++) { p.set(inside ? [-7 + R() * 14, 6 + R() * 13, -1 + R() * 5] : [touch.x, touch.y, touch.z], i * 3); r.set([R(), R(), R()], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aR", new THREE.BufferAttribute(r, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u as Record<string, THREE.IUniform>, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aR; varying float vA; uniform float uTall, uRosin;${AIR.replace(/vec3 air\([\s\S]*$/, "")}
      void main() { vec3 p = position; ${inside
        ? "p += vec3(sin(uTime * 0.11 + aR.x * 40.0), sin(uTime * 0.09 + aR.y * 40.0), sin(uTime * 0.13 + aR.z * 40.0)) * 0.5; vA = sunAt(p, 0.0) * (0.35 + aR.x * 0.65) * uBeam; float size = 0.012 + 0.02 * aR.y;"
        : "float a = fract(uTime * (0.16 + 0.12 * aR.x) + aR.y); p += vec3((aR.x - 0.5) * (1.2 + 5.0 * a), (aR.z - 0.3) * (0.6 + 3.4 * a), 0.05 + a * (2.6 * aR.y + 0.4) - a * a * 2.4); vA = uRosin * (1.0 - a) * smoothstep(0.0, 0.04, a) * (0.3 + 0.7 * aR.z); float size = 0.014 + 0.03 * aR.z * aR.z;"}
        vec4 e = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e; float s = size * uTall * projectionMatrix[1][1] / -e.z; gl_PointSize = clamp(s, 1.0, 14.0); vA *= min(1.0, s) * smoothstep(0.25, 0.8, -e.z); }`,
    fragmentShader: "varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.86, 0.64) * vA * smoothstep(1.0, 0.1, d), 1.0); }" }));
  m.frustumCulled = false; return m;
}
