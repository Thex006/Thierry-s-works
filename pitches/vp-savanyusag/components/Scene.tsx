"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { act, dayOf, load, make, part, type Film } from "@/lib/film";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };
/** Which caption belongs to which stretch of the scroll. */
const SAY = [[0, 0.03], [0.06, 0.345], [0.45, 0.63], [0.93, 1]];

function Reel({ onReady, onSlow }: Props) {
  const { gl, size } = useThree(), [film, setFilm] = useState<Film | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true;
    load().then(async (kit) => {
      if (!live) return;
      const f = make(gl, kit), tiny = new THREE.WebGLRenderTarget(32, 32);
      for (const s of [f.table, f.sea, f.room, f.dustS, f.veilS]) await gl.compileAsync(s, f.eye).catch(() => {});
      for (const t of f.all) { if (!live) return; gl.initTexture(t); await new Promise((r) => setTimeout(r)); }
      // draws every place once, very small, so nothing has to be prepared in the middle of the scroll
      for (const p of [0, 0.2, 0.4, 0.5, 0.64, 0.7, 1]) { gl.setRenderTarget(tiny); act(f, gl, p, 0, 32, 32, 0, 0); gl.setRenderTarget(null); await new Promise((r) => setTimeout(r)); }
      tiny.dispose(); if (live) { setFilm(f); onReady(); }
    }).catch(() => live && onSlow());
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
    const p = s.p;
    if (hero) {
      const n = SAY.findIndex(([a, b]) => p >= a && p <= b), say = n < 0 ? "-" : String(n);
      if (hero.dataset.say !== say) hero.dataset.say = say;
      const day = String(dayOf(p)); if (n === 1 && hero.dataset.day !== day) { hero.dataset.day = day; const o = hero.querySelector("[data-days]"); if (o) o.textContent = `${day}. nap`; }
      hero.style.setProperty("--words", (1 - part(p, 0.006, 0.026)).toFixed(4));
    }
    act(film, gl, p, state.clock.elapsedTime, size.width, size.height, s.sx, s.sy);
  }, 1);
  return null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 30, near: 0.03, far: 120 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor("#1a1406"); gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) p.onSlow(); }); }}>
        <Reel onReady={has} onSlow={p.onSlow} />
        {there && <Warm onReady={done} setDpr={setDpr} />}
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
