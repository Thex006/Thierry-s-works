"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { rest, smooth, stage } from "@/lib/stage";
import { DIR, H, HALF, LAYERS, R, at, body, cloth, fork, layer, plate, rosette, wedge } from "./cake";
import { Pace, Warm } from "./Pace";

const TABLE = -0.135; // the cloth, just under the foot of the plate
const FILES = ["cut", "cut-n", "crumb", "caramel", "nuts", "nuts-n", "linen", "linen-n", "choc-n", "cafe"].map((n) => `/tex/${n}.webp`);
const rng = (seed: number) => { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };

function useMats() {
  const t = useLoader(THREE.TextureLoader, FILES);
  return useMemo(() => {
    const [cut, cutN, crumb, caramel, nuts, nutsN, linen, linenN, chocN, cafe] = t;
    for (const x of t) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; }
    for (const x of [linen, linenN]) x.repeat.set(6.2, 4);
    for (const x of [cut, crumb, caramel, nuts, linen, cafe]) x.colorSpace = THREE.SRGBColorSpace;
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    const glazed = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
    return {
      cut: std({ map: cut, color: "#ffe6cf", normalMap: cutN, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.82 }),
      crumb: std({ map: crumb, color: "#ffe8d2", roughness: 0.95 }),
      choc: std({ color: "#4d2113", roughness: 0.46, envMapIntensity: 0.55, normalMap: chocN, normalScale: new THREE.Vector2(0.35, 0.35) }),
      caramel: glazed({ map: caramel, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
      nuts: std({ map: nuts, color: "#ffe2c6", normalMap: nutsN, roughness: 0.75 }),
      bit: std({ color: "#ffe6cf", roughness: 0.62 }),
      china: glazed({ color: "#efebe4", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.04 }),
      gilt: std({ color: "#d8a955", roughness: 0.26, metalness: 1 }),
      silver: std({ color: "#dcdbd8", roughness: 0.2, metalness: 1 }),
      linen: std({ map: linen, normalMap: linenN, normalScale: new THREE.Vector2(3, 3), color: "#ffcdd6", envMapIntensity: 0.8, roughness: 0.95 }),
      cafe: new THREE.MeshBasicMaterial({ map: cafe, toneMapped: false, side: THREE.BackSide, color: new THREE.Color(1.5, 1.38, 1.3) }),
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

/** Crumbs that fell when the cake was cut. */
function Crumbs({ m }: { m: Mats }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const g = useMemo(() => new THREE.IcosahedronGeometry(0.04, 0), []);
  useLayoutEffect(() => {
    const r = rng(23), o = new THREE.Object3D(), c = new THREE.Color(), pal = ["#e3c88f", "#cfa05c", "#a96f35", "#f3e3bd", "#dcb878"];
    for (let i = 0; i < 44; i++) {
      const plate = i < 26, a = DIR + (r() - 0.5) * (plate ? 1.5 : 1.1), d = plate ? 1.75 + r() * 1.2 : 3.7 + r() * 1.3;
      o.position.set(Math.cos(a) * d, plate ? 0.035 : TABLE + 0.03, Math.sin(a) * d); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(0.3 + r() * 0.8, 0.3 + r() * 0.5, 0.3 + r() * 0.7); o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix); ref.current!.setColorAt(i, c.set(pal[Math.floor(r() * 5)]));
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} castShadow args={[g, m.bit, 44]} frustumCulled={false} />;
}

/** A laid table in a real café: photographed light, a linen cloth and the room out of focus behind. */
function Table({ m }: { m: Mats }) {
  const { scene, gl } = useThree();
  const sky = useLoader(HDRLoader, "/tex/cafe.hdr");
  const g = useMemo(() => ({ cloth: cloth(), fork: fork() }), []);
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 0.9;
    gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
    return () => { scene.environment = null; };
  }, [sky, scene, gl]);
  return (
    <>
      <mesh receiveShadow geometry={g.cloth} material={m.linen} position={[0, TABLE, 0]} />
      <mesh castShadow receiveShadow geometry={g.fork} material={m.silver} position={[4.3, TABLE + 0.01, 3.0]} rotation={[0, 1.95, 0]} />
      <mesh material={m.cafe} position={[0, -0.8, 0]} scale={[-1, 1, 1]}><cylinderGeometry args={[24, 24, 24, 48, 1, true, Math.PI - 1.4, 2.8]} /></mesh>
      <Crumbs m={m} />
    </>
  );
}

const pose = { t: -1 };
const GAP = 0.15;
function Cake() {
  const m = useMats();
  const { gl } = useThree();
  const g = useMemo(() => ({ gilt: new THREE.TorusGeometry(3.465, 0.02, 8, 120), b: body(), l: Array.from({ length: LAYERS }, (_, i) => layer(i)), w: wedge(), r: rosette(), p: plate() }), []);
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
      <Table m={m} />
      <mesh receiveShadow castShadow geometry={g.p} material={m.china} />
      <mesh geometry={g.gilt} material={m.gilt} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.143, 0]} />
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

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows="percentage" frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [2.2, 4.3, 8.4], fov: 34, near: 0.5, far: 90 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.12; }}>
      <color attach="background" args={["#d8b3ad"]} />
      <directionalLight position={[5.8, 7, 2.6]} intensity={2.3} color="#ffedd6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 1, 20]} />
      </directionalLight>
      <Suspense fallback={null}>
        <Cake />
        <Rig />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
