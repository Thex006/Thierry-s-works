"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { shapeOf, type Kind } from "@/lib/apples";
import { CURL, P0, P1, SKIN, cutAt, fit, ribbonIndex, writeRibbon, type Shape } from "@/lib/peel";
import { hand } from "@/lib/hand";
import { Pace, Warm } from "./Pace";

const FOV = 20, TAU = Math.PI * 2;
/** Where the wall is behind the apple, and how the sun throws shadows on to it. */
const WALL = -1.15, SUN = new THREE.Vector3(-0.62, 0.72, 1);

const uniforms = { uN: { value: 9 }, uCut: { value: 1 }, uDrop: { value: 3.4 } };
export type Uniforms = typeof uniforms;

const shared = /* glsl */ `
varying vec3 vP;
uniform float uN, uCut, uDrop;
#define TAU 6.2831853
const float P0 = ${P0.toFixed(3)}, P1 = ${P1.toFixed(3)};
/* x: turns along the peel here, y: how far across the strip, z: angle round, w: angle down from the stem */
vec4 strip(vec3 p) {
  float a = atan(p.z, p.x), phi = acos(clamp(p.y / length(p), -1., 1.));
  float t = (phi - P0) / (P1 - P0) * uN - a / TAU, k = floor(t);
  return vec4(k + a / TAU, t - k, a, phi);
}
bool gone(float tau, float u) { return tau > 0. && tau < uCut && tau + u < uN; }
/* the loose peel throws a soft shadow back on to the apple */
float under(vec3 p, float a) {
  float d = fract(uCut - a / TAU), q = uCut - d;
  if (q < 0.) return 0.;
  float g = d < .34 ? .34 * (pow(d / .34, 3.) - pow(d / .34, 4.) / 2.) : d - .17;
  float y = .94 * cos(P0 + (q + .5) / uN * (P1 - P0)) + uDrop * g, wide = (P1 - P0) / uN * .5;
  return smoothstep(wide * 2.2, wide * .3, abs(p.y - y + .05 + .3 * g)) * smoothstep(0., .06, d) * smoothstep(.62, .2, d);
}
`;
const patch = (m: THREE.Material, u: Uniforms, body: string, extra = "") => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, (m.userData.uniforms ?? {}) as object);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${shared}${extra}`).replace("#include <map_fragment>", body);
    if (extra) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_maps>", /* glsl */ `
      vec3 along = vec3(cos(S.w) * cos(S.z), -sin(S.w), cos(S.w) * sin(S.z)), round = vec3(-sin(S.z), 0., cos(S.z));
      float facet = (S.y - .5) * .34 * step(0., S.x), flute = sin(S.z * 46. + sin(S.x * 9.) * 1.5) * .035 + sin(S.z * 17.) * .03;
      normal = normalize(normal + normalize(normalMatrix * along) * facet + normalize(normalMatrix * round) * flute);`);
  };
  m.customProgramCacheKey = () => body.length + extra;
  return m;
};

type Fruit = { geo: THREE.BufferGeometry; shape: Shape };
const store = new Map<string, Promise<Fruit>>();
let table: Promise<Record<string, Shape>> | null = null;
/** The scans are packed as whole numbers, so each apple is only about 100 KB. */
function fruit(name: string) {
  if (!store.has(name)) store.set(name, (async () => {
    table ??= fetch("/apple/apples.json").then((r) => r.json());
    const [all, buf] = await Promise.all([table, fetch(`/apple/${name}.bin`).then((r) => r.arrayBuffer())]);
    const s = all[name], g = new THREE.BufferGeometry(), raw = new Uint16Array(buf, 0, s.v * 3), pos = new Float32Array(s.v * 3);
    for (let i = 0; i < raw.length; i++) pos[i] = s.lo[i % 3] + (raw[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
    const uvAt = s.v * 6, norAt = uvAt + s.v * 4, end = norAt + s.v * 3, idx = end + (end % 2);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(buf, uvAt, s.v * 2), 2, true));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(buf, norAt, s.v * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, idx, s.i), 1));
    g.computeBoundingSphere();
    return { geo: g, shape: s };
  })());
  return store.get(name)!;
}
type Look = Fruit & { map: THREE.Texture; bump: THREE.Texture; skin: THREE.Texture };
const looks = new Map<Kind, Promise<Look>>();
function look(k: Kind, gl: THREE.WebGLRenderer) {
  if (!looks.has(k)) looks.set(k, (async () => {
    const t = new THREE.TextureLoader(), n = shapeOf(k);
    const [f, map, bump, skin] = await Promise.all([fruit(n), t.loadAsync(`/apple/${k}.webp`), t.loadAsync(`/apple/${n}-n.webp`), t.loadAsync(`/apple/${k}-skin.webp`)]);
    for (const x of [map, skin]) x.colorSpace = THREE.SRGBColorSpace;
    skin.wrapS = THREE.RepeatWrapping;
    for (const x of [map, bump, skin]) { x.anisotropy = 4; gl.initTexture(x); }
    return { ...f, map, bump, skin };
  })());
  return looks.get(k)!;
}

export type Pose = { cut: number; face: number; strips: number; drop: number; reach: number; ribbon: boolean; apple: boolean; still: boolean; solid?: boolean };

export function Apple({ kind, onReady, pose, sun = true }: { kind: Kind; onReady: () => void; pose?: Pose; sun?: boolean }) {
  const { gl, camera, size } = useThree(), root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), shade = useRef<THREE.Group>(null);
  const [now, setNow] = useState<Look | null>(null), told = useRef(false), s = useRef({ spin: 0, v: 0, scroll: -1, key: "", page: 0, want: kind });
  const flesh = useLoader(THREE.TextureLoader, "/tex/flesh.webp");
  const kit = useMemo(() => {
    flesh.colorSpace = THREE.SRGBColorSpace; flesh.wrapS = flesh.wrapT = THREE.RepeatWrapping; flesh.anisotropy = 4;
    const skin = new THREE.MeshStandardMaterial({ roughness: 0.36, normalScale: new THREE.Vector2(0.8, 0.8), transparent: true });
    patch(skin, uniforms, /* glsl */ `
      vec4 S = strip(vP);
      if (gone(S.x, S.y)) discard;
      #include <map_fragment>
      float rim = 0.;
      if (gone(S.x - 1., 1.) && S.y < .5) rim = smoothstep(.085, .03, S.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .74, .42), rim * .85);
      diffuseColor.rgb *= 1. - .5 * under(vP, S.z);
      float px = length(fwidth(vP)) * uN / (P1 - P0) * .8;
      if (gone(S.x - 1., 1.)) diffuseColor.a *= smoothstep(0., px, S.y);
      if (gone(S.x + 1., 0.)) diffuseColor.a *= smoothstep(0., px, 1. - S.y);`);
    const meat = new THREE.MeshStandardMaterial({ roughness: 0.42 });
    meat.userData.uniforms = { uFlesh: { value: flesh } };
    patch(meat, uniforms, /* glsl */ `
      vec4 S = strip(vP);
      #include <map_fragment>
      vec3 tint = diffuseColor.rgb;
      float side = smoothstep(.5, .75, abs(normalize(vP).z));
      vec3 m = mix(texture2D(uFlesh, vP.zy * .62).rgb, texture2D(uFlesh, vP.xy * .62).rgb, side);
      float ridge = pow(abs(S.y * 2. - 1.), 9.);
      m = mix(m, m * (.55 + .75 * tint), .34 * ridge);
      float near = step(uCut, S.x + 1.) * smoothstep(.6, 1., S.y) + (1. - smoothstep(0., .16, S.y + max(0., S.x) * 3.)) + smoothstep(.05, 0., uCut - S.x);
      m *= 1. - .34 * clamp(near, 0., 1.);
      m *= 1. - .42 * under(vP, S.z);
      diffuseColor.rgb = m * 1.1;`, "uniform sampler2D uFlesh;\nuniform mat3 normalMatrix;\n");
    const peel = new THREE.MeshStandardMaterial({ roughness: 0.4 }), inside = new THREE.MeshStandardMaterial({ map: flesh, roughness: 0.5, color: new THREE.Color(1.16, 1.14, 1.08) });
    const dark = new THREE.MeshBasicMaterial({ color: "#16240c", transparent: true, opacity: 0.062, depthFunc: THREE.LessDepth, side: THREE.DoubleSide });
    const cutout = new THREE.MeshBasicMaterial({ color: "#16240c", transparent: true, opacity: 0.062, depthFunc: THREE.LessDepth });
    const ix = ribbonIndex(), g = new THREE.BufferGeometry(), out = { pos: new Float32Array(ix.count * 3), nor: new Float32Array(ix.count * 3), uv: new Float32Array(ix.count * 2) };
    g.setIndex(ix.index);
    for (const [n, a, k] of [["position", out.pos, 3], ["normal", out.nor, 3], ["uv", out.uv, 2]] as const) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
    g.addGroup(0, ix.skin, 0); g.addGroup(ix.skin, ix.flesh, 1);
    return { skin, meat, peel, inside, dark, cutout, ribbon: g, out };
  }, [flesh]);

  // Changing the variety gives the apple a quick turn and swaps its skin on the way round.
  useEffect(() => {
    let live = true;
    s.current.want = kind;
    look(kind, gl).then((l) => {
      if (!live) return;
      if (told.current && !pose) s.current.v += 15;
      setTimeout(() => {
        if (!live) return;
        for (const m of [kit.skin, kit.meat]) { const fresh = !m.map; m.map = l.map; if (fresh) m.needsUpdate = true; }
        if (!kit.skin.normalMap) kit.skin.needsUpdate = true;
        kit.skin.normalMap = l.bump;
        if (!kit.peel.map) kit.peel.needsUpdate = true;
        kit.peel.map = l.skin; s.current.key = ""; setNow(l);
        if (!told.current) { told.current = true; onReady(); }
      }, told.current ? 130 : 0);
    });
    return () => { live = false; };
  }, [kind, gl, kit, onReady, pose]);

  useEffect(() => {
    const read = () => { s.current.page = document.documentElement.scrollHeight; };
    const o = new ResizeObserver(read); o.observe(document.body); read();
    return () => o.disconnect();
  }, []);

  useFrame((_, step) => {
    const q = s.current, dt = Math.min(step, 0.05);
    if (!now || !root.current || !body.current) return;
    const f = fit(size.width, size.height, q.page || document.documentElement.scrollHeight), y = window.scrollY;
    if (!pose) {
      // a fast scroll makes the hanging apple twist a little, then it settles
      if (q.scroll >= 0) q.v += Math.max(-1.2, Math.min(1.2, (y - q.scroll) / size.height)) * 1.6;
      q.scroll = y;
      if (hand.held) { q.v = 0; q.spin = hand.turn; } else { q.v += (-(q.spin - Math.round(q.spin / TAU) * TAU) * 14 - q.v * 5) * dt; q.spin += q.v * dt; hand.turn = q.spin; }
    }
    const cut = pose ? pose.cut : cutAt(f, y), strips = pose?.strips ?? f.strips, drop = pose?.drop ?? f.pitch / f.R, face = pose ? pose.face : TAU * CURL * (cut - f.from) + 0.55 + q.spin;
    const cam = camera as THREE.PerspectiveCamera;
    if (!pose) {
      const tall = size.height / f.R, z = tall / 2 / Math.tan((FOV * Math.PI) / 360);
      if (Math.abs(cam.position.z - z) > 1e-4) { cam.position.set(0, 0, z); cam.near = z - 6; cam.far = z + 6; cam.updateProjectionMatrix(); }
      root.current.position.set((f.ax - size.width / 2) / f.R, -(f.ay - size.height / 2) / f.R, 0);
    }
    const key = [cut, face, strips, drop, now.shape.v, size.width, size.height].map((n) => n.toFixed(4)).join();
    if (key === q.key) return;
    q.key = key;
    uniforms.uN.value = strips; uniforms.uCut.value = cut; uniforms.uDrop.value = drop;
    writeRibbon(kit.out, now.shape, strips, cut, face, drop, pose?.reach ?? f.reach, pose?.still);
    for (const n of ["position", "normal", "uv"]) kit.ribbon.attributes[n].needsUpdate = true;
    body.current.rotation.y = TAU * cut - face;
    shade.current?.children.forEach((l) => { l.children[0].rotation.y = body.current!.rotation.y; });
  }, -1);

  useLayoutEffect(() => {
    const m = shade.current; if (!m) return;
    // Three copies from slightly different suns give the shadow a soft edge without a shadow map.
    m.children.forEach((l, i) => {
      const a = (SUN.x / SUN.z) * (1 + (i - 1) * 0.028), b = (SUN.y / SUN.z) * (1 + (1 - i) * 0.022), z = WALL + i * 0.01;
      l.matrixAutoUpdate = false; l.matrix.set(1, 0, -a, a * WALL, 0, 1, -b, b * WALL, 0, 0, 0, z, 0, 0, 0, 1); l.matrixWorldNeedsUpdate = true;
    });
  }, [now]);

  if (!now) return null;
  if (pose?.solid) kit.dark.opacity = 1;
  const ribbon = pose ? pose.ribbon : true, apple = pose ? pose.apple : true;
  return (
    <group ref={root}>
      <group ref={body} visible={apple}>
        <mesh geometry={now.geo} material={kit.skin} renderOrder={2} />
        <mesh geometry={now.geo} material={kit.meat} scale={1 - SKIN} />
      </group>
      <mesh geometry={kit.ribbon} material={[kit.peel, kit.inside]} frustumCulled={false} visible={ribbon && !pose?.solid} />
      {sun && (
        <group ref={shade}>
          {[0, 1, 2].map((i) => (
            <group key={i}>
              <mesh geometry={now.geo} material={kit.cutout} renderOrder={i * 2 - 8} frustumCulled={false} visible={apple} />
              <mesh geometry={kit.ribbon} material={kit.dark} renderOrder={i * 2 - 7} frustumCulled={false} visible={ribbon} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

export function Light() {
  const sky = useLoader(HDRLoader, "/tex/light.hdr"), { scene } = useThree();
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping; scene.environment = sky; scene.environmentIntensity = 0.95; scene.environmentRotation.set(0, 2.2, 0);
    return () => { scene.environment = null; };
  }, [sky, scene]);
  return (
    <>
      <hemisphereLight args={["#ffffff", "#dbe8a4", 0.75]} />
      <directionalLight position={SUN} intensity={2.3} color="#fff3dc" />
    </>
  );
}

export default function Scene({ kind, onReady, onSlow }: { kind: Kind; onReady: () => void; onSlow: () => void }) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const has = useCallback(() => setThere(true), []), done = useCallback(() => { setWarm(true); setTimeout(onReady, 80); }, [onReady]);
  return (
    <Canvas frameloop={there && !warm ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} camera={{ position: [0, 0, 12], fov: FOV, near: 1, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <Suspense fallback={null}>
        <Light />
        <Apple kind={kind} onReady={has} />
        {there && <Warm onReady={done} setDpr={setDpr} />}
      </Suspense>
      {warm && <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />}
    </Canvas>
  );
}
