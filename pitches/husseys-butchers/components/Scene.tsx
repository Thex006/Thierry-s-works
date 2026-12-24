"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clamp01, rest, smooth, stage } from "@/lib/stage";
import { Pace, Warm } from "./Pace";

/** Sizes are in decimetres. The page is one long sheet of butcher's paper, seen from above, and each stop is GAP further down. */
const GAP = 9;
const FLAT = [
  { file: "board", w: 6, h: 2.31, x: 0.35, z: 0.1, a: 0.06, y: 0.26 },
  { file: "rib", w: 4.9, h: 3.23, x: 0.1, z: GAP, a: -0.05, y: 0.08 },
  { file: "slate", w: 2.95, h: 4.32, x: 0, z: GAP * 2 + 0.05, a: 0.12, y: 0.15 },
  { file: "veg", w: 4.5, h: 4.33, x: 0.35, z: GAP * 3, a: -0.1, y: 0.3 },
];
const FILES = ["yellow_onion", "sweet_potato", "lemon", "food_apple_01", "food_avocado_01", "food_lime_01", "food_pomegranate_01"];
/** Long things lie on their side. */
const LIE = [false, true, true, false, true, true, false];
/** file, x, z from the stop, turn, stop, how far it rolls in from the right */
const LOOSE: [number, number, number, number, number, number][] = [
  [0, -2.1, -1.95, 0.4, 0, 0], [0, -1.2, -2.35, 2.1, 0, 0], [2, 2.6, 1.75, 0.8, 0, 0], [5, 1.8, 2.15, 2.4, 0, 0], [2, 3.7, 1.35, 3.5, 0, 0],
  [0, 3.1, 1.35, 1.2, 1, 5], [0, 2.5, 2.05, 4, 1, 6], [5, -2.4, -2.0, 0.3, 1, 0],
  [2, 2.25, -1.5, 0.9, 2, 5], [0, 2.45, 0.9, 2.2, 2, 6], [4, 2.15, 1.95, 0.6, 2, 7],
  [1, 3.1, -1.35, 0.7, 3, 6], [1, 3.6, -0.55, 0.45, 3, 7.5], [3, 2.9, 0.75, 0.2, 3, 5.5], [3, 3.75, 0.55, 1.9, 3, 7], [6, 3.3, 1.75, 0.6, 3, 8], [4, 2.35, 1.85, 2.6, 3, 6], [5, 1.75, 2.3, 1, 3, 5], [2, -1.6, -2.35, 2, 3, 0], [5, -2.35, -1.75, 0.9, 3, 0], [0, -0.8, -2.55, 1.4, 3, 0],
];

function Food() {
  const tex = useLoader(THREE.TextureLoader, FLAT.map((f) => `/tex/${f.file}.webp`));
  const gltf = useLoader(GLTFLoader, FILES.map((f) => `/tex/${f}.glb`), (l) => { l.setMeshoptDecoder(MeshoptDecoder); });
  const { gl } = useThree(), refs = useRef<(THREE.Group | null)[]>([]), last = useRef(-1);
  const flat = useMemo(() => tex.map((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.06, shadowSide: THREE.DoubleSide }); }), [tex]);
  const items = useMemo(() => LOOSE.map(([f, , , turn]) => {
    const o = new THREE.Group(); o.add(gltf[f].scene.clone(true)); if (LIE[f]) o.children[0].rotation.x = Math.PI / 2; o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    o.position.sub(c); o.traverse((n) => { const m = n as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; const t = m.material as THREE.MeshStandardMaterial; t.envMapIntensity = 1.5; if (f < 2) t.color.setScalar(1.5); } });
    return { o, r: (s.y * 11) / 2, turn, round: Math.max(s.x, s.z) / s.y < 1.5 };
  }), [gltf]);
  useFrame(() => {
    const t = Math.max(0, rest(stage.p));
    if (Math.abs(t - last.current) < 1e-4) return;
    last.current = t; gl.shadowMap.needsUpdate = true;
    LOOSE.forEach(([, x, z, , stop, far], i) => {
      const g = refs.current[i], it = items[i]; if (!g) return;
      const k = 1 - smooth(clamp01((t - stop + 0.72) / 0.72)), d = far * k * k;
      g.position.set(x + d, it.r, z + stop * GAP + d * 0.12);
      g.rotation.z = it.round ? -d / it.r : 0;
    });
  });
  return (
    <>
      {FLAT.map((f, i) => (
        <mesh key={f.file} material={flat[i]} position={[f.x, f.y, f.z]} rotation={[-Math.PI / 2, 0, f.a]} castShadow receiveShadow renderOrder={1}><planeGeometry args={[f.w, f.h]} /></mesh>
      ))}
      {items.map((it, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g; }}><group rotation={[0, it.turn, 0]} scale={11}><primitive object={it.o} /></group></group>
      ))}
    </>
  );
}

function Paper() {
  const [map, bump] = useLoader(THREE.TextureLoader, ["/tex/paper.webp", "/tex/paper-n.webp"]);
  const sky = useLoader(HDRLoader, "/tex/room.hdr"), { scene, gl, camera } = useThree(), n = useRef(0), sun = useRef<THREE.DirectionalLight>(null);
  const mat = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(4, 5.7); t.anisotropy = 8; }
    return new THREE.MeshLambertMaterial({ map, normalMap: bump, normalScale: new THREE.Vector2(5, 5), color: "#ffb9ac" });
  }, [map, bump]);
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping; scene.environment = sky; scene.environmentIntensity = 1; gl.shadowMap.autoUpdate = false;
    const l = sun.current!; scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [sky, scene, gl]);
  useFrame(() => {
    const l = sun.current!, z = Math.round(camera.position.z * 2) / 2 - 4;
    if (Math.abs(l.target.position.z - z) > 0.01 || n.current < 5) { n.current++; l.target.position.set(0, 0, z); l.position.set(-7, 11, z - 7); l.target.updateMatrixWorld(); gl.shadowMap.needsUpdate = true; }
  });
  return (
    <>
      <mesh material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, GAP * 1.5]} receiveShadow><planeGeometry args={[42, 60]} /></mesh>
      <hemisphereLight args={["#ffffff", "#ffe9df", 1.25]} />
      <directionalLight ref={sun} castShadow intensity={2.75} color="#fff6ea" shadow-mapSize={[2048, 1536]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-radius={3} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={2} shadow-camera-far={32} />
    </>
  );
}

function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, s = useRef({ x: 0, y: 0, t: -1 });
  useFrame((_, dt) => {
    const goal = rest(stage.p), d = Math.min(dt, 0.1), q = s.current;
    q.t = q.t < 0 ? goal : q.t + (goal - q.t) * (1 - Math.exp(-d * 7));
    const k = (1 - Math.exp(-d * 5)) * 0.4; q.x += (stage.mx - q.x) * k; q.y += (stage.my - q.y) * k;
    const asp = size.width / size.height, narrow = asp < 1, z = q.t * GAP;
    const far = 13.6 * (narrow ? 1.02 + (1 - asp) * 1.1 : asp < 2 ? 1 + (2 - asp) * 0.35 : 1);
    cam.position.set(q.x * 0.7, far * 0.94, z + far * 0.34 - q.y * 0.4); cam.lookAt(0, 0, z);
    cam.setViewOffset(size.width, size.height, narrow ? 0 : -0.215 * size.width, narrow ? 0.17 * size.height : -0.045 * size.height, size.width, size.height);
  }, -1);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [0, 13, 5], fov: 25, near: 1, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={["#f3ada0"]} />
      <Suspense fallback={null}>
        <Rig />
        <Paper />
        <Food />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
