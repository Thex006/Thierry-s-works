"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Image as DreiImage, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

// Six real template pages rise off a plinth, fan out like a dealt hand, and
// spread into a wide arc as the visitor scrolls through the hero.

const SHOTS = ["crumb", "fade", "still", "hale", "wildstem", "clearview"];
const W = 2.4;
const H = 1.5;

type Pose = { p: THREE.Vector3; r: THREE.Euler; s?: number };
const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const clamp = (t: number) => Math.min(Math.max(t, 0), 1);

function poses(i: number, n: number, narrow: boolean) {
  const c = i - (n - 1) / 2;
  const lying: Pose = { p: new THREE.Vector3(c * 0.06, 0.36 + i * 0.012, 0.1 - i * 0.02), r: new THREE.Euler(-Math.PI / 2, 0, c * 0.05) };
  const fan: Pose = {
    p: new THREE.Vector3(c * (narrow ? 0.3 : 0.62), 1.22 - c * c * 0.035, -Math.abs(c) * 0.32 - i * 0.03),
    r: new THREE.Euler(0, 0, -c * 0.09),
    s: narrow ? 0.9 : 1,
  };
  // Scrolled: a gently curved wall of finished sites.
  const cols = narrow ? 2 : 3;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const cc = col - (cols - 1) / 2;
  const arc: Pose = narrow
    ? { p: new THREE.Vector3(cc * 1.95, 3.35 - row * 1.25, 0.2 - Math.abs(cc) * 0.25), r: new THREE.Euler(0, -cc * 0.16, 0), s: 0.74 }
    : { p: new THREE.Vector3(cc * 2.65, 2.85 - row * 1.72, 0.3 - Math.abs(cc) * 0.6), r: new THREE.Euler(0, -cc * 0.22, 0) };
  return { lying, fan, arc };
}

function Pane({ i, n, progress, start, narrow }: { i: number; n: number; progress: MutableRefObject<number>; start: number; narrow: boolean }) {
  const g = useRef<THREE.Group>(null);
  const ps = useMemo(() => poses(i, n, narrow), [i, n, narrow]);
  const tmpP = useMemo(() => new THREE.Vector3(), []);
  const qa = useMemo(() => new THREE.Quaternion(), []);
  const qb = useMemo(() => new THREE.Quaternion(), []);
  const qc = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state) => {
    if (!g.current) return;
    const t = state.clock.elapsedTime - start;
    const k = ease((t - 0.25 - i * 0.09) / 1.3); // intro: rise off the plinth
    const s = ease(progress.current * 1.25 - i * 0.04); // scroll: spread into the arc
    tmpP.copy(ps.lying.p).lerp(ps.fan.p, k).lerp(ps.arc.p, s);
    qa.setFromEuler(ps.lying.r);
    qb.setFromEuler(ps.fan.r);
    qc.setFromEuler(ps.arc.r);
    qa.slerp(qb, k).slerp(qc, s);
    const bob = Math.sin(state.clock.elapsedTime * 0.8 + i * 1.3) * 0.03 * k;
    g.current.position.set(tmpP.x, tmpP.y + bob, tmpP.z);
    g.current.quaternion.copy(qa);
    const sc = THREE.MathUtils.lerp(THREE.MathUtils.lerp(ps.lying.s ?? 1, ps.fan.s ?? 1, k), ps.arc.s ?? 1, s);
    g.current.scale.setScalar(sc);
  });

  return (
    <group ref={g}>
      <RoundedBox args={[W + 0.06, H + 0.06, 0.03]} radius={0.05} smoothness={4} position={[0, 0, -0.02]}>
        <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0} />
      </RoundedBox>
      <DreiImage url={`/shots/${SHOTS[i]}.jpg`} scale={[W, H]} radius={0.04} toneMapped={false} />
    </group>
  );
}

function Plinth() {
  return (
    <group>
      <RoundedBox args={[3.9, 0.3, 1.7]} radius={0.1} smoothness={6} position={[0, 0.2, 0]}>
        <meshStandardMaterial color="#ffffff" roughness={0.4} envMapIntensity={1.2} />
      </RoundedBox>
      <RoundedBox args={[4.3, 0.08, 2.1]} radius={0.04} smoothness={4} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#2f3dff" roughness={0.35} />
      </RoundedBox>
    </group>
  );
}

function Rig({ progress, pointer, narrow }: { progress: MutableRefObject<number>; pointer: MutableRefObject<[number, number]>; narrow: boolean }) {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const p = ease(progress.current);
    const [mx, my] = pointer.current;
    const z = narrow ? 10.5 + p * 0.8 : 7.4 + p * 3.0;
    camera.position.x += (mx * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (2.0 + (narrow ? p * 0.6 : -p * 0.1) + my * 0.25 - camera.position.y) * 0.05;
    camera.position.z += (z - camera.position.z) * 0.08;
    look.set(0, 1.15 + p * (narrow ? 1.15 : 0.85), 0);
    camera.lookAt(look);
  });
  return null;
}

export default function HeroScene({ progress }: { progress: MutableRefObject<number> }) {
  const pointer = useRef<[number, number]>([0, 0]);
  const narrow = typeof window !== "undefined" && window.innerWidth < 768;
  const start = useRef(0);

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current = [(e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1)];
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.0, narrow ? 10.5 : 7.4], fov: narrow ? 42 : 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ clock }) => {
        start.current = clock.elapsedTime;
      }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 6, 5]} intensity={1.6} />
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 4, 1]} />
          <Lightformer intensity={1} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer intensity={1} color="#c9ceff" position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        </Environment>
        <Plinth />
        {SHOTS.map((_, i) => (
          <Pane key={i} i={i} n={SHOTS.length} progress={progress} start={start.current} narrow={narrow} />
        ))}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.35} scale={14} blur={2.6} far={4} frames={1} />
      </Suspense>
      <Rig progress={progress} pointer={pointer} narrow={narrow} />
    </Canvas>
  );
}
