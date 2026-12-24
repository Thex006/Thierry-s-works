"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { dishes } from "@/lib/content";
import { STEP, turn } from "@/lib/turn";
import { EDGE, FAR, PITCH, RING, view } from "@/lib/view";
import { Pace, Warm } from "./Pace";

const SHEET = 2.7 * 2;
/** The same camera the 2D version works out by hand. */
function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, lean = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const l = lean.current, k = 1 - Math.exp(-Math.min(dt, 0.1) * 3); l.x += (turn.mx - l.x) * k; l.y += (turn.my - l.y) * k;
    cam.position.set(l.x * 0.34, FAR * Math.sin(PITCH) + l.y * 0.2, RING + FAR * Math.cos(PITCH)); cam.lookAt(0, 0, RING);
  }, -1);
  useMemo(() => {
    const v = view(size.width, size.height);
    cam.fov = (2 * Math.atan(size.height / 2 / v.f) * 180) / Math.PI;
    cam.position.set(0, FAR * Math.sin(PITCH), RING + FAR * Math.cos(PITCH));
    cam.lookAt(0, 0, RING);
    cam.setViewOffset(size.width, size.height, size.width / 2 - v.cx, size.height / 2 - v.cy, size.width, size.height);
  }, [cam, size]);
  return null;
}

/** A dim dining room with a tall window on the left, drawn once and used only for reflections. */
function Room() {
  const { gl, scene } = useThree();
  useMemo(() => {
    const room = new THREE.Scene(), add = (w: number, h: number, p: [number, number, number], c: string, k: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m);
    };
    room.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: "#241510", side: THREE.BackSide })));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) add(1.05, 1.9, [-3.2 + i * 1.3, 9.4 + j * 1.75, -9.6 + j * 1.5], "#fff0dc", 4.6);
    add(1.5, 1.5, [3.4, 11, -8.4], "#ffb870", 2.6); add(5, 5, [-14, 8, 2], "#fff0dc", 4); add(9, 9, [0, 16, 6], "#ffe6cc", 1.2); add(20, 3, [0, 3, 16], "#5a3a28", 1);
    const p = new THREE.PMREMGenerator(gl), t = p.fromScene(room, 0.035); scene.environment = t.texture; scene.environmentIntensity = 0.85; p.dispose();
  }, [gl, scene]);
  return null;
}

/** Lifts a flat photo of a plate into a real, shallow shape. Seen from the front it matches the photo exactly. */
function relief(d: (typeof dishes)[number], span: number) {
  const n = 72, g = new THREE.PlaneGeometry(1, 1, n, n), p = g.attributes.position, cot = 1 / Math.tan((d.pitch * Math.PI) / 180);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * span, z = -p.getY(i) * span, r = Math.hypot(x, z) * 2;
    const well = 0.012 + d.dome * Math.sqrt(Math.max(0, 1 - (r / 0.8) ** 2)), up = THREE.MathUtils.smoothstep(r, 0.6, 0.97), off = THREE.MathUtils.smoothstep(r, 1.04, 1.36);
    const h = (well * (1 - up) + d.tall * up) * (1 - off * 0.8);
    p.setXYZ(i, x * d.size, h, (z + h * cot) * d.size);
  }
  g.computeVertexNormals();
  return g;
}

const softSpot = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(22,1,0,.95)"); g.addColorStop(0.6, "rgba(22,1,0,.84)"); g.addColorStop(0.78, "rgba(22,1,0,.34)"); g.addColorStop(1, "rgba(22,1,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

function Table() {
  const [map, rm, wood] = useLoader(THREE.TextureLoader, ["/tex/disc.webp", "/tex/disc-rm.webp", "/tex/wood.webp"]);
  const pics = useLoader(THREE.TextureLoader, dishes.map((d) => `/pics/${d.key}.webp`));
  const disc = useRef<THREE.Group>(null);
  const m = useMemo(() => {
    for (const t of [map, wood, ...pics]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2.4, 2.4); rm.anisotropy = 4;
    const flat = new THREE.CircleGeometry(EDGE, 160), uv = flat.attributes.uv, p = flat.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SHEET + 0.5, p.getY(i) / SHEET + 0.5);
    flat.rotateX(-Math.PI / 2);
    const lip = new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return new THREE.Vector2(EDGE + Math.sin(a) * 0.045, -0.045 + Math.cos(a) * 0.045); }), 160);
    const spot = softSpot();
    return {
      flat, lip, spot, floor: new THREE.PlaneGeometry(16, 12).rotateX(-Math.PI / 2), pad: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      lacquer: new THREE.MeshStandardMaterial({ map, roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1 }),
      edge: new THREE.MeshStandardMaterial({ color: "#7d140b", roughness: 0.24 }),
      wood: new THREE.MeshStandardMaterial({ map: wood, color: "#5b3a26", roughness: 0.55 }),
      shade: new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.8 }),
      plates: dishes.map((d, i) => ({ g: relief(d, d.key === "steam" ? 1.5 : 900 / 704), m: new THREE.MeshStandardMaterial({ color: "#000", emissive: "#fff", emissiveMap: pics[i], map: pics[i], transparent: true, alphaTest: 0.02, toneMapped: false, roughness: 0.42, envMapIntensity: 0.09 }) })),
    };
  }, [map, rm, wood, pics]);
  useFrame(() => { disc.current!.rotation.y = -turn.at * STEP; }, -1);
  return (
    <>
      <mesh geometry={m.floor} material={m.wood} position={[0, -0.16, 0]} />
      <mesh geometry={m.pad} material={m.shade} position={[0.1, -0.155, 0.12]} scale={[6.9, 1, 6.9]} />
      <group ref={disc}>
        <mesh geometry={m.flat} material={m.lacquer} />
        <mesh geometry={m.lip} material={m.edge} />
        {dishes.map((d, i) => (
          <group key={d.key} rotation={[0, i * STEP, 0]}>
            <group position={[0, 0, RING]}>
              {/* The lamp hangs over the middle of the table, so every shadow falls outwards. */}
              <mesh geometry={m.pad} material={m.shade} position={[0, 0.002, 0.02 + (0.1 + d.tall * 0.4) * d.size]} scale={(1.5 + d.tall) * d.size} renderOrder={1} />
              <mesh geometry={m.plates[i].g} material={m.plates[i].m} position={[0, 0.004, 0]} renderOrder={2 + i} />
            </group>
          </group>
        ))}
      </group>
    </>
  );
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas className="canvas" frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 20, near: 1, far: 30 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={["#1d100b"]} />
      <Suspense fallback={null}>
        <Rig />
        <Room />
        <directionalLight position={[-3.2, 6, -2.4]} intensity={2.1} color="#fff0de" />
        <ambientLight intensity={0.35} color="#ffe2cc" />
        <Table />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
