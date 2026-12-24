"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { rest, smooth, stage } from "@/lib/stage";
import { CAL, DISC_Z, blade, block, blocks, bolt, boss, crown, cup, disc, dots, dropout, half, hose, hub, lever, lock, pad, piston, rim, seal, sleeve, spokes, steerer, tyre } from "./wheel";
import { Pace, Warm } from "./Pace";

const INK = "#0f1012", NEON = "#dfe620";

/** Which way the fine grooves of a turned disc spread the light, and how worn each ring is. */
function turned() {
  const S = 512, dir = new Uint8Array(S * S * 4), rough = new Uint8Array(S * S * 4), n = Array.from({ length: 90 }, (_, i) => Math.abs((Math.sin(i * 127.1) * 43758.5453) % 1));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (x / S - 0.5) * 2, Y = (y / S - 0.5) * 2, r = Math.hypot(X, Y) + 1e-5, i = (y * S + x) * 4, f = Math.min(88.9, r * 64), k = n[Math.floor(f)] + (n[Math.floor(f) + 1] - n[Math.floor(f)]) * (f % 1);
    dir[i] = 127.5 + (X / r) * 127; dir[i + 1] = 127.5 + (Y / r) * 127; dir[i + 2] = 255; dir[i + 3] = 255;
    rough[i] = 255; rough[i + 1] = 165 + k * 90; rough[i + 2] = 255; rough[i + 3] = 255;
  }
  const make = (d: Uint8Array<ArrayBuffer>) => { const t = new THREE.DataTexture(d, S, S); t.repeat.set(1 / 1.7, 1 / 1.7); t.offset.set(0.5, 0.5); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  return { dir: make(dir), rough: make(rough) };
}
/** Fork paint with the name along the outside. The two legs are mirror images, so each has its own lettering. */
function paint(side: number) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 2048;
  const g = c.getContext("2d")!; g.fillStyle = NEON; g.fillRect(0, 0, 512, 2048);
  const face = getComputedStyle(document.body).fontFamily;
  g.translate(128, 900); g.rotate(-Math.PI / 2); g.fillStyle = "#0d0e10"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 130px ${face}`; (g as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "expanded"; g.scale(1.55, -0.95 * side); g.fillText("MALI", 0, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Soft round edge, so the floor fades into the room. */
function fade() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = g.createRadialGradient(128, 128, 20, 128, 128, 126); r.addColorStop(0, "#fff"); r.addColorStop(0.45, "#8a8a8a"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
const FLOOR = 30;
function useMats() {
  const [side, cast, slab, slabN, slabR] = useLoader(THREE.TextureLoader, ["/tex/tyre-n.webp", "/tex/cast-n.webp", "/tex/floor.webp", "/tex/floor-n.webp", "/tex/floor-r.webp"]);
  return useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o), phy = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), v = (x: number) => new THREE.Vector2(x, x);
    const tile = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t; };
    tile(side, 4, 1); tile(cast, 2.4, 2.4); for (const t of [slab, slabN, slabR]) tile(t, FLOOR / 9, FLOOR / 9); slab.colorSpace = THREE.SRGBColorSpace;
    const t = turned(), gloss = { roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 };
    return {
      wall: std({ color: "#1a1a1a", roughness: 0.74, normalMap: side, normalScale: v(0.9) }),
      rubber: std({ color: "#1c1c1c", roughness: 0.82 }),
      black: std({ color: "#17181a", roughness: 0.42, metalness: 0.7 }),
      satin: std({ color: "#17181a", roughness: 0.55, metalness: 0.2 }),
      frame: phy({ color: "#0b0c0e", ...gloss }),
      left: phy({ map: paint(1), ...gloss }), right: phy({ map: paint(-1), ...gloss }), neon: phy({ color: NEON, ...gloss }),
      strip: std({ color: "#c9d012", roughness: 0.7 }),
      steel: phy({ color: "#cfd1d3", metalness: 1, roughness: 0.42, roughnessMap: t.rough, anisotropy: 0.75, anisotropyMap: t.dir }),
      chrome: std({ color: "#d5d7d9", roughness: 0.2, metalness: 1 }),
      alloy: std({ color: "#c3c7cb", roughness: 0.27, metalness: 1 }),
      cast: std({ color: "#6d7177", roughness: 0.42, metalness: 0.9, normalMap: cast, normalScale: v(0.22) }),
      wire: std({ color: "#8f9398", roughness: 0.3, metalness: 1 }),
      lining: std({ color: "#5d4c3c", roughness: 0.95, normalMap: cast, normalScale: v(0.8) }),
      red: std({ color: "#a32518", roughness: 0.45 }),
      under: new THREE.MeshBasicMaterial({ color: "#000", transparent: true, depthWrite: false, alphaMap: fade(), opacity: 0.95 }),
      floor: std({ map: slab, normalMap: slabN, roughnessMap: slabR, color: "#8d8f94", transparent: true, alphaMap: fade() }),
    };
  }, [side, cast, slab, slabN, slabR]);
}
type Mats = ReturnType<typeof useMats>;
const pose = { t: -1, moved: true };

function Wheel({ m }: { m: Mats }) {
  const g = useMemo(() => ({ tyre: tyre(), rim: rim(), dots: dots(), spokes: spokes(), hub: hub(), disc: disc(), lock: lock(), block: block(), at: blocks() }), []);
  const spin = useRef<THREE.Group>(null), inst = useRef<THREE.InstancedMesh>(null), v = useRef(1.5);
  useLayoutEffect(() => { g.at.forEach((x, i) => inst.current!.setMatrixAt(i, x)); inst.current!.instanceMatrix.needsUpdate = true; }, [g]);
  useFrame((_, dt) => {
    const t = Math.max(0, pose.t), goal = 1.5 * (1 - smooth((t - 0.45) / 0.4)) + 0.9 * smooth((t - 3.5) / 0.4), d = Math.min(dt, 0.05);
    v.current += (goal - v.current) * (1 - Math.exp(-d * 7)); spin.current!.rotation.z += v.current * d;
    const f = m.floor, go = (v.current * d * 3.728) / 9; for (const x of [f.map!, f.normalMap!, f.roughnessMap!]) x.offset.x = (x.offset.x - go) % 1;
  });
  return (
    <group ref={spin}>
      <mesh geometry={g.tyre} material={m.wall} /><instancedMesh ref={inst} args={[g.block, m.rubber, g.at.length]} frustumCulled={false} />
      <mesh geometry={g.rim} material={m.black} /><mesh geometry={g.dots.strip} material={m.strip} /><mesh geometry={g.dots.edge} material={m.black} />
      <mesh geometry={g.spokes} material={m.wire} /><mesh geometry={g.hub} material={m.black} />
      <mesh geometry={g.disc} material={m.steel} position={[0, 0, DISC_Z]} /><mesh geometry={g.lock} material={m.black} position={[0, 0, DISC_Z + 0.012]} />
    </group>
  );
}
function Fork({ m }: { m: Mats }) {
  const g = useMemo(() => ({ l: blade(1), r: blade(-1), c: crown(), cup: cup(), s: steerer(), a: dropout(1), b: dropout(-1), lever: lever(), h: hose(), end: sleeve() }), []);
  return (
    <>
      <mesh geometry={g.l} material={m.left} /><mesh geometry={g.r} material={m.right} /><mesh geometry={g.c} material={m.neon} /><mesh geometry={g.cup} material={m.black} /><mesh geometry={g.s} material={m.frame} />
      <mesh geometry={g.a.plate} material={m.neon} /><mesh geometry={g.b.plate} material={m.neon} /><mesh geometry={g.a.nut} material={m.alloy} /><mesh geometry={g.b.nut} material={m.alloy} /><mesh geometry={g.lever} material={m.alloy} />
      <mesh geometry={g.h} material={m.satin} /><mesh geometry={g.end.nut} material={m.alloy} /><mesh geometry={g.end.boot} material={m.satin} />
    </>
  );
}
const BOLTS: [number, number][] = [[-0.265, 0.03], [0.265, 0.03]];
function Caliper({ m }: { m: Mats }) {
  const g = useMemo(() => ({ a: half(1), b: half(-1), ba: boss(1), bb: boss(-1), pad: pad(), pin: new THREE.CylinderGeometry(0.014, 0.014, 0.36, 12).rotateX(Math.PI / 2), pis: piston(), seal: seal(), bolt: bolt(), mount: new THREE.CapsuleGeometry(0.075, 0.5, 6, 16).rotateZ(Math.PI / 2).scale(1, 1, 0.55) }), []);
  const root = useRef<THREE.Group>(null), r = useRef<Record<string, THREE.Object3D | null>>({}), last = useRef(-1);
  const set = (k: string) => (e: THREE.Object3D | null) => { r.current[k] = e; };
  useFrame(() => {
    const t = Math.max(0, pose.t), u = Math.round(smooth((t - 1.15) / 0.75) * (1 - smooth((t - 3.05) / 0.7)) * 1000) / 1000, squeeze = smooth((t - 0.45) / 0.3) * (1 - smooth((t - 1.1) / 0.2));
    if (u + squeeze === last.current) return;
    last.current = u + squeeze; pose.moved = true;
    const o = r.current, z = (k: string, v: number) => { const e = o[k]; if (e) e.position.z = v; };
    root.current!.position.set(0, 0.7 + u * 0.95, DISC_Z + u * 0.5);
    z("a", u * 0.62); z("b", -u * 0.62); z("pa", 0.05 - squeeze * 0.03 + u * 0.16); z("pb", -0.05 + squeeze * 0.03 - u * 0.16);
    z("ia", 0.085 + u * 0.26); z("ib", -0.085 - u * 0.26); z("sa", 0.16 + u * 0.36); z("sb", -0.16 - u * 0.36); z("bolts", 0.2 + u * 1.05); z("pin", u * 0.0);
    o.pin!.position.y = 0.185 + u * 0.32; o.mount!.visible = u < 0.9;
  });
  return (
    <group rotation={[0, 0, CAL - Math.PI / 2]}>
      <mesh ref={set("mount")} geometry={g.mount} material={m.cast} position={[-0.16, 0.87, DISC_Z + 0.16]} />
      <group ref={root}>
        <group ref={set("a")}><mesh geometry={g.a} material={m.cast} /><mesh geometry={g.ba.collar} material={m.neon} /><mesh geometry={g.ba.cap} material={m.black} /></group>
        <group ref={set("b")}><mesh geometry={g.b} material={m.cast} /><mesh geometry={g.bb.collar} material={m.neon} /><mesh geometry={g.bb.cap} material={m.black} /></group>
        <group ref={set("pa")}><mesh geometry={g.pad.lining} material={m.lining} /><mesh geometry={g.pad.plate} material={m.alloy} /></group>
        <group ref={set("pb")} rotation={[0, Math.PI, 0]}><mesh geometry={g.pad.lining} material={m.lining} /><mesh geometry={g.pad.plate} material={m.alloy} /></group>
        <group ref={set("ia")} position={[0, -0.035, 0]}><mesh geometry={g.pis} material={m.chrome} /></group>
        <group ref={set("ib")} position={[0, -0.035, 0]} rotation={[Math.PI, 0, 0]}><mesh geometry={g.pis} material={m.chrome} /></group>
        <mesh ref={set("sa")} geometry={g.seal} material={m.red} position={[0, -0.035, 0]} /><mesh ref={set("sb")} geometry={g.seal} material={m.red} position={[0, -0.035, 0]} />
        <mesh ref={set("pin")} geometry={g.pin} material={m.chrome} position={[0, 0.185, 0]} />
        <group ref={set("bolts")}>{BOLTS.map(([x, y]) => <mesh key={x} geometry={g.bolt} material={m.alloy} position={[x, y, 0]} />)}</group>
      </group>
    </group>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
const SHOTS: Shot[] = [
  { pos: [-5.2, 1.0, 11.4], at: [0.1, 0.75, 0], sx: -0.2, sy: 0.17 },
  { pos: [-1.5, 0.9, 4.3], at: [0.3, 0.3, 0.45], sx: -0.2, sy: 0.17 },
  { pos: [-0.5, 2.1, 4.5], at: [1.25, 0.72, 0.95], sx: -0.16, sy: 0.17 },
  { pos: [4.7, 2.0, 1.75], at: [1.4, 0.82, 0.95], sx: -0.18, sy: 0.17 },
  { pos: [5.2, 1.5, 15.4], at: [0.2, 0.55, 0], sx: -0.2, sy: 0.17 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();
function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const goal = rest(stage.p), d = Math.min(dt, 0.1);
    pose.t = pose.t < 0 ? goal : pose.t + (goal - pose.t) * (1 - Math.exp(-d * 6));
    const k = 1 - Math.exp(-d * 5), t = Math.max(0, pose.t);
    s.current.x += (stage.mx - s.current.x) * k * 0.4; s.current.y += (stage.my - s.current.y) * k * 0.4;
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), f = smooth(t - i), a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f); T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height, narrow = asp < 1, tight = narrow ? 0 : THREE.MathUtils.clamp((1240 - size.width) / 300, 0, 1);
    A.sub(T).multiplyScalar(narrow ? 1.05 + (1 - asp) * 1.35 : Math.max(asp < 1.5 ? 1.12 : 1, 1 + tight * 0.3));
    const far = A.length() * 0.045; A.add(T); A.x += s.current.x * far; A.y += s.current.y * far * 0.6;
    cam.position.copy(A); cam.lookAt(T);
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.04, sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  }, -1);
  return null;
}
/** A real workshop, photographed all round, lights the scene and stands out of focus behind it. */
function Workshop({ m }: { m: Mats }) {
  const sky = useLoader(HDRLoader, "/tex/workshop.hdr"), back = useLoader(THREE.TextureLoader, "/tex/back.webp"), { scene, gl } = useThree(), n = useRef(0);
  useLayoutEffect(() => {
    sky.mapping = back.mapping = THREE.EquirectangularReflectionMapping; back.colorSpace = THREE.SRGBColorSpace;
    scene.environment = sky; scene.background = back; scene.backgroundIntensity = 0.09; scene.environmentIntensity = 0.6;
    scene.environmentRotation.set(0, 2.2, 0); scene.backgroundRotation.set(0, 2.2, 0);
    scene.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { const flat = x.material === m.floor || x.material === m.under; x.castShadow = !flat; x.receiveShadow = true; } });
    return () => { scene.environment = scene.background = null; };
  }, [sky, back, scene, m]);
  // A turning wheel keeps the same shadow, so it is only drawn again while the brake moves.
  useLayoutEffect(() => { gl.shadowMap.autoUpdate = false; }, [gl]);
  useFrame(() => { if (n.current++ < 5 || pose.moved) { gl.shadowMap.needsUpdate = true; pose.moved = false; } });
  return (
    <group>
      <mesh receiveShadow material={m.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.726, 0]}><planeGeometry args={[FLOOR, FLOOR]} /></mesh>
      <mesh material={m.under} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.72, 0]} renderOrder={1}><planeGeometry args={[4.6, 2.2]} /></mesh>
      <directionalLight castShadow position={[-6, 11, 8]} intensity={3.4} color="#fff4e6" shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={3} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={2} shadow-camera-far={26} />
      <directionalLight position={[6, 6, -9]} intensity={2.2} color="#dfe9ff" />
    </group>
  );
}
function Model() { const m = useMats(); return <><Wheel m={m} /><Fork m={m} /><Caliper m={m} /><Workshop m={m} /></>; }

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-5.2, 1, 11.4], fov: 32, near: 0.4, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={[INK]} />
      <Suspense fallback={null}>
        <Rig />
        <Model />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
