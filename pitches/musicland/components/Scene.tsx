"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { act, load, make, part, type Film } from "@/lib/film";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };
/** Which caption belongs to which stretch of the scroll. */
const SAY = [[0, 0.04], [0.095, 0.2], [0.24, 0.285], [0.292, 0.354], [0.425, 0.485], [0.665, 0.785], [0.945, 1]];

function Reel({ onReady }: Pick<Props, "onReady">) {
  const { gl, size } = useThree(), [film, setFilm] = useState<Film | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true; const font = getComputedStyle(document.documentElement).getPropertyValue("--font-title") || "sans-serif";
    Promise.all([load(), document.fonts.load(`800 80px ${font}`, "musiclandőű").catch(() => {})]).then(async ([kit]) => { if (!live) return; const f = make(gl, kit, font); await gl.compileAsync(f.scene, new THREE.PerspectiveCamera()).catch(() => {}); if (live) { setFilm(f); onReady(); } });
    return () => { live = false; };
  }, [gl, onReady]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!film) return;
    const s = v.current, dt = Math.min(step, 0.05), hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-Math.min(step, 0.5) * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p;
    if (hero) {
      const n = SAY.findIndex(([a, b]) => p >= a && p <= b), say = n < 0 ? "-" : String(n);
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", (1 - part(p, 0.012, 0.045)).toFixed(4));
    }
    act(film, state.camera as THREE.PerspectiveCamera, p, state.clock.elapsedTime, size.width, size.height, s.sx, s.sy);
    gl.render(film.scene, state.camera);
  }, 1);
  return film ? <primitive object={film.scene} /> : null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 36, near: 0.05, far: 60 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.setClearColor("#6e0004"); }}>
        <Reel onReady={has} />
        {there && <Warm onReady={done} setDpr={setDpr} />}
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
