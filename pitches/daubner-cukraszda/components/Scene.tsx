"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rest, smooth, stage } from "@/lib/stage";
import { DIR, H, HALF, LAYERS, R, at, body, layer, plate, rosette, wedge } from "./cake";
import { Pace, Warm } from "./Pace";

const PINK = "#f9c4cf";
const FILES = ["cut", "cut-n", "crumb", "caramel", "nuts", "nuts-n"].map((n) => `/tex/${n}.webp`);
const rng = (seed: number) => { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };

function useMats() {
  const t = useLoader(THREE.TextureLoader, FILES);
  return useMemo(() => {
    const [cut, cutN, crumb, caramel, nuts, nutsN] = t;
    for (const x of t) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; }
    for (const x of [cut, crumb, caramel, nuts]) x.colorSpace = THREE.SRGBColorSpace;
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    return {
      cut: std({ map: cut, normalMap: cutN, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.78, envMapIntensity: 0.55 }),
      crumb: std({ map: crumb, roughness: 0.9, envMapIntensity: 0.5 }),
      choc: std({ color: "#54291a", roughness: 0.46, envMapIntensity: 0.7 }),
      caramel: std({ map: caramel, roughness: 0.12, envMapIntensity: 0.95 }),
      nuts: std({ map: nuts, normalMap: nutsN, roughness: 0.72, envMapIntensity: 0.55 }),
      bit: std({ roughness: 0.6, envMapIntensity: 0.6 }),
      china: std({ color: "#ffffff", roughness: 0.16, envMapIntensity: 0.62 }),
    };
  }, [t]);
}
type Mats = ReturnType<typeof useMats>;

/** Real chopped nut pieces standing proud of the side. */
function Bits({ a0, a1, n, seed, m, lift }: { a0: number; a1: number; n: number; seed: number; m: Mats; lift?: (y: number) => number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const g = useMemo(() => { const x = new THREE.IcosahedronGeometry(0.034, 0), r = rng(9), p = x.attributes.position; const seen = new Map<string, number>(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!seen.has(k)) seen.set(k, 0.7 + r() * 0.6); const s = seen.get(k)!; p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } x.computeVertexNormals(); return x; }, []);
  const data = useMemo(() => {
    const r = rng(seed), pal = ["#f3e3bd", "#e3c88f", "#cfa05c", "#a96f35", "#f8edd2", "#7c4a22", "#dcb878"], o = new THREE.Object3D(), c = new THREE.Color();
    return Array.from({ length: n }, () => {
      const a = a0 + (a1 - a0) * r(), y = 0.02 + r() * (H - 0.03);
      o.position.copy(at(a, R + 0.004, y)); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(0.5 + r() * 0.9, 0.4 + r() * 0.6, 0.5 + r() * 0.8); o.updateMatrix();
      return { y, m: o.matrix.clone(), c: c.set(pal[Math.floor(r() * 7)]).clone() };
    });
  }, [a0, a1, n, seed]);
  const last = useRef(-1);
  const put = useCallback((f?: (y: number) => number) => {
    const k = new THREE.Matrix4();
    data.forEach((d, i) => { k.copy(d.m); if (f) k.elements[13] += f(d.y); ref.current!.setMatrixAt(i, k); });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [data]);
  useEffect(() => { data.forEach((d, i) => ref.current!.setColorAt(i, d.c)); put(); ref.current!.computeBoundingSphere(); }, [data, put]);
  useFrame(() => { if (!lift) return; const v = lift(H); if (v !== last.current) { last.current = v; put(lift); } });
  return <instancedMesh ref={ref} args={[g, m.bit, n]} frustumCulled={!lift} />;
}

function Topping({ i, m, g }: { i: number; m: Mats; g: { w: ReturnType<typeof wedge>; r: THREE.BufferGeometry } }) {
  const a = DIR + i * HALF * 2;
  return (
    <group rotation={[0, -a, 0]} position={[0, H, 0]}>
      <mesh castShadow receiveShadow geometry={g.r} material={m.choc} position={[1.14, 0, 0.2]} rotation={[0, i * 1.3, 0]} scale={0.92} />
      <group position={[0, 0.17, 0.02]} rotation={[0.42, 0, 0.035]}>
        <mesh castShadow receiveShadow geometry={g.w.base} material={m.crumb} /><mesh castShadow receiveShadow geometry={g.w.top} material={m.caramel} />
      </group>
    </group>
  );
}

const pose = { t: -1 };
const GAP = 0.15;
function Cake() {
  const m = useMats();
  const { gl } = useThree();
  const g = useMemo(() => ({ b: body(), l: Array.from({ length: LAYERS }, (_, i) => layer(i)), w: wedge(), r: rosette(), p: plate() }), []);
  const slice = useRef<THREE.Group>(null), parts = useRef<(THREE.Group | null)[]>([]), hat = useRef<THREE.Group>(null);
  const open = useRef(0);
  const lift = useCallback((y: number) => { const i = g.l.findIndex((l) => y < l.y1); return (i < 0 ? LAYERS - 1 : i) * GAP * open.current; }, [g]);
  const last = useRef("");
  useFrame((_, dt) => {
    const goal = rest(stage.p);
    pose.t = pose.t < 0 ? goal : pose.t + (goal - pose.t) * (1 - Math.exp(-Math.min(dt, 0.1) * 6));
    const t = pose.t, out = 0.06 + smooth((t - 0.1) / 0.85) * 1.36 - smooth((t - 2.1) / 0.8) * 0.75;
    open.current = Math.round(smooth((t - 1.1) / 0.8) * (1 - smooth((t - 2.05) / 0.7)) * 1000) / 1000;
    const key = `${out.toFixed(3)}/${open.current}`;
    if (key === last.current) return;
    last.current = key;
    slice.current!.position.copy(at(DIR, out));
    parts.current.forEach((p, i) => p?.position.setY(i * GAP * open.current));
    hat.current!.position.y = LAYERS * GAP * open.current;
    gl.shadowMap.needsUpdate = true;
  });
  return (
    <>
      <mesh receiveShadow castShadow geometry={g.p} material={m.china} />
      <group position={[0, 0.03, 0]}>
        <mesh castShadow receiveShadow geometry={g.b.side} material={m.nuts} /><mesh receiveShadow geometry={g.b.cuts} material={m.cut} /><mesh receiveShadow geometry={g.b.top} material={m.choc} />
        <Bits a0={DIR + HALF} a1={DIR - HALF + Math.PI * 2} n={1500} seed={3} m={m} />
        {Array.from({ length: 9 }, (_, i) => <Topping key={i} i={i + 1} m={m} g={g} />)}
        <mesh castShadow receiveShadow geometry={g.r} material={m.choc} position={[0, H + 0.16, 0]} scale={[1.05, 1.2, 1.05]} />
        <group ref={slice}>
          {g.l.map((l, i) => (
            <group key={i} ref={(e) => { parts.current[i] = e; }}>
              <mesh castShadow receiveShadow geometry={l.side} material={m.nuts} /><mesh castShadow receiveShadow geometry={l.cuts} material={m.cut} /><mesh receiveShadow geometry={l.caps} material={l.cream || i === LAYERS - 1 ? m.choc : m.crumb} />
            </group>
          ))}
          <Bits a0={DIR - HALF} a1={DIR + HALF} n={170} seed={11} m={m} lift={lift} />
          <group ref={hat}><Topping i={0} m={m} g={g} /></group>
        </group>
      </group>
    </>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
const SHOTS: Shot[] = [
  { pos: [2.2, 4.3, 8.4], at: [0, 0.85, 0], sx: -0.19, sy: 0.15 },
  { pos: [-3.6, 2.9, 7.4], at: [0.75, 0.85, 1.1], sx: -0.17, sy: 0.15 },
  { pos: [-4.2, 3.7, 10.2], at: [0.7, 2.0, 1.1], sx: -0.18, sy: 0.13 },
  { pos: [1.5, 7.4, 4.0], at: [0.1, 1.1, 0.3], sx: -0.19, sy: 0.15 },
  { pos: [4.6, 3.3, 8.4], at: [0.2, 0.85, 0.3], sx: -0.18, sy: 0.17 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5), t = Math.max(0, pose.t);
    s.current.x += (stage.mx - s.current.x) * k * 0.4; s.current.y += (stage.my - s.current.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), f = smooth(t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f); T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height, narrow = asp < 1, tight = narrow ? 0 : THREE.MathUtils.clamp((1240 - size.width) / 300, 0, 1);
    A.sub(T).multiplyScalar(narrow ? 1.05 + (1 - asp) * 1.7 : Math.max(asp < 1.5 ? 1.15 : 1, 1 + tight * 0.35)).add(T);
    A.x += s.current.x * 0.5; A.y += s.current.y * 0.3;
    cam.position.copy(A); cam.lookAt(T);
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.05, sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), rt = pm.fromScene(new RoomEnvironment(), 0.03);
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
    <Canvas shadows="percentage" frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [2.2, 4.3, 8.4], fov: 34, near: 0.5, far: 40 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.9; }}>
      <color attach="background" args={[PINK]} />
      <Env />
      <directionalLight position={[4.5, 7.5, 3.2]} intensity={2.3} color="#fff1de" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-4.6, 4.6, 4.6, -4.6, 1, 18]} />
      </directionalLight>
      <directionalLight position={[-6, 3, 4]} intensity={0.55} color="#ffd9e2" />
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.135, 0]}><planeGeometry args={[40, 40]} /><shadowMaterial color="#8c1f3c" opacity={0.3} /></mesh>
      <Suspense fallback={null}>
        <Cake />
        <Rig />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
