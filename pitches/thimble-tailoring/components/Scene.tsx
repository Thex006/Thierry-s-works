"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BACK, make, SAY, tell, WARM } from "@/lib/film";
import { load, part, type Film } from "@/lib/reel";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

function Reel({ onReady, onSlow }: Props) {
  const { gl, size } = useThree(), [film, setFilm] = useState<Film | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true;
    load().then(async (kit) => {
      if (!live) return;
      const f = make(gl, kit), tiny = new THREE.WebGLRenderTarget(32, 32), rest = () => new Promise((r) => setTimeout(r));
      for (const s of f.scenes) await gl.compileAsync(s, f.eye).catch(() => {});
      for (const t of f.textures) { if (!live) return; gl.initTexture(t); await rest(); }
      // draws every place once, very small, so nothing has to be prepared in the middle of the scroll
      for (const p of WARM) { gl.setRenderTarget(tiny); f.draw(p, 0, 32, 32, 0, 0); gl.setRenderTarget(null); await rest(); }
      tiny.dispose(); if (live) { setFilm(f); onReady(); }
    }).catch((e) => { console.error(e); if (live) onSlow(); });
    return () => { live = false; };
  }, [gl, onReady, onSlow]);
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
    if (hero) {
      const n = SAY.findIndex(([a, b]) => s.p >= a && s.p <= b), say = n < 0 ? "-" : String(n);
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", (1 - part(s.p, SAY[0][1] * 0.3, SAY[0][1])).toFixed(4)); tell?.(hero, s.p);
    }
    film.draw(s.p, state.clock.elapsedTime, size.width, size.height, s.sx, s.sy);
  }, 1);
  return null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 30, near: 0.03, far: 420 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.setClearColor(BACK); gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) p.onSlow(); }); }}>
        <Reel onReady={has} onSlow={p.onSlow} />
        {there && <Warm onReady={done} setDpr={setDpr} />}
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
