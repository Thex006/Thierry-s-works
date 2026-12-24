"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const isIntegrated = (gl: THREE.WebGLRenderer) => {
  const c = gl.getContext();
  const e = c.getExtension("WEBGL_debug_renderer_info");
  return /intel|swiftshader|basic render/i.test(String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)));
};

/**
 * Prepares every shader and texture before the first frame, so the page never freezes mid scroll.
 * Mount it last, and keep the canvas loop off until onReady runs.
 */
export function Warm({ onReady, setDpr }: { onReady: () => void; setDpr: (d: number) => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    (async () => {
      setDpr(Math.min(devicePixelRatio, isIntegrated(gl) ? 1.25 : 1.75));
      const maps = new Set<THREE.Texture>();
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m) for (const v of Object.values(m)) if (v instanceof THREE.Texture && !v.isRenderTargetTexture) maps.add(v);
      });
      await gl.compileAsync(scene, camera).catch(() => {});
      for (const t of maps) {
        if (!live) return;
        gl.initTexture(t);
        await new Promise((r) => setTimeout(r));
      }
      if (live) onReady();
    })();
    return () => { live = false; };
  }, [gl, scene, camera, setDpr, onReady]);
  return null;
}

const LOW = 0.8;

/** Keeps 3D smooth: lowers the resolution first, tries once to raise it again, and asks for the 2D page last. */
export function Pace({ onSlow, dpr, setDpr }: { onSlow: () => void; dpr: number; setDpr: (d: number) => void }) {
  const s = useRef({ wait: 2, t: 0, n: 0, bad: 0, good: 0, tried: false });
  useFrame((_, dt) => {
    const w = s.current;
    // Browsers slow down pages nobody is looking at, so only measure while this one has focus.
    if (!document.hasFocus()) { w.wait = 1; w.t = w.n = w.bad = w.good = 0; return; }
    if (w.wait > 0) { w.wait -= Math.min(dt, 0.5); return; }
    w.t += dt; w.n++;
    if (w.t < 0.8) return;
    const fps = w.n / w.t;
    w.t = w.n = 0;
    w.good = fps > 55 ? w.good + 1 : 0;
    w.bad = fps < 34 ? w.bad + 1 : 0;
    if (w.bad >= 2 && dpr > LOW) {
      const next = fps > 14 && dpr > 1 ? 1 : LOW;
      setDpr(next);
      w.wait = 0.5; w.bad = 0;
    } else if (w.good >= 4 && dpr < 1 && !w.tried) {
      w.tried = true; w.good = 0; w.wait = 0.3;
      setDpr(1);
    } else if (w.bad >= 2 && fps < 22) onSlow();
  });
  return null;
}
