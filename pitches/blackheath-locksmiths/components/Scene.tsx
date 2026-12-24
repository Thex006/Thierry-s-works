"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DRIVER, EDGE, LEN, OUT, PINS, TIP, TOP, edge, pinY, smooth } from "@/lib/lock";
import { rest, stage } from "@/lib/stage";
import { Pace, Warm } from "./Pace";

const L = 2.3; // half the length of the barrel
const BENCH = -2.05; // the bench, behind the lock: we look straight down on it
/** Tells the light when the lock has moved, so shadows are only drawn again when they change. */
const pose = { moved: true };

const TEX = ["bench", "bench-n", "bench-r", "brush-n", "brush-r", "mill-n", "walnut"].map((n) => `/tex/${n}.webp`);

function useMats() {
  const t = useLoader(THREE.TextureLoader, TEX);
  return useMemo(() => {
    const [bench, benchN, benchR, brushN, brushR, millN, wood] = t;
    for (const x of t) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; }
    bench.colorSpace = wood.colorSpace = THREE.SRGBColorSpace;
    for (const x of [bench, benchN, benchR]) { x.repeat.set(4, 4); x.rotation = 0.06; }
    for (const x of [brushN, brushR]) x.repeat.set(0.3, 0.55);
    millN.repeat.set(0.3, 0.76); wood.repeat.set(0.16, 0.16);
    const metal = (color: string, roughness: number, n: number, map = brushN) => new THREE.MeshStandardMaterial({
      color, metalness: 1, roughness, roughnessMap: brushR, normalMap: map, normalScale: new THREE.Vector2(n, n),
    });
    return {
      brass: metal("#dab077", 0.5, 0.3), brassCut: metal("#e4c08c", 0.56, 0.32, millN), brassDark: metal("#5a482c", 0.9, 0.3),
      steel: metal("#bcbec0", 0.5, 0.26), steelCut: metal("#d2d4d6", 0.58, 0.3, millN), steelDark: metal("#434446", 0.9, 0.3),
      nickel: metal("#dcdbd7", 0.42, 0.24), pin: metal("#cf9f68", 0.42, 0.25), driver: metal("#c9c8c4", 0.4, 0.25), spring: metal("#b9b7b2", 0.4, 0),
      bench: new THREE.MeshStandardMaterial({ map: bench, normalMap: benchN, roughnessMap: benchR, color: "#c3d0da", roughness: 1.1, metalness: 0.1, envMapIntensity: 0.75 }),
      wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, color: "#d8c8b8" }),
    };
  }, [t]);
}

const rect = (s: THREE.Shape | THREE.Path, x0: number, y0: number, x1: number, y1: number) => {
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
};
const extrude = (s: THREE.Shape | THREE.Shape[], depth: number, bevel = 0.012, seg = 48) =>
  new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: seg, bevelOffset: -bevel });

/** Extrudes a profile drawn in (z, y) along the x axis. */
function along(s: THREE.Shape, len: number) {
  const g = extrude(s, len, 0.02, 64);
  g.rotateY(Math.PI / 2);
  g.scale(1, 1, -1);
  // The mirror flips winding, so flip it back.
  const p = g.index;
  if (!p) {
    for (const name of ["position", "normal", "uv"]) {
      const a = g.getAttribute(name) as THREE.BufferAttribute;
      for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) {
        const t = a.array[(i + 1) * a.itemSize + k];
        a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k];
        a.array[(i + 2) * a.itemSize + k] = t;
      }
    }
    g.computeVertexNormals();
  }
  g.translate(-len / 2, 0, 0);
  return g;
}

const BACK = 0.3; // depth of the milled window
const W = 0.2; // half width of a pin chamber

/** The wooden cradle, drawn in (z, y): a deep step for the round barrel and a high one for the pin stack. */
function blockShape() {
  const s = new THREE.Shape();
  s.moveTo(BENCH + 0.04, -1.75); s.lineTo(-1.46, -1.75); s.lineTo(-1.46, 1.5); s.lineTo(-0.82, 1.5); s.lineTo(-0.82, 3.05); s.lineTo(BENCH + 0.04, 3.05); s.closePath();
  return s;
}

function geos() {
  // Housing, back half: a euro style body with the barrel bore removed.
  const h = new THREE.Shape();
  const bz = -BACK;
  const ang = Math.asin(BACK / 1.42);
  h.moveTo(bz, TOP + 0.35); h.lineTo(-0.78, TOP + 0.35); h.lineTo(-0.78, 1.18);
  h.absarc(0, 0, 1.42, Math.PI - Math.asin(1.18 / 1.42), Math.PI * 1.5 - ang, false);
  h.lineTo(bz, -Math.sqrt(1.015 ** 2 - bz ** 2));
  h.absarc(0, 0, 1.015, Math.PI * 1.5 - Math.asin(BACK / 1.015), Math.PI / 2 + Math.asin(BACK / 1.015), true);
  h.closePath();
  const housing = along(h, L * 2);
  // Housing, cut face: lands between the pin chambers.
  const xs = [-L, ...PINS.flatMap((p) => [p - W, p + W]), L];
  const lands: THREE.Shape[] = [];
  for (let i = 0; i < xs.length; i += 2) { const s = new THREE.Shape(); rect(s, xs[i], 1.015, xs[i + 1], TOP); lands.push(s); }
  const cap = new THREE.Shape(); rect(cap, -L, TOP, L, TOP + 0.35); lands.push(cap);
  const foot = new THREE.Shape(); rect(foot, -L, -1.42, L, -1.015); lands.push(foot);
  const face = extrude(lands, BACK, 0.012);
  // Barrel, back half and cut face with a keyway.
  const b = new THREE.Shape();
  b.moveTo(bz, 0.954); b.absarc(0, 0, 0.995, Math.PI / 2 + Math.asin(BACK), Math.PI * 1.5 - Math.asin(BACK), false); b.closePath();
  const barrel = along(b, L * 2);
  const bl: THREE.Shape[] = [];
  for (let i = 0; i < xs.length; i += 2) { const s = new THREE.Shape(); rect(s, xs[i], EDGE + 0.06, xs[i + 1], 0.985); bl.push(s); }
  const floor = new THREE.Shape(); rect(floor, -L, -0.985, L, -0.68); bl.push(floor);
  const barrelFace = extrude(bl, BACK, 0.012);
  // Key
  const k = new THREE.Shape();
  const x0 = -L - 0.25;
  k.moveTo(x0, -0.62); k.lineTo(TIP - 0.22, -0.62); k.lineTo(TIP, -0.42);
  for (let x = TIP; x >= -2; x -= 0.02) k.lineTo(x, edge(x));
  k.lineTo(-2, EDGE); k.lineTo(x0, EDGE); k.lineTo(x0, 0.52); k.lineTo(x0 - 0.35, 0.52);
  const c = [x0 - 1.35, -0.15] as const;
  k.absarc(c[0], c[1], 1.12, 0.62, -0.62 + Math.PI * 2 - 0.0, false);
  k.lineTo(x0 - 0.35, -0.82); k.lineTo(x0, -0.82); k.closePath();
  const hole = new THREE.Path(); hole.absarc(c[0] - 0.42, c[1], 0.34, 0, Math.PI * 2, true); k.holes.push(hole);
  const key = extrude(k, 0.13, 0.025, 72); key.translate(0, 0, -0.065);
  const groove = new THREE.Shape(); rect(groove, x0, -0.36, TIP - 0.35, -0.24);
  const g2 = extrude(groove, 0.15, 0); g2.translate(0, 0, -0.075);
  // Pins, turned with crisp chamfers
  const pin = (len: number, r: number, point: number) => toCreasedNormals(new THREE.LatheGeometry([
    [0, 0], [0.045, 0], [0.06, 0.012], [r - 0.008, point - 0.01], [r, point + 0.01], [r, len - 0.035], [r - 0.03, len], [0, len],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 40), 0.5);
  const helix = new THREE.CatmullRomCurve3(Array.from({ length: 193 }, (_, i) => {
    const a = (i / 192) * Math.PI * 16;
    return new THREE.Vector3(Math.cos(a) * 0.125, i / 192, Math.sin(a) * 0.125);
  }));
  const cam = new THREE.Shape();
  cam.absarc(0, 0, 0.62, Math.PI * 0.15, Math.PI * 0.85, true); cam.lineTo(-0.34, 1.75); cam.absarc(0, 1.75, 0.34, Math.PI, 0, true); cam.closePath();
  return {
    housing, face, barrel, barrelFace, key, groove: g2, cam: extrude(cam, 0.16, 0.02),
    keyPins: LEN.map((l) => pin(l, 0.168, 0.13)), driver: pin(DRIVER, 0.168, 0.03), spring: new THREE.TubeGeometry(helix, 220, 0.027, 8),
    chamber: new THREE.CylinderGeometry(W, W, 1, 28, 1, true, Math.PI / 2, Math.PI),
    rim: new THREE.TorusGeometry(0.98, 0.036, 12, 72),
    block: extrude(blockShape(), 4.1, 0.04, 6),
  };
}

type Mats = ReturnType<typeof useMats>;
type Geos = ReturnType<typeof geos>;

function Lock({ m, g }: { m: Mats; g: Geos }) {
  const turn = useRef<THREE.Group>(null);
  const key = useRef<THREE.Group>(null);
  const kp = useRef<(THREE.Mesh | null)[]>([]);
  const dp = useRef<(THREE.Mesh | null)[]>([]);
  const sp = useRef<(THREE.Mesh | null)[]>([]);
  const cur = useRef(-1);
  const drawn = useRef(-1);
  useFrame((_, dt) => {
    const goal = rest(stage.p);
    cur.current = cur.current < 0 ? goal : cur.current + (goal - cur.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 7));
    const t = cur.current;
    if (Math.abs(t - drawn.current) < 0.0004) return;
    drawn.current = t; pose.moved = true;
    // Key slides in between stop 1 and 3, then the barrel turns.
    const inn = t < 1 ? smooth(t) * 0.22 : 0.22 + 0.78 * smooth((t - 1) / 1.85);
    const d = OUT * (1 - inn);
    if (key.current) key.current.position.x = d;
    PINS.forEach((_, i) => {
      const y = pinY(i, d);
      const top = y + LEN[i];
      kp.current[i]?.position.setY(y);
      dp.current[i]?.position.setY(top);
      const s = sp.current[i];
      if (s) { s.position.y = top + DRIVER; s.scale.y = TOP - top - DRIVER; }
    });
    if (turn.current) turn.current.rotation.x = smooth((t - 3.05) / 0.85) * 1.15;
  });
  const cast = { castShadow: true, receiveShadow: true };
  return (
    <>
      <mesh {...cast} geometry={g.block} material={m.wood} rotation={[0, -Math.PI / 2, 0]} scale={[1, 1, 1]} position={[2.05, 0, 0]} />
      <mesh {...cast} geometry={g.housing} material={m.steel} />
      <mesh {...cast} geometry={g.face} material={[m.steelCut, m.steel]} position={[0, 0, -BACK]} />
      <mesh receiveShadow material={m.steelDark} position={[0, (TOP + 1.02) / 2, -BACK - 0.001]}><planeGeometry args={[L * 2 - 0.1, TOP - 1.02]} /></mesh>
      {PINS.map((x, i) => (
        <group key={x} position={[x, 0, -0.1]}>
          <mesh receiveShadow geometry={g.chamber} material={m.steelDark} position={[0, (TOP + 1) / 2, 0]} scale={[1, TOP - 1, 1]} />
          <mesh {...cast} ref={(e) => { dp.current[i] = e; }} geometry={g.driver} material={m.driver} />
          <mesh {...cast} ref={(e) => { sp.current[i] = e; }} geometry={g.spring} material={m.spring} />
        </group>
      ))}
      <group ref={turn}>
        <mesh {...cast} geometry={g.barrel} material={m.brass} />
        <mesh {...cast} geometry={g.barrelFace} material={[m.brassCut, m.brass]} position={[0, 0, -BACK]} />
        <mesh receiveShadow material={m.brassDark} position={[0, 0, -BACK + 0.001]}><planeGeometry args={[L * 2 - 0.02, 1.88]} /></mesh>
        {PINS.map((x, i) => <mesh key={x} {...cast} ref={(e) => { kp.current[i] = e; }} geometry={g.keyPins[i]} material={m.pin} position={[x, 0, -0.1]} />)}
        <group ref={key} position={[OUT, 0, -0.1]}><Key m={m} g={g} /></group>
        <mesh {...cast} geometry={g.cam} material={m.steel} rotation={[0, Math.PI / 2, 0]} position={[L + 0.02, 0, 0]} />
        <mesh {...cast} material={m.steelDark} rotation={[0, 0, Math.PI / 2]} position={[L + 0.24, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.16, 6]} /></mesh>
      </group>
    </>
  );
}

function Key({ m, g }: { m: Mats; g: Geos }) {
  return (
    <>
      <mesh castShadow receiveShadow geometry={g.key} material={[m.nickel, m.brass]} />
      <mesh geometry={g.groove} material={m.steelDark} />
      <mesh receiveShadow geometry={g.rim} material={m.nickel} position={[-L - 1.6, -0.15, 0]} scale={[1, 1, 2.1]} />
    </>
  );
}

/** Loose parts on the bench: spare springs and driver pins, and a key that was cut before. */
const SPARE: [number, number, number][] = [[3.75, 2.2, 0.5], [4.7, 2.75, 1.75], [0.5, -3.0, -0.25]];
const COILS: [number, number, number][] = [[3.3, 3.1, 0.9], [-0.9, -2.75, 2.2], [2.5, -3.35, 0.7]];

/** The dark a heavy thing leaves around itself where it touches the bench. */
function useContact() {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const x = c.getContext("2d")!;
    x.filter = "blur(17px)"; x.fillStyle = "rgba(2,8,14,.95)"; x.fillRect(52, 52, 152, 152);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Bench({ m, g }: { m: Mats; g: Geos }) {
  const { scene, gl } = useThree();
  const sky = useLoader(HDRLoader, "/tex/shop.hdr");
  const lamp = useRef<THREE.DirectionalLight>(null);
  const n = useRef(0), contact = useContact();
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = sky; scene.environmentIntensity = 0.8; scene.environmentRotation.set(1.25, 0.5, 0);
    gl.shadowMap.autoUpdate = false;
    const l = lamp.current!; scene.add(l.target);
    return () => { scene.environment = null; scene.remove(l.target); };
  }, [sky, scene, gl]);
  useFrame(() => { if (n.current++ < 5 || pose.moved) { gl.shadowMap.needsUpdate = true; pose.moved = false; } });
  return (
    <>
      <mesh material={m.bench} position={[0, 0, BENCH]} receiveShadow><planeGeometry args={[56, 56]} /></mesh>
      <mesh position={[0, 0.65, BENCH + 0.004]}><planeGeometry args={[7.6, 8.6]} /><meshBasicMaterial map={contact} transparent depthWrite={false} toneMapped={false} /></mesh>
      {SPARE.map(([x, y, a]) => <mesh key={x} castShadow receiveShadow geometry={g.driver} material={m.driver} position={[x, y, BENCH + 0.17]} rotation={[0, 0, a]} />)}
      {COILS.map(([x, y, a]) => <mesh key={x} castShadow geometry={g.spring} material={m.spring} position={[x, y, BENCH + 0.15]} rotation={[0, 0, a]} scale={[1, 1.15, 1]} />)}
      <group position={[8.3, -3.0, BENCH + 0.09]} rotation={[0, 0, 2.62]} scale={0.98}><Key m={m} g={g} /></group>
      <directionalLight ref={lamp} castShadow position={[-7, 9, 13]} intensity={2.7} color="#fff1de" shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={3.5}
        shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={4} shadow-camera-far={34} />
    </>
  );
}

function Model() {
  const m = useMats();
  const g = useMemo(geos, []);
  return (
    <>
      <group scale={[-1, 1, 1]}><Lock m={m} g={g} /></group>
      <Bench m={m} g={g} />
    </>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
/** The lock is mirrored so the key arrives from the right, clear of the copy on the left. */
const SHOTS: Shot[] = [
  { pos: [5.2, 2.6, 10.2], at: [0.9, 0.5, 0], sx: -0.205, sy: 0.18 },
  { pos: [1.9, 1.5, 8.8], at: [0.4, 0.7, 0], sx: -0.18, sy: 0.16 },
  { pos: [-1.2, 1.6, 7.2], at: [0.2, 0.75, 0], sx: -0.19, sy: 0.16 },
  { pos: [0, 1.1, 6.6], at: [0.1, 0.85, 0], sx: -0.19, sy: 0.16 },
  { pos: [5.0, 2.3, 9.4], at: [1.3, 0.4, 0], sx: -0.2, sy: 0.16 },
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3();

function Rig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ t: -1, x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    const goal = rest(stage.p);
    s.current.t = s.current.t < 0 ? goal : s.current.t + (goal - s.current.t) * k;
    s.current.x += (stage.mx - s.current.x) * k * 0.4;
    s.current.y += (stage.my - s.current.y) * k * 0.4;
    const t = s.current.t;
    const i = Math.min(SHOTS.length - 2, Math.floor(t));
    const f = smooth(t - i);
    const a = SHOTS[i], b = SHOTS[i + 1];
    A.fromArray(a.pos).lerp(B.fromArray(b.pos), f);
    T.fromArray(a.at).lerp(U.fromArray(b.at), f);
    const asp = size.width / size.height;
    const narrow = asp < 1;
    if (narrow) { A.x -= T.x * 0.7; T.x *= 0.3; }
    // Small laptops and tablets: step back and move the lock clear of the copy.
    const tight = narrow ? 0 : THREE.MathUtils.clamp((1240 - size.width) / 300, 0, 1);
    A.sub(T).multiplyScalar(narrow ? 1.0 + (1 - asp) * 1.9 : Math.max(asp < 1.5 ? 1.15 : 1, 1 + tight * 0.42)).add(T);
    A.x += s.current.x * 0.5; A.y += s.current.y * 0.3;
    cam.position.copy(A);
    cam.lookAt(T);
    const sx = narrow ? 0 : a.sx + (b.sx - a.sx) * f - tight * 0.075;
    const sy = narrow ? a.sy + (b.sy - a.sy) * f : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [5.2, 2.6, 10.2], fov: 38, near: 0.1, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={["#1d3346"]} />
      <Suspense fallback={null}>
        <Rig />
        <Model />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
