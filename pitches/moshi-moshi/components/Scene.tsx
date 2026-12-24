"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ORDER } from "@/lib/content";
import { smooth, stage } from "@/lib/stage";
import { MAX, getTray, onWish, take, useTray } from "@/lib/tray";
import { Pace, Warm } from "./Pace";
import { Belt, CLOTH, Curtain, Dish, Frame, Light, TILT, useDishes } from "./Set";

const GAP = 2.05, SPAN = ORDER.length * GAP, FOV = 15;
/** What the camera shows: height and width in decimetres, and how high up the screen the belt sits. */
const frame = (w: number, h: number) => { const a = w / h, tall = Math.max(5.3, 3.9 / a); return { tall, across: tall * a, wide: a > 1.15, foot: 0.3, dist: tall / 2 / Math.tan((FOV * Math.PI) / 360) }; };
const useFrameSize = () => { const { size } = useThree(); return useMemo(() => frame(size.width, size.height), [size]); };

function Rig() {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera, f = useFrameSize(), s = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1), q = s.current, k = 1 - Math.exp(-d * 3);
    q.x += (stage.mx - q.x) * k; q.y += (stage.my - q.y) * k;
    cam.position.set(q.x * 0.55, 0.2 + Math.sin(TILT) * f.dist + q.y * 0.35, Math.cos(TILT) * f.dist); cam.lookAt(q.x * 0.08, 0.2, 0);
    cam.setViewOffset(size.width, size.height, 0, -(0.5 - f.foot) * size.height, size.width, size.height);
  }, -1);
  return null;
}

type Slot = { taken: boolean; fly: number; from: THREE.Vector3; x: number };

function Plates() {
  const d = useDishes(), f = useFrameSize(), tray = useTray(), { gl } = useThree();
  const refs = useRef<(THREE.Group | null)[]>([]), foods = useRef<(THREE.Group | null)[]>([]), pile = useRef<(THREE.Group | null)[]>([]), hover = useRef(-1);
  const slots = useMemo<Slot[]>(() => ORDER.map(() => ({ taken: false, fly: -1, from: new THREE.Vector3(), x: 0 })), []);
  /** Where plate number n lands: two piles on the counter, on the right. */
  const spot = useCallback((n: number, out: THREE.Vector3) => out.set(f.across / 2 - (f.wide ? 1.55 : 1.05) - Math.floor(n / 12) * 1.66, 0.02 + (n % 12) * 0.075, f.wide ? 1.52 : 1.98), [f]);
  const grab = useCallback((i: number) => {
    const s = slots[i]; if (s.taken || getTray().length >= MAX) return false;
    s.taken = true; s.fly = 0; s.from.copy(refs.current[i]!.position); take(ORDER[i]); return true;
  }, [slots]);
  useEffect(() => onWish((c) => {
    let best = -1, far = f.across / 2 + 0.2;
    slots.forEach((s, i) => { if (ORDER[i] === c && !s.taken && Math.abs(s.x) < far) { far = Math.abs(s.x); best = i; } });
    return best >= 0 && grab(best);
  }), [slots, grab, f]);
  const to = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    let flying = 0;
    slots.forEach((s, i) => {
      const g = refs.current[i]!, x = ((((i * GAP + stage.run + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      if (s.taken && s.fly < 0 && Math.abs(x) > f.across / 2 + 1.2) { s.taken = false; g.visible = true; foods.current[i]!.scale.setScalar(1); }
      s.x = x;
      if (s.fly >= 0) {
        flying++; s.fly += Math.min(dt, 0.05) / 0.85;
        if (s.fly >= 1) { s.fly = -1; g.visible = false; flying--; return; }
        const n = getTray().length - 1, k = smooth(s.fly); spot(Math.max(0, n), to);
        g.position.lerpVectors(s.from, to, k); g.position.y += Math.sin(Math.PI * k) * 0.85;
        foods.current[i]!.scale.setScalar(Math.max(0.001, 1 - smooth((s.fly - 0.5) / 0.4)));
        return;
      }
      if (s.taken) return;
      const lift = hover.current === i ? 0.13 : 0; g.position.set(x, g.position.y + (lift - g.position.y) * Math.min(1, dt * 14), 0);
    });
    const shown = tray.length - flying; pile.current.forEach((g, n) => { if (g) g.visible = n < shown; });
  });
  return (
    <>
      {ORDER.map((c, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g; }}>
          <Dish d={d} i={c} foodRef={(g) => { foods.current[i] = g; }} />
          <mesh geometry={d.hit} visible={false} onClick={(e) => { if (e.delta > 10) return; e.stopPropagation(); if (grab(i)) { hover.current = -1; gl.domElement.style.cursor = ""; } }}
            onPointerOver={(e) => { e.stopPropagation(); if (!slots[i].taken) { hover.current = i; gl.domElement.style.cursor = "pointer"; } }} onPointerOut={() => { if (hover.current === i) { hover.current = -1; gl.domElement.style.cursor = ""; } }} />
        </group>
      ))}
      {tray.map((c, n) => <group key={n} position={spot(n, new THREE.Vector3())} rotation={[0, n * 0.7, 0]} ref={(g) => { pile.current[n] = g; }}><Dish d={d} i={c} food={false} /></group>)}
    </>
  );
}

function Wall() {
  const f = useFrameSize(), { size } = useThree();
  return <Curtain wide={f.wide} print={size.height > 460} view={(f.across * (f.dist - CLOTH.z * Math.cos(TILT))) / f.dist} />;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false), [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas className="canvas" shadows={{ type: THREE.PCFShadowMap }} frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [0, 9, 16], fov: FOV, near: 2, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}>
      <color attach="background" args={["#0d0f16"]} />
      <Suspense fallback={null}>
        <Rig />
        <Light />
        <Wall />
        <Frame />
        <Belt />
        <Plates />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
