"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { act, CUT, isWarm, load, make, part, type Film } from "@/lib/film";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };
/** Which caption belongs to which stretch of the scroll. */
const SAY = [[0, 0.045], [0.085, 0.165], [0.2, 0.29], [0.375, 0.465], [0.54, 0.6], [0.672, 0.75], [0.8, 0.86]];

function Reel({ onReady }: Pick<Props, "onReady">) {
  const { gl, size } = useThree(), [film, setFilm] = useState<Film | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true; const font = getComputedStyle(document.documentElement).getPropertyValue("--font-credit") || "sans-serif";
    Promise.all([load(), document.fonts.load(`80px ${font}`).catch(() => {})]).then(async ([kit]) => { if (!live) return; const f = make(gl, kit, font); await Promise.all([gl.compileAsync(f.scene, new THREE.PerspectiveCamera()), gl.compileAsync(f.house2, f.eye)]).catch(() => {}); if (live) { setFilm(f); onReady(); } });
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
    const p = s.p, cam = state.camera as THREE.PerspectiveCamera, [p0, p1] = CUT.page, [c0, c1] = CUT.clap;
    if (hero) {
      const n = SAY.findIndex(([a, b]) => p >= a && p <= b), say = n < 0 ? "-" : String(n), put = (k: string, x: number) => hero.style.setProperty(k, x.toFixed(4));
      if (hero.dataset.say !== say) hero.dataset.say = say;
      put("--words", 1 - part(p, 0.012, 0.045)); put("--bars", part(p, 0.07, 0.12) * (1 - part(p, 0.95, 0.985)));
      put("--flash", p > p0 - 0.004 && p < p0 + 0.02 ? 1 - (p - p0 + 0.004) / 0.024 : 0); put("--print", p < p0 ? 0 : 0.35 + 0.65 * part(p, p0, p0 + 0.02));
      const snap = c0 + 0.036, open = part(p, c0 + 0.004, c0 + 0.02); put("--clap", part(p, c0, c0 + 0.014)); put("--stick", p < snap ? open : Math.max(0, 1 - (p - snap) / 0.004)); put("--jolt", p > snap + 0.004 ? Math.max(0, 1 - (p - snap - 0.004) / 0.008) : 0);
      const on = p > c0 && p < c1 ? "clap" : p >= p0 && p <= c0 + 0.015 ? "print" : "";
      if (hero.dataset.cut !== on) hero.dataset.cut = on;
    }
    const hall = act(film, cam, p, state.clock.elapsedTime, size.width, size.height, s.sx, s.sy);
    // nothing is drawn behind the black bars of the cinema format
    const bar = Math.floor(innerHeight * 0.085 * part(p, 0.07, 0.12) * (1 - part(p, 0.95, 0.985)) - 1); gl.setScissorTest(bar > 0); if (bar > 0) gl.setScissor(0, bar, size.width, size.height - 2 * bar);
    if (hall) gl.render(film.house2, film.eye); else if (hero?.dataset.cut !== "clap" || p < c0 + 0.015) gl.render(film.scene, cam);
    if (hero?.querySelector(".room[data-ready]")) isWarm();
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
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.setClearColor("#030303"); }}>
        <Reel onReady={has} />
        {there && <Warm onReady={done} setDpr={setDpr} />}
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
