"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rest, smooth, stage } from "@/lib/stage";
import { END, LAMPS, floor, front, lantern, path, rock } from "./canyon";
import { Pace, Warm } from "./Pace";

const NIGHT = "#1a0d16";
const tex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** Lit glass behind a pierced metal lattice */
const lattice = () => {
  const t = tex(128, 256, (x) => {
    const g = x.createRadialGradient(64, 170, 6, 64, 150, 150);
    g.addColorStop(0, "#fff6d6"); g.addColorStop(0.22, "#ffd27a"); g.addColorStop(0.6, "#f08a22"); g.addColorStop(1, "#8a3408");
    x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    x.strokeStyle = "#1c0d08"; x.lineWidth = 6;
    for (let j = -1; j < 5; j++) for (let i = -1; i < 3; i++) {
      const a = i * 64 + (j % 2 ? 32 : 0), b = j * 56 + 28;
      x.beginPath(); x.moveTo(a, b - 36); x.quadraticCurveTo(a + 6, b - 8, a + 32, b); x.quadraticCurveTo(a + 6, b + 8, a, b + 36); x.quadraticCurveTo(a - 6, b + 8, a - 32, b); x.quadraticCurveTo(a - 6, b - 8, a, b - 36); x.stroke();
    }
    x.lineWidth = 10; x.strokeRect(0, 0, 128, 256);
  });
  t.wrapS = THREE.RepeatWrapping; return t;
};
const glow = () => tex(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,178,84,.62)"); g.addColorStop(0.16, "rgba(255,138,48,.3)"); g.addColorStop(0.5, "rgba(214,84,24,.08)"); g.addColorStop(1, "rgba(160,50,10,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
/** What you see through the open door: a warm room, a woven hanging and a lamp */
const inside = () => tex(256, 512, (x) => {
  const g = x.createRadialGradient(128, 210, 10, 128, 250, 330);
  g.addColorStop(0, "#fff0c4"); g.addColorStop(0.18, "#ffc566"); g.addColorStop(0.55, "#d8701f"); g.addColorStop(1, "#5a1c0c");
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
});

function Rock() {
  const [r, s] = useLoader(THREE.TextureLoader, ["/tex/rock.webp", "/tex/sand.webp"]);
  const m = useMemo(() => {
    for (const t of [r, s]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
    return { rock: rock(), floor: floor(), front: front(), wall: new THREE.MeshBasicMaterial({ map: r, vertexColors: true }), sand: new THREE.MeshBasicMaterial({ map: s, vertexColors: true }), carved: new THREE.MeshLambertMaterial({ map: s, color: "#e8b9a0" }), door: inside() };
  }, [r, s]);
  return (
    <>
      <mesh geometry={m.rock} material={m.wall} />
      <mesh geometry={m.floor} material={m.sand} />
      <group position={[0, 0, -END]} scale={0.9}>
        <mesh geometry={m.front} material={m.carved} />
        <mesh position={[0, 1.3, -0.46]}><planeGeometry args={[1.5, 3]} /><meshBasicMaterial map={m.door} fog={false} toneMapped={false} /></mesh>
        <pointLight position={[-1.75, 0.9, 1.9]} color="#ff9440" intensity={4.6} distance={16} decay={1.5} />
        <pointLight position={[1.75, 0.9, 1.9]} color="#ff9440" intensity={4.6} distance={16} decay={1.5} />
        <hemisphereLight args={["#6f7fc4", "#5a2414", 0.22]} />
      </group>
    </>
  );
}

function Lamps() {
  const g = useMemo(lantern, []);
  const t = useMemo(() => ({ l: lattice(), g: glow() }), []);
  const frame = useRef<THREE.InstancedMesh>(null), glass = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", new THREE.Float32BufferAttribute(LAMPS.flatMap((l) => [l.p.x, 0.36, l.p.z]), 3));
    return b;
  }, []);
  useEffect(() => {
    const o = new THREE.Object3D();
    LAMPS.forEach((l, i) => { o.position.copy(l.p); o.position.y = 0.05; o.rotation.y = l.r; o.scale.setScalar(0.95 * (0.8 + l.k * 0.2)); o.updateMatrix(); frame.current!.setMatrixAt(i, o.matrix); glass.current!.setMatrixAt(i, o.matrix); });
    for (const m of [frame.current!, glass.current!]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, []);
  return (
    <>
      <instancedMesh ref={frame} args={[g.frame, undefined, LAMPS.length]}><meshStandardMaterial color="#4a2f1d" metalness={0.9} roughness={0.42} envMapIntensity={0.55} /></instancedMesh>
      <instancedMesh ref={glass} args={[g.glass, undefined, LAMPS.length]}><meshBasicMaterial map={t.l} side={THREE.DoubleSide} toneMapped={false} /></instancedMesh>
      <points geometry={pts}><pointsMaterial map={t.g} size={2.7} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></points>
    </>
  );
}

function Stars() {
  const g = useMemo(() => {
    let a = 5; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const p: number[] = [];
    for (let i = 0; i < 700; i++) p.push((r() - 0.5) * 60, 22 + r() * 16, 6 - r() * 75);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  }, []);
  return <points geometry={g}><pointsMaterial size={1.6} sizeAttenuation={false} color="#dfe6ff" transparent opacity={0.85} fog={false} toneMapped={false} /></points>;
}

/** Where the walker stands at each stop, in units along the path */
const AT = [0.2, 9.5, 18, 26, 32.6];
const P = new THREE.Vector3(), Q = new THREE.Vector3();
function Walk() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ t: -1, x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5), c = s.current, goal = rest(stage.p);
    c.t = c.t < 0 ? goal : c.t + (goal - c.t) * k;
    c.x += (stage.mx - c.x) * k * 0.4; c.y += (stage.my - c.y) * k * 0.4;
    const i = Math.min(AT.length - 2, Math.floor(c.t)), at = AT[i] + (AT[i + 1] - AT[i]) * (c.t - i);
    const last = smooth((c.t - 3) / 1), narrow = size.width < size.height;
    path(at, P); path(at + 4.6, Q);
    cam.position.set(P.x + c.x * 0.22, 1.5 + Math.sin(at * 2.1) * 0.035 * (1 - last) - last * 0.2, P.z);
    cam.lookAt(Q.x + c.x * 0.5, 1.75 + last * 0.55 + c.y * 0.25, Q.z);
    const fov = narrow ? 74 : 56; if (cam.fov !== fov) cam.fov = fov;
    const sx = narrow ? 0 : -0.13 - last * 0.06, sy = narrow ? 0.14 : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), rt = pm.fromScene(new RoomEnvironment(), 0.05);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [0, 1.5, 0], fov: 56, near: 0.08, far: 80 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.5; }}>
      <color attach="background" args={["#0d1030"]} />
      <fog attach="fog" args={[NIGHT, 7, 34]} />
      <Env />
      <Suspense fallback={null}>
        <Rock />
        <Lamps />
        <Stars />
        <Walk />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
