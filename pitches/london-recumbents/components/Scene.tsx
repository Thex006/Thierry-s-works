"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { rest, smooth, stage } from "@/lib/stage";
import { SPECS, buildBike, type Spec } from "./bike";
import { Pace, Warm } from "./Pace";

/**
 * One unit is about 40 cm. The park is a real 360 degree photo of a London park (Greenwich, by Poly Haven, CC0),
 * taken from EYE units above the path. The bikes stand on the path in front of that camera.
 */
const EYE = 4.1, FAR = 15, SPOT = new THREE.Vector3(0.4, EYE, 5.2);
/** How far the yellow bike has rolled, and how far through the page we are. */
const roll = { x: -1.8, t: 0 };

/** Small repeatable random numbers, so the page looks the same on every visit. */
function rng(seed: number) { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
function canvas(w: number, h: number, draw: (x: CanvasRenderingContext2D, r: () => number) => void, repeat: [number, number], srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, rng(7));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const tread = () => canvas(64, 128, (x) => {
  x.fillStyle = "#2b2c2b"; x.fillRect(0, 0, 64, 128);
  x.fillStyle = "#0d0e0d";
  for (const y of [0, 14, 114]) x.fillRect(0, y, 64, 3);
  x.fillRect(8, 3, 5, 11); x.fillRect(40, 3, 5, 11); x.fillRect(24, 117, 5, 11); x.fillRect(56, 117, 5, 11); x.fillRect(20, 17, 5, 10); x.fillRect(52, 100, 5, 14);
}, [36, 1]);
const mesh = () => canvas(32, 32, (x) => { x.fillStyle = "#26292b"; x.fillRect(0, 0, 32, 32); x.fillStyle = "#0a0c0d"; for (const [a, b] of [[8, 8], [24, 24], [24, 8], [8, 24]]) { x.beginPath(); x.arc(a, b, 4.2, 0, 7); x.fill(); } }, [2, 2]);

const paintMat = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.46, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.16 });
function useMats() {
  return useMemo(() => {
    const tr = tread(), me = mesh();
    return {
      yellow: paintMat("#ffcc08"), green: paintMat("#1f9a38"), red: paintMat("#b8130f"),
      wheel: paintMat("#ffc908"), grey: new THREE.MeshStandardMaterial({ color: "#8d9295", roughness: 0.5, metalness: 0.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#c9cdce", roughness: 0.28, metalness: 1 }),
      black: new THREE.MeshStandardMaterial({ color: "#17191a", roughness: 0.62 }),
      rubber: new THREE.MeshStandardMaterial({ map: tr, color: "#b9b4ab", roughness: 0.92 }),
      seat: new THREE.MeshStandardMaterial({ map: me, roughness: 0.85 }),
    };
  }, []);
}
type Mats = ReturnType<typeof useMats>;

/** The soft dark under each tyre and under the frame, as on an overcast day. */
let blot: THREE.CanvasTexture | null = null;
function softBlot() {
  if (blot) return blot;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(24,18,14,${((0.5 + 0.5 * Math.cos((Math.PI * i) / 12)) ** 1.5).toFixed(3)})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return (blot = new THREE.CanvasTexture(c));
}
function Contact({ s, axle }: { s: Spec; axle: number }) {
  const map = softBlot();
  const spots: [number, number, number, number, number][] = [
    [axle * 0.5, 0, axle + 2.6, 3.1, 0.5], [0, 0, 2.1, 2.9, 0.4],
    [0, -s.track, 0.95, 0.42, 0.95], [0, s.track, 0.95, 0.42, 0.95], [axle, 0, 0.95, 0.4, 0.95],
  ];
  return (
    <>
      {spots.map(([x, z, w, h, o], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012 + i * 0.002, z]} renderOrder={1}><planeGeometry args={[w, h]} /><meshBasicMaterial map={map} transparent opacity={o} depthWrite={false} toneMapped={false} /></mesh>
      ))}
    </>
  );
}

function Trike({ kind, paint, m, at }: { kind: keyof typeof SPECS; paint: "yellow" | "green" | "red"; m: Mats; at: () => number }) {
  const s = SPECS[kind];
  const g = useMemo(() => buildBike(s), [s]);
  const w = useRef<(THREE.Group | null)[]>([]);
  const crank = useRef<THREE.Group>(null);
  const pa = useRef<THREE.Mesh>(null), pb = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const d = at();
    w.current.forEach((n, i) => { if (n) n.rotation.z = -d / (i < 2 ? s.rear : s.front) + i; });
    const a = -d / s.front / 1.15 - 0.5;
    if (crank.current) crank.current.rotation.z = a;
    if (pa.current && pb.current) { pa.current.rotation.z = -a; pb.current.rotation.z = -a; }
  });
  const body = m[paint], rim = s.wheels === "mag" ? m.wheel : m.grey;
  return (
    <group position={[-1.95 * s.long, 0, 0]}>
      <Contact s={s} axle={g.axle} />
      <mesh castShadow receiveShadow geometry={g.paint} material={body} />
      <mesh castShadow receiveShadow geometry={g.guard} material={kind === "adult" ? m.black : body} />
      <mesh castShadow receiveShadow geometry={g.black} material={m.black} />
      <mesh castShadow geometry={g.metal} material={m.chrome} />
      <mesh castShadow receiveShadow geometry={g.seat} material={m.seat} />
      {[-1, 1].map((z, i) => (
        <group key={z} position={[0, s.rear, z * s.track]} ref={(e) => { w.current[i] = e; }}>
          <mesh castShadow receiveShadow geometry={g.rearTyre} material={m.rubber} /><mesh castShadow receiveShadow geometry={g.rearRim} material={rim} /><mesh geometry={g.hub} material={m.black} />
        </group>
      ))}
      <group position={[g.axle, s.front, 0]} ref={(e) => { w.current[2] = e; }}>
        <mesh castShadow receiveShadow geometry={g.frontTyre} material={m.rubber} /><mesh castShadow geometry={g.frontRim} material={s.spokes ? m.chrome : m.wheel} />
      </group>
      <group position={[g.bx, g.by, 0]} ref={crank}>
        <mesh castShadow geometry={g.crank} material={m.chrome} />
        <mesh ref={pa} geometry={g.pedal} material={m.black} position={[g.cr, 0, 0.62]} />
        <mesh ref={pb} geometry={g.pedal} material={m.black} position={[-g.cr, 0, -0.5]} />
      </group>
    </group>
  );
}

/** The photo, bent so its path lies flat under the wheels and the hill and trees stand around it. */
function parkShape(from: number, wide: number, top: number) {
  const rad = THREE.MathUtils.degToRad;
  const g = new THREE.SphereGeometry(FAR, 150, 120, Math.PI / 2 + rad(from), rad(wide), rad(top), rad(180 - top));
  g.scale(1, 1, -1);
  const p = g.getAttribute("position"), y1 = -EYE * 1.5;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y >= 0) continue;
    const f = y < y1 ? -EYE / y : 1 - (y * y) / (3 * y1 * y1);
    p.setXYZ(i, p.getX(i) * f, y * f, p.getZ(i) * f);
  }
  return g;
}
function Park() {
  const { scene, gl } = useThree();
  const [photo, back] = useLoader(THREE.TextureLoader, ["/tex/park.webp", "/tex/park-back.webp"]), sky = useLoader(HDRLoader, "/tex/park.hdr");
  const [front, behind] = useMemo(() => [parkShape(-115, 195, 40), parkShape(80, 165, 90)], []);
  useLayoutEffect(() => {
    for (const t of [photo, back]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; }
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 1.12;
    gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
    return () => { scene.environment = null; };
  }, [photo, back, sky, scene, gl]);
  return (
    <>
      <mesh geometry={front} position={SPOT} renderOrder={-1}><meshBasicMaterial map={photo} depthWrite={false} toneMapped={false} /></mesh>
      <mesh geometry={behind} position={SPOT} renderOrder={-1}><meshBasicMaterial map={back} depthWrite={false} toneMapped={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[17, 12]} /><shadowMaterial color="#1c130d" transparent opacity={0.34} depthWrite={false} /></mesh>
      <directionalLight position={[-2.5, 11, 3.5]} intensity={1.1} color="#fff6e2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 6, -6, 0.5, 24]} />
      </directionalLight>
    </>
  );
}

/** How far the yellow bike rolls on by each stop. */
const ALONG = [0, 0.35, 0.95, 1.25, 1.25];
function Fleet() {
  const m = useMats();
  const { gl } = useThree();
  const y = useRef<THREE.Group>(null), a = useRef<THREE.Group>(null), b = useRef<THREE.Group>(null);
  const last = useRef("");
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05);
    roll.t += (rest(stage.p) - roll.t) * (1 - Math.exp(-dt * 6));
    const i = Math.min(ALONG.length - 2, Math.floor(roll.t));
    const want = ALONG[i] + (ALONG[i + 1] - ALONG[i]) * smooth(roll.t - i);
    roll.x += (want - roll.x) * (1 - Math.exp(-dt * 2.4));
    const k = smooth((roll.t - 3) / 0.95);
    if (!y.current || !a.current || !b.current) return;
    y.current.position.x = roll.x;
    a.current.position.x = -13 + k * 13.6; b.current.position.x = -15 + k * 16.4;
    a.current.visible = b.current.visible = k > 0.001;
    // The shadows are only worked out again while a bike is moving.
    const now = `${roll.x.toFixed(3)} ${k.toFixed(3)}`;
    if (now !== last.current) { last.current = now; gl.shadowMap.needsUpdate = true; }
  });
  return (
    <>
      <group ref={y}><Trike kind="banana" paint="yellow" m={m} at={() => roll.x} /></group>
      <group ref={a} position={[-13, 0, 2.7]} scale={0.8}><Trike kind="mini" paint="green" m={m} at={() => (a.current?.position.x ?? 0) / 0.8} /></group>
      <group ref={b} position={[-15, 0, -2.5]} scale={1.12}><Trike kind="adult" paint="red" m={m} at={() => (b.current?.position.x ?? 0) / 1.12} /></group>
    </>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
const SHOTS: Shot[] = [
  { pos: [6.2, 2.5, 7.6], at: [0.3, 1.5, 0], sx: -0.2, sy: 0.16 },
  { pos: [-4.9, 3.3, 6.9], at: [-1.2, 1.95, 0], sx: -0.19, sy: 0.14 },
  { pos: [7.0, 2.4, 5.0], at: [1.5, 1.65, 0], sx: -0.23, sy: 0.14 },
  { pos: [2.7, 5.2, 7.0], at: [0.1, 1.95, 0], sx: -0.2, sy: 0.14 },
  { pos: [8.8, 4.3, 9.6], at: [0.2, 1.1, -0.2], sx: -0.18, sy: 0.17 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();

function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    s.current.x += (stage.mx - s.current.x) * k * 0.4;
    s.current.y += (stage.my - s.current.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(roll.t)), f = smooth(roll.t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f);
    T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height, narrow = asp < 1;
    const tight = narrow ? 0 : THREE.MathUtils.clamp((1240 - size.width) / 300, 0, 1);
    // On phones the lens gets wider instead of stepping back, so the camera stays on the path.
    const fov = narrow ? 36 + (1 - asp) * 52 : 36;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    A.sub(T).multiplyScalar(narrow ? 1.12 : Math.max(asp < 1.5 ? 1.15 : 1, 1 + tight * 0.3)).add(T);
    A.x += roll.x + s.current.x * 0.4; T.x += roll.x; A.y = Math.max(0.7, A.y + s.current.y * 0.25);
    cam.position.copy(A); cam.lookAt(T);
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.05, sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows="percentage" frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [6.2, 2.5, 7.6], fov: 36, near: 0.1, far: 70 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <Suspense fallback={null}>
        <Park />
        <Fleet />
        <Rig />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
