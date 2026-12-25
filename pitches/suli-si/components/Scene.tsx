"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { act, isWarm, make, part, PICS, type Set3D } from "@/lib/ride";
import { load } from "@/lib/snow";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };
/** Which caption belongs to which stretch of the scroll. */
const SAY = [[0, 0.04], [0.058, 0.098], [0.11, 0.212], [0.232, 0.325], [0.43, 0.545], [0.565, 0.685], [0.855, 0.955]];

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, size } = useThree(), pics = useLoader(THREE.TextureLoader, PICS.map((n) => `/set/${n}.webp`)), [set, setSet] = useState<Set3D | null>(null), tall = size.width < size.height;
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => { let live = true; load().then(async (land) => { if (!live) return; const s = make(gl, land, pics, tall), cam = new THREE.PerspectiveCamera(); cam.position.y = 700; await gl.compileAsync(s.scene, cam).catch(() => {}); if (live) { setSet(s); onReady(); } }); return () => { live = false; }; }, [gl, pics, tall, onReady]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-Math.min(step, 0.5) * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, cam = state.camera as THREE.PerspectiveCamera;
    if (hero) {
      const n = SAY.findIndex(([a, b]) => p >= a && p <= b), say = n < 0 ? "-" : String(n);
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.012, 0.04))); hero.style.setProperty("--through", String(part(p, 0.972, 0.995)));
    }
    act(set, cam, p, state.clock.elapsedTime, size.width, size.height, s.sx, s.sy);
    gl.render(set.scene, cam);
    if (hero?.querySelector(".room[data-ready]")) isWarm();
  }, 1);
  return set ? <primitive object={set.scene} /> : null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 38, near: 0.1, far: 60000 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.setClearColor("#cfdcee"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
