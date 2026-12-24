"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import edges from "@/lib/edges.json";
import { FRAMES, type FrameId } from "@/lib/content";
import { STEPS, clamp01, rest, smooth, stage } from "@/lib/stage";
import { Pace, Warm } from "./Pace";

type Put = { id: FrameId; at: [number, number]; size: number; tilt?: number; inside?: boolean };

/** One long wall, hung the way a frame shop hangs it: big ones first, small ones in the gaps and inside the big ones. */
const WALL: Put[] = [
  { id: "swept", at: [0, 0], size: 3 }, { id: "ivory", at: [0.02, -0.1], size: 1.42, inside: true, tilt: -0.012 },
  { id: "gilt", at: [2.5, 0.92], size: 1.9, tilt: 0.008 }, { id: "tramp", at: [2.45, -0.72], size: 1.7 },
  { id: "mirror", at: [5.05, 0.72], size: 2.6 }, { id: "acanthus", at: [4.5, -1.22], size: 1.5, tilt: -0.01 }, { id: "scroll", at: [6.15, -1.4], size: 1.65 },
  { id: "plaster", at: [7.72, 1.18], size: 1.7, tilt: 0.01 }, { id: "rococo", at: [8.3, -0.88], size: 2.4 }, { id: "ivory", at: [9.55, 1.25], size: 1.55 },
  { id: "wreath", at: [12.1, 0], size: 3.3 },
  { id: "white", at: [15.0, 0.88], size: 1.7 }, { id: "tramp", at: [15.0, -0.82], size: 1.5, tilt: 0.012 },
  { id: "moorish", at: [17.4, 0], size: 3 }, { id: "acanthus", at: [17.42, 0.05], size: 1.5, inside: true, tilt: 0.01 },
  { id: "gilt", at: [19.85, 0.98], size: 1.75, tilt: -0.008 }, { id: "scroll", at: [19.75, -0.82], size: 1.6 },
  { id: "louis", at: [23.4, 0], size: 4 },
];
const END = 23.4;

const geoHi = new THREE.PlaneGeometry(1, 1, 110, 110);
const geoLo = new THREE.PlaneGeometry(1, 1, 60, 60);

/** The sides of a frame, from its traced outline: straight back from the carved edge to the wall. */
function sides(id: FrameId, thick: number, relief: number) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  for (const ring of (edges as Record<FrameId, number[][]>)[id]) {
    const n = ring.length / 3, base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const k = (i % n) * 3, u = ring[k], v = ring[k + 1];
      for (const z of [thick + ring[k + 2] * relief, 0]) { pos.push(u - 0.5, v - 0.5, z); uv.push(0.5 + (u - 0.5) * 0.985, 0.5 + (v - 0.5) * 0.985); const c = z ? 1 : 0.35; col.push(c, c, c); }
      if (i < n) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A real frame from the shop's own photos, given back its depth. */
function Frame({ put }: { put: Put }) {
  const { id, at, size, tilt = 0, inside } = put;
  const f = FRAMES[id];
  const [map, height, normal] = useTexture([`/frames/${id}.webp`, `/frames/${id}_h.webp`, `/frames/${id}_n.webp`]);
  const long = Math.max(f.w, f.h), w = (size * f.w) / long, h = (size * f.h) / long;
  // Centre the opening, not the photo.
  const cx = ((f.hole[0] + f.hole[2]) / 2 - 0.5) * w, cy = (0.5 - (f.hole[1] + f.hole[3]) / 2) * h;
  const thick = inside ? 0.05 : 0.1, relief = size * 0.05;
  const [front, side, edge] = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = normal.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({
      map, displacementMap: height, displacementScale: relief, normalMap: normal, normalScale: new THREE.Vector2(0.6, 0.6),
      color: "#f3e2c4", roughness: 0.52, metalness: 0.18, alphaTest: 0.5, envMapIntensity: 0.7,
    });
    m.alphaToCoverage = true;
    const s = new THREE.MeshStandardMaterial({ map, vertexColors: true, color: "#8d6f55", roughness: 0.8, side: THREE.DoubleSide });
    return [m, s, sides(id, thick, relief)];
  }, [map, height, normal, relief, thick, id]);
  return (
    <group position={[at[0] - cx, at[1] - cy, 0]} rotation={[0, 0, tilt]} scale={[w, h, 1]}>
      <mesh castShadow receiveShadow geometry={size > 2.3 ? geoHi : geoLo} material={front} position={[0, 0, thick]} />
      <mesh castShadow receiveShadow geometry={edge} material={side} />
    </group>
  );
}

/** The painted wall, brighter under each picture lamp. */
function Room() {
  const { scene, gl } = useThree();
  const [paint, bumps] = useTexture(["/tex/wall.webp", "/tex/wall-n.webp"]);
  const sky = useLoader(HDRLoader, "/tex/room.hdr");
  const lamp = useRef<THREE.DirectionalLight>(null), n = useRef(0);
  const wall = useMemo(() => {
    const g = new THREE.PlaneGeometry(64, 22, 256, 88), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 9, y = p.getY(i);
      let v = 0.5;
      for (const [lx, r] of [[0.6, 3.6], [6.6, 4], [12.1, 3.1], [17.5, 3.4], [23.4, 3.6]]) v += 0.62 * Math.exp(-(((x - lx) / r) ** 2) - ((y - 0.7) / (y > 0.7 ? 2.4 : 3.4)) ** 2);
      v = Math.min(1.08, v); c.set([v, v * (0.94 + 0.06 * v), v * (0.86 + 0.14 * v)], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  }, []);
  useLayoutEffect(() => {
    for (const t of [paint, bumps]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 3.1); t.anisotropy = 8; t.needsUpdate = true; }
    paint.colorSpace = THREE.SRGBColorSpace;
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 0.8; scene.environmentRotation.set(0, -1.9, 0);
    gl.shadowMap.autoUpdate = false;
    const l = lamp.current!; l.target.position.set(9, 0, 0); scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [paint, bumps, sky, scene, gl]);
  // Nothing on the wall moves, so its shadows are drawn once.
  useFrame(() => { if (n.current++ < 4) gl.shadowMap.needsUpdate = true; });
  return (
    <>
      <mesh receiveShadow geometry={wall} position={[9, 0, 0]}><meshStandardMaterial vertexColors map={paint} normalMap={bumps} color="#f4b62e" roughness={0.88} /></mesh>
      <directionalLight ref={lamp} castShadow position={[4.5, 9, 9]} intensity={2.1} color="#fff0d8" shadow-mapSize={[4096, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.01} shadow-radius={4}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={2} shadow-camera-far={28} />
    </>
  );
}

/** The real shopfront waits inside the last frame. */
function Shopfront() {
  const map = useTexture("/shop/shopfront.webp");
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const w = 2.5;
  return <mesh position={[END, 0, 0.03]}><planeGeometry args={[w, (w * 1228) / 1552]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>;
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number };
const SHOTS: Shot[] = [
  { pos: [-1.7, 0.35, 5.6], at: [0.9, 0, 0], sx: -0.225 },
  { pos: [5.0, 0.1, 6.3], at: [6.7, -0.05, 0], sx: -0.06 },
  { pos: [13.9, 0.75, 3.9], at: [12.2, 0, 0.1], sx: -0.13 },
  { pos: [15.9, -0.75, 2.7], at: [17.2, 0.15, 0], sx: -0.12 },
  { pos: [15.6, 0.2, 6.2], at: [19.2, 0, 0], sx: -0.05 },
  { pos: [END, 0, 3.35], at: [END, 0, 0], sx: 0 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const m = useRef({ x: 0, y: 0, t: -1 });
  useFrame((_, dt) => {
    const s = m.current, k = 1 - Math.exp(-Math.min(dt, 0.1) * 5), goal = rest(stage.p);
    s.t = s.t < 0 ? goal : s.t + (goal - s.t) * k;
    s.x += (stage.mx - s.x) * k * 0.4;
    s.y += (stage.my - s.y) * k * 0.4;
    const i = Math.min(STEPS - 1, Math.floor(s.t)), f = smooth(clamp01(s.t - i)), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f);
    T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    // Step back from the wall in the middle of each move, as you would between two pictures.
    A.z += Math.sin(f * Math.PI) * 0.7;
    const asp = size.width / size.height, narrow = asp < 1, last = Math.max(0, s.t - (STEPS - 1));
    if (narrow) { A.x -= (A.x - T.x) * 0.5; if (i === 0) T.x -= 0.7 * (1 - f); }
    A.sub(T).multiplyScalar(narrow ? (1.12 + (1 - asp) * 0.9) * (1 + last * 0.85) : 1 + THREE.MathUtils.clamp((1.5 - asp) * 0.6, 0, 0.3)).add(T);
    A.x += s.x * 0.35; A.y += s.y * 0.2;
    cam.position.copy(A);
    cam.lookAt(T);
    const room = i === 0 ? THREE.MathUtils.clamp((1.62 - asp) * 0.9, 0, 0.16) * (1 - f) : 0;
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - room, sy = narrow ? 0.2 - last * 0.2 : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={warm && active ? "always" : "never"}
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [-1.7, 0.35, 5.6], fov: 42, near: 0.1, far: 80 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}
    >
      <color attach="background" args={["#a8741a"]} />
      <Suspense fallback={null}>
        <Rig />
        <Room />
        {WALL.map((p, i) => <Frame key={i} put={p} />)}
        <Shopfront />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
