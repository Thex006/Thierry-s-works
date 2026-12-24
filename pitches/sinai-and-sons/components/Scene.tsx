"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { rest, smooth, stage, turn } from "@/lib/stage";
import { Pace, Warm } from "./Pace";

/** Sizes are in decimetres. Each piece stands on the shelf at its real height. */
const PIECES = [
  { file: "horse_statue_01", x: 0, face: 0.5 },
  { file: "mantel_clock_01", x: 5.6, face: 0 },
  { file: "antique_ceramic_vase_01", x: 11.2, face: 0 },
  { file: "marble_bust_01", x: 16.4, face: -0.35 },
];

function Pieces() {
  const gltf = useLoader(GLTFLoader, PIECES.map((p) => `/tex/${p.file}.glb`), (l) => { l.setMeshoptDecoder(MeshoptDecoder); });
  const { gl } = useThree(), refs = useRef<(THREE.Group | null)[]>([]), now = useRef([9, 9, 9, 9]);
  const blob = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#000"); g.addColorStop(0.55, "#000b"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.MeshBasicMaterial({ color: "#0a1210", map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.6, depthWrite: false });
  }, []);
  const parts = useMemo(() => gltf.map((g, i) => {
    const o = g.scene; o.position.set(0, 0, 0); o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    o.position.set(-c.x, -b.min.y, -c.z);
    o.traverse((n) => { const m = n as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; const t = m.material as THREE.MeshStandardMaterial; if (i === 0) { t.metalness = 0.8; t.color.set("#54402a"); t.roughness = 1.15; } for (const k of [t.map, t.normalMap, t.roughnessMap]) if (k) k.anisotropy = 4; } });
    return { o, s };
  }), [gltf]);
  useFrame((_, dt) => {
    let moved = false;
    PIECES.forEach((p, i) => {
      const goal = p.face + turn[i], a = now.current[i], v = a === 9 ? goal : a + (goal - a) * (1 - Math.exp(-Math.min(dt, 0.1) * 8));
      if (Math.abs(v - a) > 1e-4) { now.current[i] = v; refs.current[i]!.rotation.y = v; moved = true; }
    });
    if (moved) gl.shadowMap.needsUpdate = true;
  });
  return PIECES.map((p, i) => (
    <group key={p.file} position={[p.x, 0, 0]}>
      <group ref={(g) => { refs.current[i] = g; }} scale={10}><primitive object={parts[i].o} /></group>
      <mesh material={blob} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[parts[i].s.x * 13, parts[i].s.z * 13.5]} /></mesh>
    </group>
  ));
}

/** A marble shelf in front of a real Morris hanging. The cloth's pattern is a mirror image of itself, so half of it repeats without a seam. */
function Room() {
  const tex = useLoader(THREE.TextureLoader, ["cloth", "marble", "marble-r", "marble-n"].map((n) => `/tex/${n}.webp`));
  const sky = useLoader(HDRLoader, "/tex/room.hdr"), { scene, gl } = useThree(), n = useRef(0), sun = useRef<THREE.DirectionalLight>(null);
  const m = useMemo(() => {
    const [cloth, a, r, k] = tex;
    cloth.colorSpace = a.colorSpace = THREE.SRGBColorSpace;
    for (const t of tex) t.anisotropy = 8;
    cloth.wrapS = THREE.MirroredRepeatWrapping; cloth.repeat.set(80 / 2.66, 1);
    for (const t of [a, r, k]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(80 / 9, 0.55); }
    return {
      wall: new THREE.MeshLambertMaterial({ map: cloth, bumpMap: cloth, bumpScale: 0.6 }),
      top: new THREE.MeshStandardMaterial({ map: a, roughnessMap: r, normalMap: k, roughness: 0.55, color: "#f3efe9" }),
      under: new THREE.MeshLambertMaterial({ color: "#12383a" }),
    };
  }, [tex]);
  const shelf = useMemo(() => {
    const s = new THREE.Shape([[-3.1, 0], [2.42, 0], [2.5, -0.08], [2.5, -0.3], [2.36, -0.36], [2.3, -0.46], [2.12, -0.62], [1.9, -0.7], [1.9, -0.86], [-3.1, -0.86]].map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 80, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(48, 0, 0);
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 80, (p.getZ(i) + p.getY(i)) / 5.5);
    return g;
  }, []);
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping; scene.environment = sky; scene.environmentIntensity = 0.62;
    gl.shadowMap.autoUpdate = false;
    const l = sun.current!; l.target.position.set(8, 1, 0); scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [sky, scene, gl]);
  useFrame(() => { if (n.current++ < 5) gl.shadowMap.needsUpdate = true; });
  return (
    <>
      <mesh material={m.wall} position={[8, 6.2, -3]} receiveShadow><planeGeometry args={[80, 13.4]} /></mesh>
      <mesh geometry={shelf} material={m.top} castShadow receiveShadow />
      <mesh material={m.under} position={[8, -5.8, 1.5]} receiveShadow><planeGeometry args={[80, 10]} /></mesh>
      <hemisphereLight args={["#fff6e8", "#50605a", 0.75]} />
      <directionalLight ref={sun} castShadow position={[-3, 13, 15]} intensity={3.1} color="#fff0d8" shadow-mapSize={[4096, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.02} shadow-radius={4} shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-near={3} shadow-camera-far={40} />
    </>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
const SHOTS: Shot[] = [
  { pos: [7, 4.4, 24.5], at: [10.6, 2.35, 0], sx: -0.18, sy: 0.17 },
  { pos: [-1.4, 1.9, 7.4], at: [0, 1.12, 0], sx: -0.2, sy: 0.17 },
  { pos: [6.6, 2.4, 11.5], at: [5.6, 1.25, 0], sx: -0.2, sy: 0.17 },
  { pos: [9.6, 3.4, 13.6], at: [11.2, 2.15, 0], sx: -0.2, sy: 0.17 },
  { pos: [17.6, 3.6, 14.6], at: [16.4, 2.6, 0], sx: -0.2, sy: 0.17 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, s = useRef({ x: 0, y: 0, t: -1 });
  useFrame((_, dt) => {
    const goal = rest(stage.p), d = Math.min(dt, 0.1), q = s.current;
    q.t = q.t < 0 ? goal : q.t + (goal - q.t) * (1 - Math.exp(-d * 6));
    const k = 1 - Math.exp(-d * 5), t = Math.max(0, q.t);
    q.x += (stage.mx - q.x) * k * 0.4; q.y += (stage.my - q.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), f = smooth(t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f); T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height, narrow = asp < 1;
    A.sub(T).multiplyScalar(narrow ? 1.12 + (1 - asp) * 0.9 : asp < 2 ? 1 + (2 - asp) * 0.35 : 1);
    const far = A.length() * 0.045; A.add(T); A.x += q.x * far; A.y += q.y * far * 0.5;
    cam.position.copy(A); cam.lookAt(T);
    cam.setViewOffset(size.width, size.height, narrow ? 0 : (a.sx + (b.sx - a.sx) * f) * size.width, narrow ? (a.sy + (b.sy - a.sy) * f) * size.height : 0, size.width, size.height);
  }, -1);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [4, 4, 22], fov: 26, near: 0.5, far: 70 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={["#23464a"]} />
      <Suspense fallback={null}>
        <Rig />
        <Room />
        <Pieces />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
