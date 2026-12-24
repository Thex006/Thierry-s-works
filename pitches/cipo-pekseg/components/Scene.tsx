"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import type { BreadId } from "@/lib/content";
import { rest, smooth, stage } from "@/lib/stage";
import { BREADS, RACK, RACKS, frameGeo, loaves, paperGeo, trayGeo, unpack, wheelGeo, type Loaf, type Spot } from "./rack";
import { Pace, Warm } from "./Pace";

const HAZE = "#dfe1df";
/** How far out of focus the wall behind the rack is, as in a photo taken from this close. */
const focus = { value: 2.4 };
/** Where the camera is between the stops. */
const view = { t: 0 };
/** The room's soft light, worked out once from the photographed workshop, so most surfaces don't have to look it up for every pixel. */
const ROOM = { value: [[1.3714, 1.3910, 1.4211], [0.6612, 0.6896, 0.7188], [0.6008, 0.6243, 0.6443], [1.0800, 1.1267, 1.1852], [0.6801, 0.7057, 0.7441], [0.3896, 0.3988, 0.4111], [-0.0308, -0.0378, -0.0564], [0.5299, 0.5522, 0.5740], [0.7211, 0.7557, 0.8038]].map((c) => new THREE.Vector3(...(c as [number, number, number])).multiplyScalar(1.15)) };
function matte(o: THREE.MeshLambertMaterialParameters, blur = false) {
  const m = new THREE.MeshLambertMaterial(o);
  m.onBeforeCompile = (s) => {
    s.uniforms.uRoom = ROOM; s.uniforms.uFocus = focus;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uRoom[9]; uniform float uFocus;")
      .replace("#include <lights_fragment_maps>", "irradiance += max(shGetIrradianceAt(inverseTransformDirection(geometryNormal, viewMatrix), uRoom), vec3(0.0));");
    if (blur) s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "diffuseColor *= texture2D(map, vMapUv, uFocus);")
      .replace("#include <normal_fragment_maps>", "vec3 mapN = texture2D(normalMap, vNormalMapUv, uFocus).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN);");
  };
  m.customProgramCacheKey = () => `matte${blur}`;
  return m;
}
const SHINE: Partial<Record<BreadId, number>> = { croissant: 0.5, taska: 0.52 };

function useMats() {
  const files = [...BREADS, ...BREADS.map((b) => `${b}-n`), "tile", "tile-n", "floor", "floor-n", "steel-r", "steel-n"];
  const tex = useLoader(THREE.TextureLoader, files.map((n) => `/tex/${n}.webp`));
  return useMemo(() => {
    const t = Object.fromEntries(files.map((n, i) => [n, tex[i]])) as Record<string, THREE.Texture>, v = (x: number) => new THREE.Vector2(x, x);
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    for (const n of [...BREADS, "tile", "floor"]) t[n].colorSpace = THREE.SRGBColorSpace;
    for (const n of files) t[n].anisotropy = 8;
    for (const [n, x, y] of [["tile", 7, 3], ["tile-n", 7, 3], ["floor", 7, 4], ["floor-n", 7, 4], ["steel-r", 1, 1], ["steel-n", 1, 1]] as const) { t[n].wrapS = t[n].wrapT = THREE.RepeatWrapping; t[n].repeat.set(x, y); }
    return {
      bread: Object.fromEntries(BREADS.map((b) => [b, SHINE[b] ? std({ map: t[b], normalMap: t[`${b}-n`], roughness: SHINE[b] }) : matte({ map: t[b], normalMap: t[`${b}-n`] })])) as unknown as Record<BreadId, THREE.Material>,
      wall: matte({ map: t.tile, normalMap: t["tile-n"], normalScale: v(0.9) }, true),
      floor: std({ map: t.floor, normalMap: t["floor-n"], normalScale: v(0.5), roughness: 0.42, color: "#e6e3e0" }),
      steel: std({ color: "#eceff0", metalness: 1, roughness: 0.66, roughnessMap: t["steel-r"], normalMap: t["steel-n"], normalScale: v(0.12) }),
      tray: std({ color: "#c4c6c7", metalness: 1, roughness: 0.95, roughnessMap: t["steel-r"], normalMap: t["steel-n"], normalScale: v(0.3), side: THREE.DoubleSide }),
      paper: matte({ color: "#d8c3a2" }),
      rubber: std({ color: "#3a3b3d", roughness: 0.7 }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex]);
}
type Mats = ReturnType<typeof useMats>;

/** A soft dark spot, so each loaf sits on its tray instead of floating over it. */
function spot() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#000"); g.addColorStop(0.62, "#000c"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function Many({ geo, mat, at, cast = true, tint }: { geo: THREE.BufferGeometry; mat: THREE.Material; at: THREE.Matrix4[]; cast?: boolean; tint?: (i: number, c: THREE.Color) => void }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const c = new THREE.Color(), o = ref.current!;
    at.forEach((m, i) => { o.setMatrixAt(i, m); if (tint) { tint(i, c); o.setColorAt(i, c); } });
    o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere();
  }, [at, tint]);
  return <instancedMesh ref={ref} args={[geo, mat, at.length]} castShadow={cast} receiveShadow />;
}

function Loaves({ id, loaf, spots, m, blob }: { id: BreadId; loaf: Loaf; spots: Spot[]; m: Mats; blob: THREE.Material }) {
  const geo = loaf.near, group = useRef<THREE.Group>(null);
  useFrame(() => { const o = group.current!.children[0] as THREE.InstancedMesh, g = view.t > 3.55 ? loaf.far : loaf.near; if (o.geometry !== g) o.geometry = g; });
  const at = useMemo(() => spots.map((s) => s.m), [spots]);
  const under = useMemo(() => { const f = new THREE.Matrix4(); return spots.map((s) => { const b = geo.boundingBox!, k = (b.max.x - b.min.x), d = (b.max.z - b.min.z); return s.m.clone().multiply(f.makeScale(k * 1.22, 1, d * 1.22).setPosition(0, 0.012, 0)); }); }, [spots, geo]);
  const flat = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const tint = useCallback((i: number, c: THREE.Color) => { const s = spots[i], w = 0.93 + s.tint * 0.1; c.setRGB(s.shade * w * 1.02, s.shade * w * (0.985 + s.tint * 0.02), s.shade * w * (0.95 + s.tint * 0.05)); }, [spots]);
  return <group ref={group}><Many geo={geo} mat={m.bread[id]} at={at} tint={tint} /><Many geo={flat} mat={blob} at={under} cast={false} /></group>;
}

function Racks({ m }: { m: Mats }) {
  const buf = useLoader(THREE.FileLoader, "/tex/breads.bin", (l) => l.setResponseType("arraybuffer")) as ArrayBuffer;
  const d = useMemo(() => {
    const geo = unpack(buf), size = Object.fromEntries(BREADS.map((b) => [b, geo[b].near.boundingBox!.getSize(new THREE.Vector3())])) as Record<BreadId, THREE.Vector3>;
    const levels = RACKS[0].load.map((l) => l[0]), trays: THREE.Matrix4[] = [], frames: THREE.Matrix4[] = [], wheels: THREE.Matrix4[] = [];
    for (const k of RACKS) {
      const b = new THREE.Matrix4().makeRotationY(k.turn).setPosition(...k.at); frames.push(b);
      for (const y of levels) trays.push(new THREE.Matrix4().makeTranslation(0, y, Math.sin(y * 7.7 + k.at[0]) * 0.05).premultiply(b));
      [[-1, -1, 0.5], [1, -1, 1.2], [-1, 1, -0.4], [1, 1, 0.3]].forEach(([x, z, r]) => wheels.push(new THREE.Matrix4().makeRotationY(r).setPosition((x * RACK.w) / 2, 0.62, (z * RACK.d) / 2).premultiply(b)));
    }
    return { geo, at: loaves(size), trays, frames, wheels, tray: trayGeo(), paper: paperGeo(), frame: frameGeo(levels), wheel: wheelGeo(), blob: new THREE.MeshBasicMaterial({ color: "#2a1405", map: spot(), transparent: true, opacity: 0.62, depthWrite: false }) };
  }, [buf]);
  return (
    <>
      <Many geo={d.frame} mat={m.steel} at={d.frames} />
      <Many geo={d.tray} mat={m.tray} at={d.trays} />
      <Many geo={d.paper} mat={m.paper} at={d.trays} cast={false} />
      <Many geo={d.wheel.tyre} mat={m.rubber} at={d.wheels} /><Many geo={d.wheel.fork} mat={m.steel} at={d.wheels} />
      {d.at.map((b, i) => <Loaves key={i} id={b.id} loaf={d.geo[b.id]} spots={b.spots} m={m} blob={d.blob} />)}
    </>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number; blur: number };
const SHOTS: Shot[] = [
  { pos: [-3.5, 19.5, 9.9], at: [0.1, 15.9, 0.2], sx: -0.21, sy: 0.17, blur: 3.1 },
  { pos: [4.2, 15.6, 10.8], at: [0, 13.7, 0.4], sx: -0.21, sy: 0.17, blur: 3.1 },
  { pos: [-3.4, 12.6, 10.6], at: [0, 10.5, 0.5], sx: -0.21, sy: 0.17, blur: 3.1 },
  { pos: [3.8, 8.9, 10.8], at: [0, 6.8, 0.5], sx: -0.21, sy: 0.17, blur: 3.1 },
  { pos: [-7.5, 11.2, 34], at: [2.6, 9.3, 0], sx: -0.17, sy: 0.15, blur: 0.2 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, s = useRef({ x: 0, y: 0, t: -1 });
  useFrame((_, dt) => {
    const goal = rest(stage.p), d = Math.min(dt, 0.1), q = s.current;
    q.t = q.t < 0 ? goal : q.t + (goal - q.t) * (1 - Math.exp(-d * 6));
    const k = 1 - Math.exp(-d * 5), t = Math.max(0, q.t); view.t = t;
    q.x += (stage.mx - q.x) * k * 0.4; q.y += (stage.my - q.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), f = smooth(t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f); T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    focus.value = a.blur + (b.blur - a.blur) * f;
    const asp = size.width / size.height, narrow = asp < 1;
    A.sub(T).multiplyScalar(narrow ? 1.02 + (1 - asp) * 1.1 : asp < 2 ? 1 + (2 - asp) * 0.42 : 1);
    const far = A.length() * 0.05; A.add(T); A.x += q.x * far; A.y += q.y * far * 0.6;
    cam.position.copy(A); cam.lookAt(T);
    cam.setViewOffset(size.width, size.height, narrow ? 0 : (a.sx + (b.sx - a.sx) * f) * size.width, narrow ? (a.sy + (b.sy - a.sy) * f) * size.height : 0, size.width, size.height);
  }, -1);
  return null;
}

/** The tiled wall and floor, lit by the morning sun and by a photographed workshop with big windows. */
function Room({ m }: { m: Mats }) {
  const sky = useLoader(HDRLoader, "/tex/bakery.hdr"), { scene, gl } = useThree(), n = useRef(0), sun = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 1.15; scene.environmentRotation.set(0, 0, 0);
    gl.shadowMap.autoUpdate = false;
    const l = sun.current!; l.target.position.set(3, 8, 0); scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [sky, scene, gl]);
  // Nothing on the rack moves, so its shadows are only drawn once.
  useFrame(() => { if (n.current++ < 5) gl.shadowMap.needsUpdate = true; });
  return (
    <>
      <mesh material={m.wall} position={[4, 18, -4.4]} receiveShadow><planeGeometry args={[84, 36]} /></mesh>
      <mesh material={m.floor} position={[4, 0, 19.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[84, 48]} /></mesh>
      <directionalLight ref={sun} castShadow position={[-13, 27, 21]} intensity={3} color="#ffe8c9" shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={3} shadow-camera-left={-13} shadow-camera-right={17} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-near={5} shadow-camera-far={60} />
    </>
  );
}
function Model() { const m = useMats(); return <><Racks m={m} /><Room m={m} /></>; }

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3.6, 19, 11], fov: 30, near: 0.5, far: 90 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={[HAZE]} />
      <Suspense fallback={null}>
        <Rig />
        <Model />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
