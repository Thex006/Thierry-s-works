"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BACK, make, SAY, tell, WARM } from "@/lib/film";
import { load, part, type Film } from "@/lib/reel";
import { moving, Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

function Reel({ onReady, onSlow }: Props) {
  const { gl } = useThree(), [film, setFilm] = useState<Film | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0, words: -1, rest: 0, skip: false, w: 0, h: 0 });
  const page = useRef<{ hero: HTMLElement; top: number; way: number } | null>(null);
  useEffect(() => {
    let live = true;
    load().then(async (kit) => {
      if (!live) return;
      const f = make(gl, kit), rest = () => new Promise((r) => setTimeout(r)), px = new Uint8Array(4), c = gl.getContext();
      for (const s of f.scenes) await gl.compileAsync(s, f.eye).catch(() => {});
      for (const t of f.textures) { if (!live) return; gl.initTexture(t); await rest(); }
      // The pictures now live on the graphics card, so the copies in memory can go.
      for (const t of f.textures) if (t.image instanceof ImageBitmap) t.image.close();
      // Draws every place once on the real canvas while it is still hidden. Reading a pixel back makes the browser finish
      // the work now, so nothing has to be prepared in the middle of the scroll.
      const box = gl.domElement;
      for (const p of WARM) { if (!live) return; f.draw(p, 0, box.clientWidth || 1, box.clientHeight || 1, 0, 0); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); await rest(); }
      if (live) { setFilm(f); onReady(); }
    }).catch((e) => { console.error(e); if (live) onSlow(); });
    return () => { live = false; };
  }, [gl, onReady, onSlow]);
  // Measures the page only when its size changes, never while scrolling.
  useEffect(() => {
    const hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement; if (!hero || !track) return;
    const look = () => { const top = track.getBoundingClientRect().top + scrollY; page.current = { hero, top: top - (parseFloat(getComputedStyle(hero).top) || 0), way: track.offsetHeight - hero.offsetHeight }; };
    const o = new ResizeObserver(look); o.observe(track); o.observe(hero); o.observe(document.body); look();
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => { o.disconnect(); removeEventListener("pointermove", move); };
  }, [gl]);

  useFrame((state, step) => {
    const at = page.current; if (!film || !at) return;
    const s = v.current, { width, height } = state.size, to = at.way > height * 0.5 ? Math.min(1, Math.max(0, (scrollY - at.top) / at.way)) : 0;
    s.p += (to - s.p) * (1 - Math.exp(-Math.min(step, 0.1) * 11)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-Math.min(step, 0.05) * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const still = s.p === to && Math.abs(s.px - s.sx) + Math.abs(s.py - s.sy) < 0.004, resized = s.w !== gl.domElement.width || s.h !== gl.domElement.height;
    s.rest = still ? s.rest + step : 0; moving.now = s.rest < 0.25;
    // With nothing to follow, half the pictures are enough for the dust and steam in the air.
    s.skip = still && s.rest > 0.3 && !s.skip; if (s.skip && !resized) return;
    s.w = gl.domElement.width; s.h = gl.domElement.height;
    const n = SAY.findIndex(([a, b]) => s.p >= a && s.p <= b), say = n < 0 ? "-" : String(n), words = Math.round((1 - part(s.p, SAY[0][1] * 0.3, SAY[0][1])) * 200) / 200;
    if (at.hero.dataset.say !== say) at.hero.dataset.say = say;
    if (words !== s.words) { s.words = words; at.hero.style.setProperty("--words", String(words)); }
    tell?.(at.hero, s.p);
    film.draw(s.p, state.clock.elapsedTime, width, height, s.sx, s.sy);
  }, 1);
  return null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={!warm || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 30, near: 0.03, far: 420 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.setClearColor(BACK); gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) p.onSlow(); }); }}>
        <Warm setDpr={setDpr} />
        <Reel onReady={has} onSlow={p.onSlow} />
        {there && !warm && <Go onReady={done} />}
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}

function Go({ onReady }: { onReady: () => void }) { useEffect(onReady, [onReady]); return null; }
