"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rest, smooth, stage } from "@/lib/stage";
import { SPECS, buildBike } from "./bike";
import { Pace, Warm } from "./Pace";

const GRASS = "#1f7a43";
const LOOP = 24; // the ground repeats every 24 units
const roll = { d: 0, t: 0 };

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

const asphalt = () => canvas(512, 512, (x, r) => {
  x.fillStyle = "#6c7370"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = 66 + r() * 95; x.fillStyle = `rgba(${v},${v + 2},${v - 2},${0.25 + r() * 0.5})`; const s = 1 + r() * 2.2; x.fillRect(r() * 512, r() * 512, s, s); }
}, [12, 4]);
const grass = () => canvas(512, 512, (x, r) => {
  x.fillStyle = GRASS; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) { const g = 96 + r() * 56; x.strokeStyle = `rgba(${g * 0.24},${g},${g * 0.52},.4)`; const a = r() * 512, b = r() * 512; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r() * 6 - 3, b - 3 - r() * 9); x.stroke(); }
}, [24, 8]);
/** Light falling through leaves. */
const dapple = () => canvas(1024, 512, (x, r) => {
  x.fillStyle = "rgba(8,38,26,.62)"; x.fillRect(0, 0, 1024, 512);
  x.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 520; i++) {
    const big = r() < 0.18, a = r() * 1024, b = r() * 512, s = big ? 34 + r() * 60 : 8 + r() * 24, o = big ? 0.75 : 0.35 + r() * 0.4;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-512, 0, 512]) {
      if (a + dx < -s || a + dx > 1024 + s || b + dy < -s || b + dy > 512 + s) continue;
      const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, s);
      g.addColorStop(0, `rgba(0,0,0,${o})`); g.addColorStop(0.6, `rgba(0,0,0,${o * 0.8})`); g.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = g; x.fillRect(a + dx - s, b + dy - s, s * 2, s * 2);
    }
  }
}, [4, 2]);
const tread = () => canvas(64, 128, (x) => {
  x.fillStyle = "#2b2c2b"; x.fillRect(0, 0, 64, 128);
  x.fillStyle = "#0d0e0d";
  for (const y of [0, 14, 114]) x.fillRect(0, y, 64, 3);
  x.fillRect(8, 3, 5, 11); x.fillRect(40, 3, 5, 11); x.fillRect(24, 117, 5, 11); x.fillRect(56, 117, 5, 11); x.fillRect(20, 17, 5, 10); x.fillRect(52, 100, 5, 14);
}, [36, 1]);
const mesh = () => canvas(32, 32, (x) => { x.fillStyle = "#26292b"; x.fillRect(0, 0, 32, 32); x.fillStyle = "#0a0c0d"; for (const [a, b] of [[8, 8], [24, 24], [24, 8], [8, 24]]) { x.beginPath(); x.arc(a, b, 4.2, 0, 7); x.fill(); } }, [2, 2]);

const paintMat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.02, envMapIntensity: 0.6 });
function useMats() {
  return useMemo(() => {
    const tr = tread(), me = mesh();
    return {
      yellow: paintMat("#ffc400"), green: paintMat("#2aa83c"), red: paintMat("#d01713"),
      wheel: paintMat("#ffbe00"), grey: new THREE.MeshStandardMaterial({ color: "#a3a8ab", roughness: 0.42, metalness: 0.55 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#d6dadb", roughness: 0.22, metalness: 1 }),
      black: new THREE.MeshStandardMaterial({ color: "#1a1c1d", roughness: 0.55 }),
      rubber: new THREE.MeshStandardMaterial({ map: tr, roughness: 0.82 }),
      seat: new THREE.MeshStandardMaterial({ map: me, roughness: 0.8 }),
    };
  }, []);
}
type Mats = ReturnType<typeof useMats>;

function Trike({ kind, paint, m }: { kind: keyof typeof SPECS; paint: "yellow" | "green" | "red"; m: Mats }) {
  const s = SPECS[kind];
  const g = useMemo(() => buildBike(s), [s]);
  const w = useRef<(THREE.Group | null)[]>([]);
  const crank = useRef<THREE.Group>(null);
  const pa = useRef<THREE.Mesh>(null), pb = useRef<THREE.Mesh>(null);
  useFrame(() => {
    w.current.forEach((n, i) => { if (n) n.rotation.z = -roll.d / (i < 2 ? s.rear : s.front) + i; });
    const a = -roll.d / s.front / 1.15;
    if (crank.current) crank.current.rotation.z = a;
    if (pa.current && pb.current) { pa.current.rotation.z = -a; pb.current.rotation.z = -a; }
  });
  const body = m[paint], rim = s.wheels === "mag" ? m.wheel : m.grey;
  return (
    <group position={[-1.95 * s.long, 0, 0]}>
      <mesh castShadow geometry={g.paint} material={body} />
      <mesh castShadow geometry={g.guard} material={kind === "adult" ? m.black : body} />
      <mesh geometry={g.black} material={m.black} />
      <mesh geometry={g.metal} material={m.chrome} />
      <mesh castShadow geometry={g.seat} material={m.seat} />
      {[-1, 1].map((z, i) => (
        <group key={z} position={[0, s.rear, z * s.track]} ref={(e) => { w.current[i] = e; }}>
          <mesh castShadow geometry={g.rearTyre} material={m.rubber} /><mesh castShadow geometry={g.rearRim} material={rim} /><mesh geometry={g.hub} material={m.black} />
        </group>
      ))}
      <group position={[g.axle, s.front, 0]} ref={(e) => { w.current[2] = e; }}>
        <mesh castShadow geometry={g.frontTyre} material={m.rubber} /><mesh geometry={g.frontRim} material={s.spokes ? m.chrome : m.wheel} />
      </group>
      <group position={[g.bx, g.by, 0]} ref={crank}>
        <mesh geometry={g.crank} material={m.chrome} />
        <mesh ref={pa} geometry={g.pedal} material={m.black} position={[g.cr, 0, 0.62]} />
        <mesh ref={pb} geometry={g.pedal} material={m.black} position={[-g.cr, 0, -0.5]} />
      </group>
    </group>
  );
}

function Ground() {
  const t = useMemo(() => ({ a: asphalt(), g: grass(), d: dapple() }), []);
  const move = useRef<THREE.Group>(null);
  const leaves = useMemo(() => {
    const r = rng(42), s = new THREE.Shape();
    s.moveTo(0, -0.09); s.quadraticCurveTo(0.075, 0, 0, 0.11); s.quadraticCurveTo(-0.075, 0, 0, -0.09);
    const g = new THREE.ShapeGeometry(s, 5);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.5);
    g.computeVertexNormals();
    const n = 150, im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n * 3);
    const o = new THREE.Object3D(), c = new THREE.Color(), pal = ["#c9782b", "#a8571f", "#d9a93a", "#7d6a2e", "#b8452a"];
    for (let i = 0; i < n; i++) {
      const edge = r() < 0.7, x = r() * LOOP, z = edge ? (r() < 0.6 ? -4.6 + r() * 1.6 : 4.2 + r() * 1.2) : r() * 8 - 4;
      o.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.4, r() * 6.3); o.scale.setScalar(0.7 + r() * 0.9);
      c.set(pal[Math.floor(r() * 5)]);
      for (let k = 0; k < 3; k++) { o.position.set(x + (k - 1) * LOOP, 0.03, z); o.updateMatrix(); im.setMatrixAt(i * 3 + k, o.matrix); im.setColorAt(i * 3 + k, c); }
    }
    im.frustumCulled = false;
    return im;
  }, []);
  useFrame(() => { if (move.current) move.current.position.x = -(roll.d % LOOP); });
  return (
    <group ref={move}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><planeGeometry args={[LOOP * 4, 32]} /><meshBasicMaterial map={t.g} toneMapped={false} /></mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[LOOP * 4, 9.6]} /><meshLambertMaterial map={t.a} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}><planeGeometry args={[LOOP * 4, 32]} /><meshBasicMaterial map={t.d} transparent depthWrite={false} toneMapped={false} /></mesh>
      <primitive object={leaves} />
    </group>
  );
}

function Fleet() {
  const m = useMats();
  const { gl } = useThree();
  const a = useRef<THREE.Group>(null), b = useRef<THREE.Group>(null);
  const last = useRef(-1);
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05);
    const goal = rest(stage.p);
    const before = roll.t;
    roll.t += (goal - roll.t) * (1 - Math.exp(-dt * 6));
    roll.d += dt * (1.1 - smooth((roll.t - 3.2) / 0.8) * 0.75) + Math.max(-0.1, roll.t - before) * 7;
    if (roll.d < 0) roll.d += LOOP * 50;
    const k = smooth((roll.t - 3) / 0.95);
    if (a.current && b.current) {
      a.current.position.x = -13 + k * 13.1; b.current.position.x = -17 + k * 16.6;
      a.current.visible = b.current.visible = k > 0.001;
    }
    // The shadows are only worked out again while a bike is moving into place.
    if (k !== last.current) { last.current = k; gl.shadowMap.needsUpdate = true; }
  });
  return (
    <>
      <Trike kind="banana" paint="yellow" m={m} />
      <group ref={a} position={[-13, 0, 2.7]} scale={0.8}><Trike kind="mini" paint="green" m={m} /></group>
      <group ref={b} position={[-17, 0, -2.9]} scale={1.12}><Trike kind="adult" paint="red" m={m} /></group>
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
  const { camera, size, scene } = useThree();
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
    A.sub(T).multiplyScalar(narrow ? 1.05 + (1 - asp) * 1.8 : Math.max(asp < 1.5 ? 1.15 : 1, 1 + tight * 0.35)).add(T);
    A.x += s.current.x * 0.5; A.y = Math.max(0.7, A.y + s.current.y * 0.3);
    cam.position.copy(A); cam.lookAt(T);
    const fog = scene.fog as THREE.Fog, far = A.distanceTo(T);
    fog.near = far + 4.5; fog.far = far + 20;
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.05, sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(new RoomEnvironment(), 0.03);
    scene.environment = rt.texture;
    gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows="percentage" frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [6.2, 2.5, 7.6], fov: 36, near: 0.1, far: 70 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.7; }}>
      <color attach="background" args={[GRASS]} />
      <fog attach="fog" args={[GRASS, 15, 30]} />
      <Env />
      <directionalLight position={[-3.5, 8, 5]} intensity={2.3} color="#fff0d2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 6, -6, 0.5, 24]} />
      </directionalLight>
      <hemisphereLight args={["#e6f4ff", "#3f7a50", 0.35]} />
      <Ground />
      <Fleet />
      <Rig />
      <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
      <Warm onReady={done} setDpr={setDpr} />
    </Canvas>
  );
}
