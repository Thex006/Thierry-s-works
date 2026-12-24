"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DRIVER, EDGE, LEN, OUT, PINS, TIP, TOP, edge, pinY, smooth } from "@/lib/lock";
import { rest, stage } from "@/lib/stage";
import { Pace, Warm } from "./Pace";

const L = 2.3; // half the length of the barrel
const metal = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, envMapIntensity: 1.15 });

function mats() {
  return {
    brass: metal("#c78a26", 0.26),
    brassCut: metal("#d9a445", 0.36),
    brassDark: metal("#6e4f1d", 0.6),
    steel: metal("#8f9aa1", 0.28),
    steelCut: metal("#a9b3b9", 0.38),
    steelDark: metal("#454d52", 0.6),
    nickel: metal("#d5d9da", 0.2),
    copper: metal("#b8683c", 0.28),
    spring: metal("#8d979c", 0.25),
  };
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
  // Pins, turned with chamfered ends
  const pin = (len: number, r: number, point: number) => new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(r, point), new THREE.Vector2(r, len - 0.03), new THREE.Vector2(r - 0.03, len), new THREE.Vector2(0, len),
  ], 40);
  const helix = new THREE.CatmullRomCurve3(Array.from({ length: 141 }, (_, i) => {
    const a = (i / 140) * Math.PI * 14;
    return new THREE.Vector3(Math.cos(a) * 0.12, i / 140, Math.sin(a) * 0.12);
  }));
  const cam = new THREE.Shape();
  cam.absarc(0, 0, 0.62, Math.PI * 0.15, Math.PI * 0.85, true); cam.lineTo(-0.34, 1.75); cam.absarc(0, 1.75, 0.34, Math.PI, 0, true); cam.closePath();
  return {
    housing, face, barrel, barrelFace, key, groove: g2, cam: extrude(cam, 0.16, 0.02),
    keyPins: LEN.map((l) => pin(l, 0.168, 0.13)), driver: pin(DRIVER, 0.168, 0.03), spring: new THREE.TubeGeometry(helix, 200, 0.022, 8),
    collar: new THREE.TorusGeometry(1.2, 0.2, 24, 96),
  };
}

function Lock() {
  const g = useMemo(geos, []);
  const m = useMemo(mats, []);
  const turn = useRef<THREE.Group>(null);
  const key = useRef<THREE.Group>(null);
  const kp = useRef<(THREE.Mesh | null)[]>([]);
  const dp = useRef<(THREE.Mesh | null)[]>([]);
  const sp = useRef<(THREE.Mesh | null)[]>([]);
  const cur = useRef(-1);
  useFrame((_, dt) => {
    const goal = rest(stage.p);
    cur.current = cur.current < 0 ? goal : cur.current + (goal - cur.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 7));
    const t = cur.current;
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
  return (
    <group scale={[-1, 1, 1]}>
      <mesh geometry={g.housing} material={m.steel} />
      <mesh geometry={g.face} material={m.steelCut} position={[0, 0, -BACK]} />
      <mesh material={m.steelDark} position={[0, (TOP + 1.02) / 2, -BACK - 0.001]}><planeGeometry args={[L * 2 - 0.1, TOP - 1.02]} /></mesh>
      {PINS.map((x, i) => (
        <group key={x} position={[x, 0, -0.1]}>
          <mesh ref={(e) => { dp.current[i] = e; }} geometry={g.driver} material={m.steel} />
          <mesh ref={(e) => { sp.current[i] = e; }} geometry={g.spring} material={m.spring} />
        </group>
      ))}
      <group ref={turn}>
        <mesh geometry={g.barrel} material={m.brass} />
        <mesh geometry={g.barrelFace} material={m.brassCut} position={[0, 0, -BACK]} />
        <mesh material={m.brassDark} position={[0, 0, -BACK + 0.001]}><planeGeometry args={[L * 2 - 0.02, 1.88]} /></mesh>
        {PINS.map((x, i) => <mesh key={x} ref={(e) => { kp.current[i] = e; }} geometry={g.keyPins[i]} material={m.copper} position={[x, 0, -0.1]} />)}
        <group ref={key} position={[OUT, 0, -0.1]}>
          <mesh geometry={g.key} material={m.nickel} />
          <mesh geometry={g.groove} material={m.steelDark} />
        </group>
        <mesh geometry={g.cam} material={m.steel} rotation={[0, Math.PI / 2, 0]} position={[L + 0.02, 0, 0]} />
        <mesh material={m.steelDark} rotation={[0, 0, Math.PI / 2]} position={[L + 0.24, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.16, 6]} /></mesh>
      </group>
    </group>
  );
}

type Shot = { pos: [number, number, number]; at: [number, number, number]; sx: number; sy: number };
/** The lock is mirrored so the key arrives from the right, clear of the copy on the left. */
const SHOTS: Shot[] = [
  { pos: [5.2, 2.6, 10.2], at: [0.9, 0.5, 0], sx: -0.19, sy: 0.18 },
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

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(new RoomEnvironment(), 0.03);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

/** A soft shadow drawn once, so the graphics card does not have to work it out every frame. */
function useShadow() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(34,52,61,${(0.5 * (0.5 + 0.5 * Math.cos((Math.PI * i) / 12)) ** 1.4).toFixed(3)})`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}
function Shadow({ size }: { size: [number, number] }) {
  const map = useShadow();
  return <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={size} /><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} /></mesh>;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [5.2, 2.6, 10.2], fov: 38, near: 0.1, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.92; }}>
      <Env />
      <directionalLight position={[-4, 6, 6]} intensity={2.2} color="#fff6e8" />
      <directionalLight position={[6, 2, 4]} intensity={0.8} color="#cfe4f2" />
      <Lock />
      <group position={[0, -2.1, 0]}><Shadow size={[7.6, 4.6]} /></group>
      <Rig />
      <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
      <Warm onReady={done} setDpr={setDpr} />
    </Canvas>
  );
}
