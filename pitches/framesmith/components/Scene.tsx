"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { finishes, profiles, type Finish } from "@/lib/content";
import { rest, smooth, stage } from "@/lib/stage";
import { joints, moulding, mount, sample, sash } from "./joinery";
import { Pace, Warm } from "./Pace";

const PAPER = "#e4e3e0";
/** The Great Wave at its real size, with a 6 cm mount. One unit is 10 cm. */
const ART = { w: 3.8, h: 2.54 }, OUT = { w: 5.1, h: 3.84 };
const pose = { t: -1, moved: true };

function useMats() {
  const [oak, oakN, walnut, mahogany, gold, goldMr, tooth, wall, wallN, wave] = useLoader(THREE.TextureLoader, ["oak", "oak-n", "walnut", "mahogany", "gold", "gold-mr", "tooth-n", "wall", "wall-n"].map((n) => `/tex/${n}.webp`).concat("/art/wave.webp"));
  return useMemo(() => {
    const v = (x: number) => new THREE.Vector2(x, x), std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    for (const t of [oak, oakN, walnut, mahogany, gold, goldMr, tooth, wall, wallN]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
    for (const t of [oak, walnut, mahogany, gold, wall, wave]) t.colorSpace = THREE.SRGBColorSpace;
    wave.anisotropy = 8; wall.repeat.set(5, 2.2); wallN.repeat.set(5, 2.2);
    const card = tooth.clone(); card.repeat.set(1.2, 1.2); const paint = tooth.clone(); paint.repeat.set(3, 3);
    const map = { oak, walnut, mahogany, gold };
    const wood = (f: Finish) => std({
      color: f.color, map: f.tex ? map[f.tex] : null, roughness: f.rough, metalness: f.metal ?? 0,
      ...(f.metal ? { roughnessMap: goldMr, metalnessMap: goldMr, normalMap: paint, normalScale: v(0.25) } : f.tex === "oak" ? { normalMap: oakN, normalScale: v(0.9) } : { normalMap: paint, normalScale: v(f.tex ? 0.12 : 0.3) }),
    });
    return {
      wood: Object.fromEntries(finishes.map((f) => [f.id, wood(f)])),
      wall: std({ color: "#ece6dc", map: wall, normalMap: wallN, normalScale: v(0.7), roughness: 0.94 }),
      board: std({ color: "#efede8", roughness: 0.95, normalMap: card, normalScale: v(0.22) }),
      core: std({ color: "#fffefb", roughness: 0.9, side: THREE.DoubleSide }),
      art: std({ map: wave, roughness: 0.9, normalMap: card, normalScale: v(0.12) }),
      back: std({ color: "#8a6a47", roughness: 0.95, normalMap: card, normalScale: v(0.6) }),
      joint: new THREE.MeshBasicMaterial({ color: "#1c130a", transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      // Clear glass only adds reflections to what is behind it.
      glass: std({ color: "#000000", roughness: 0.04, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.16 }),
      rim: std({ color: "#7fb09c", roughness: 0.2, transparent: true, opacity: 0.6 }),
      dark: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }),
    };
  }, [oak, oakN, walnut, mahogany, gold, goldMr, tooth, wall, wallN, wave]);
}
type Mats = ReturnType<typeof useMats>;

/** The framed print. On the third stop its five layers slide apart, then close again. */
function Framed({ m }: { m: Mats }) {
  const g = useMemo(() => {
    const p = profiles.flat, W = OUT.w + 0.12, H = OUT.h + 0.12;
    return { wood: moulding(p, OUT.w, OUT.h), joint: joints(p, OUT.w, OUT.h), ...mount(W, H, ART.w - 0.04, ART.h - 0.04), art: new THREE.PlaneGeometry(ART.w, ART.h), glass: new THREE.PlaneGeometry(W, H), edge: new THREE.BoxGeometry(W, H, 0.02), back: new THREE.BoxGeometry(W, H, 0.03), lip: new THREE.BoxGeometry(W, H, 0.012) };
  }, []);
  const r = useRef<(THREE.Object3D | null)[]>([]), last = useRef(-1);
  useFrame(() => {
    const t = Math.max(0, pose.t), u = Math.round(smooth((t - 1.2) / 0.65) * (1 - smooth((t - 2.25) / 0.5)) * 2000) / 2000;
    if (u === last.current) return;
    last.current = u; pose.moved = true;
    const at = [0, 0.185, 0.165, 0.13, 0.1], go = [4.6, 3.3, 2.15, 1.15, 0.35];
    r.current.forEach((o, i) => { if (o) o.position.z = at[i] + go[i] * u; });
    r.current[5]!.visible = u > 0.02;
  });
  const set = (i: number) => (o: THREE.Object3D | null) => { r.current[i] = o; };
  return (
    <group position={[0, 0, 0.03]}>
      <group ref={set(0)}><mesh geometry={g.wood} material={m.wood.oak} castShadow receiveShadow /><mesh geometry={g.joint} material={m.joint} /></group>
      <group ref={set(1)}><mesh geometry={g.glass} material={m.glass} renderOrder={3} /><group ref={set(5)}><lineSegments><edgesGeometry args={[g.edge]} /><lineBasicMaterial color="#6f9f8b" transparent opacity={0.8} /></lineSegments></group></group>
      <group ref={set(2)}><mesh geometry={g.board} material={m.board} castShadow receiveShadow /><mesh geometry={g.bevel} material={m.core} receiveShadow /></group>
      <mesh ref={set(3)} geometry={g.art} material={m.art} castShadow receiveShadow />
      <mesh ref={set(4)} geometry={g.back} material={m.back} castShadow receiveShadow />
    </group>
  );
}

/** The wall of corner samples, like the one in the shop. */
function Samples({ m }: { m: Mats }) {
  const sets = useMemo(() => {
    const at: THREE.Vector3[][] = finishes.map(() => []);
    for (let c = 0; c < 6; c++) for (let r = 0; r < 9; r++) at[(c * 2 + Math.floor(r / 1) * (c % 2 ? 5 : 1) + (c > 3 ? 1 : 0)) % finishes.length].push(new THREE.Vector3(15.2 + c * 2.15, 3.5 - r * 0.92 - (c % 2) * 0.12, 0));
    return finishes.map((f, i) => ({ id: f.id, geo: sample(profiles[f.profile], 1.18), at: at[i] }));
  }, []);
  return <>{sets.map((s) => <Row key={s.id} geo={s.geo} at={s.at} mat={m.wood[s.id]} />)}</>;
}
function Row({ geo, at, mat }: { geo: THREE.BufferGeometry; at: THREE.Vector3[]; mat: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const x = new THREE.Matrix4();
    // Nobody hangs sixty samples perfectly straight.
    at.forEach((p, i) => ref.current!.setMatrixAt(i, x.makeRotationZ(Math.sin(i * 12.9 + p.x * 7) * 0.018).setPosition(p.x + Math.sin(i * 3.1) * 0.02, p.y, p.z)));
    ref.current!.instanceMatrix.needsUpdate = true; ref.current!.computeBoundingSphere();
  }, [at]);
  return <instancedMesh ref={ref} args={[geo, mat, at.length]} castShadow receiveShadow />;
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
const SHOTS: Shot[] = [
  { pos: [-3.7, 0.7, 10.7], at: [0, 0, 0.1], sx: -0.215, sy: 0.16 },
  { pos: [-4.3, 3.1, 3.5], at: [-1.95, 1.4, 0.15], sx: -0.2, sy: 0.16 },
  { pos: [-9.0, 3.4, 14.4], at: [0.2, -0.05, 2.5], sx: -0.2, sy: 0.16 },
  { pos: [15.2, -0.7, 8.8], at: [16.9, 0.1, 0], sx: -0.2, sy: 0.16 },
  { pos: [1.6, 0.2, 12.4], at: [0, 0, 0.1], sx: -0.2, sy: 0.16 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, s = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const goal = rest(stage.p), d = Math.min(dt, 0.1);
    pose.t = pose.t < 0 ? goal : pose.t + (goal - pose.t) * (1 - Math.exp(-d * 6));
    const k = 1 - Math.exp(-d * 5), t = Math.max(0, pose.t);
    s.current.x += (stage.mx - s.current.x) * k * 0.4; s.current.y += (stage.my - s.current.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), f = smooth(t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f); T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height, narrow = asp < 1, tight = narrow ? 0 : THREE.MathUtils.clamp((1240 - size.width) / 300, 0, 1);
    A.sub(T).multiplyScalar(narrow ? 1.05 + (1 - asp) * 1.3 : Math.max(asp < 1.5 ? 1.12 : 1, 1 + tight * 0.3));
    const far = A.length() * 0.05; A.add(T); A.x += s.current.x * far; A.y += s.current.y * far * 0.6; A.z = Math.max(0.8, A.z);
    cam.position.copy(A); cam.lookAt(T);
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.04, sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  }, -1);
  return null;
}

/** A plaster wall in a real, photographed studio, with the sun falling through a sash window. */
function Room({ m }: { m: Mats }) {
  const sky = useLoader(HDRLoader, "/tex/room.hdr"), { scene, gl } = useThree(), n = useRef(0), pane = useMemo(() => sash(), []), sun = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 1.12; scene.environmentRotation.set(0, -1.9, 0);
    gl.shadowMap.autoUpdate = false;
    const l = sun.current!; l.target.position.set(8, 0, 0); scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [sky, scene, gl]);
  // Shadows are only drawn again while the frame comes apart.
  useFrame(() => { if (n.current++ < 5 || pose.moved) { gl.shadowMap.needsUpdate = true; pose.moved = false; } });
  return (
    <>
      <mesh material={m.wall} position={[8, 0, 0]} receiveShadow><planeGeometry args={[70, 30]} /></mesh>
      <directionalLight ref={sun} castShadow position={[-6, 9, 20]} intensity={2.9} color="#ffe9cc" shadow-mapSize={[4096, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.01} shadow-radius={3.2} shadow-camera-left={-17} shadow-camera-right={19} shadow-camera-top={9} shadow-camera-bottom={-12} shadow-camera-near={2} shadow-camera-far={34} />
      <mesh geometry={pane} material={m.dark} position={[-3.3, 2.6, 8.2]} castShadow />
    </>
  );
}
function Model() { const m = useMats(); return <><Framed m={m} /><Samples m={m} /><Room m={m} /></>; }

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3.6, 0.7, 10.2], fov: 32, near: 0.3, far: 80 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={[PAPER]} />
      <Suspense fallback={null}>
        <Rig />
        <Model />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
