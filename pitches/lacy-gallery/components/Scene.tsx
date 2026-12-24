"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FRAMES, type FrameId } from "@/lib/content";
import { STEPS, rest, stage } from "@/lib/stage";

const YELLOW = "#f2bc3b";
const GAP = 4.2;
const HOLD = 3.1;

type Put = { id: FrameId; pos: [number, number, number]; rot?: [number, number, number]; size: number };

/** The frames the camera flies through, centred on their openings. */
const PATH: Put[] = [
  { id: "swept", pos: [0, 0, 0], rot: [0, 0, 0], size: 2.5 },
  { id: "mirror", pos: [0.35, 0.12, -GAP], rot: [0, 0.1, -0.03], size: 2.7 },
  { id: "wreath", pos: [-0.25, -0.06, -GAP * 2], rot: [0.03, -0.08, 0], size: 3.5 },
  { id: "rococo", pos: [0.25, 0.1, -GAP * 3], rot: [0, 0.08, 0.02], size: 2.9 },
  { id: "moorish", pos: [-0.2, 0, -GAP * 4], rot: [0, -0.06, 0], size: 2.6 },
  { id: "louis", pos: [0, 0, -GAP * 5], size: 3.2 },
];

/** Everything else hangs around the route. */
const AROUND: Put[] = [
  { id: "gilt", pos: [2.35, 1.05, -1.6], rot: [0.05, -0.35, 0.06], size: 1.5 },
  { id: "tramp", pos: [2.5, -1.0, -0.9], rot: [-0.06, -0.3, -0.05], size: 1.35 },
  { id: "scroll", pos: [-2.6, 1.3, -7.4], rot: [0.04, 0.4, 0.04], size: 1.4 },
  { id: "acanthus", pos: [-2.2, -1.3, -5.2], rot: [0, 0.3, -0.06], size: 1.4 },
  { id: "white", pos: [2.7, 0.2, -5.8], rot: [0, -0.35, 0.03], size: 1.6 },
  { id: "ivory", pos: [-2.2, 1.0, -6.4], rot: [0, 0.35, 0.05], size: 1.4 },
  { id: "plaster", pos: [2.4, -1.2, -9.6], rot: [0, -0.3, -0.04], size: 1.5 },
  { id: "gilt", pos: [-2.6, 0.7, -10.4], rot: [0, 0.35, 0], size: 1.6 },
  { id: "tramp", pos: [2.5, 1.1, -13.6], rot: [0, -0.35, 0.05], size: 1.5 },
  { id: "white", pos: [-2.4, -1.0, -14.2], rot: [0, 0.3, 0.04], size: 1.5 },
  { id: "acanthus", pos: [2.6, -0.4, -17.6], rot: [0, -0.35, 0], size: 1.5 },
  { id: "ivory", pos: [-2.5, 0.8, -18.4], rot: [0, 0.35, 0], size: 1.5 },
];

const geoHi = new THREE.PlaneGeometry(1, 1, 190, 190);
const geoLo = new THREE.PlaneGeometry(1, 1, 110, 110);

function Frame({ put, hi, i }: { put: Put; hi?: boolean; i: number }) {
  const { id, pos, rot = [0, 0, 0], size } = put;
  const f = FRAMES[id];
  const [map, height, normal] = useTexture([`/frames/${id}.webp`, `/frames/${id}_h.webp`, `/frames/${id}_n.webp`]);
  const ref = useRef<THREE.Group>(null);
  const long = Math.max(f.w, f.h);
  const w = (size * f.w) / long;
  const h = (size * f.h) / long;
  const cx = hi ? ((f.hole[0] + f.hole[2]) / 2 - 0.5) * w : 0;
  const cy = hi ? (0.5 - (f.hole[1] + f.hole[3]) / 2) * h : 0;
  const [front, back] = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    normal.anisotropy = 8;
    const depth = size * 0.06;
    const m = new THREE.MeshStandardMaterial({
      map, displacementMap: height, displacementScale: depth, normalMap: normal, normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.46, metalness: 0.2, alphaTest: 0.5, envMapIntensity: 0.42,
    });
    m.alphaToCoverage = true;
    const b = new THREE.MeshStandardMaterial({ map, color: "#5a4130", roughness: 0.95, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.3 });
    b.alphaToCoverage = true;
    return [m, b];
  }, [map, height, normal, size]);
  useFrame(({ clock }) => {
    if (!ref.current || hi) return;
    const t = clock.elapsedTime * 0.5 + i * 1.7;
    ref.current.position.y = pos[1] + Math.sin(t) * 0.035;
    ref.current.rotation.z = rot[2] + Math.sin(t * 0.8) * 0.012;
  });
  const shells = hi ? [0, 0.02, 0.04, 0.06, 0.08] : [0, 0.03];
  return (
    <group ref={ref} position={pos} rotation={rot}>
      <group position={[-cx, -cy, 0]} scale={[w, h, 1]}>
        <mesh geometry={hi ? geoHi : geoLo} material={front} />
        {shells.map((z) => (
          <mesh key={z} position={[0, 0, -z - 0.004]} material={back}>
            <planeGeometry />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** The real shopfront waits inside the last frame. */
function Shopfront() {
  const map = useTexture("/shop/shopfront.webp");
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const w = 2.05;
  return (
    <mesh position={[0, 0, -GAP * 5 - 0.12]}>
      <planeGeometry args={[w, (w * 1228) / 1552]} />
      <meshBasicMaterial map={map} toneMapped={false} fog={false} />
    </mesh>
  );
}

const a = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const m = useRef({ x: 0, y: 0, t: 0, init: false });
  useFrame((_, dt) => {
    const s = m.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 6);
    const goal = rest(stage.p);
    s.t = s.init ? s.t + (goal - s.t) * k : goal;
    s.init = true;
    s.x += (stage.mx - s.x) * k * 0.5;
    s.y += (stage.my - s.y) * k * 0.5;
    const narrow = size.width / size.height < 1;
    const hold = HOLD * (narrow ? 1.35 : 1);
    const i = Math.min(STEPS - 1, Math.floor(s.t));
    const f = s.t - i;
    const A = PATH[i].pos;
    const B = PATH[i + 1].pos;
    // Cross the plane of frame i while still on its centre, then drift to the next one.
    const open = 1 - THREE.MathUtils.smoothstep(s.t, 0, 0.55);
    const z = A[2] + hold - f * GAP + open * (narrow ? 1.5 : 0.75);
    const u = THREE.MathUtils.smoothstep(f, Math.min(0.78, hold / GAP), 1);
    a.set(THREE.MathUtils.lerp(A[0], B[0], u), THREE.MathUtils.lerp(A[1], B[1], u), z);
    cam.position.set(a.x + s.x * 0.14, a.y + s.y * 0.09, a.z);
    cam.rotation.set(s.y * 0.02, -s.x * 0.03, 0);
    // On the opening screen the frame sits beside the headline.
    cam.fov = narrow ? 52 : 44;
    const sx = narrow ? 0 : -0.23 * open;
    const sy = narrow ? 0.22 * open + 0.1 * (1 - open) : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Reports a sustained low frame rate so the page can drop to 2D. */
function Watch({ onSlow }: { onSlow: () => void }) {
  const s = useRef({ t: 0, n: 0, warm: 0, bad: 0, gap: false });
  useFrame((_, dt) => {
    const w = s.current;
    // One long gap is a tab switch. Two in a row is a slow device.
    const gap = dt > 1;
    if (gap && !w.gap) { w.gap = true; return; }
    w.gap = gap;
    w.warm += dt;
    if (w.warm < 2.5) return;
    w.t += dt;
    w.n++;
    if (w.t >= 1.5) {
      w.bad = w.n / w.t < 22 ? w.bad + 1 : 0;
      w.t = w.n = 0;
      if (w.bad >= 2) onSlow();
    }
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const t = setTimeout(onReady, 120);
    return () => clearTimeout(t);
  }, [onReady]);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false }}
      camera={{ position: [0, 0, HOLD], fov: 44, near: 0.03, far: 40 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
      }}
    >
      <color attach="background" args={[YELLOW]} />
      <fog attach="fog" args={[YELLOW, 5, 15]} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[-3, 4, 5]} intensity={0.85} color="#fff4de" />
      <Env />
      <Rig />
      <Watch onSlow={onSlow} />
      <Suspense fallback={null}>
        {PATH.map((p, i) => <Frame key={`p${i}`} put={p} hi i={i} />)}
        {AROUND.map((p, i) => <Frame key={`a${i}`} put={p} i={i} />)}
        <Shopfront />
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
