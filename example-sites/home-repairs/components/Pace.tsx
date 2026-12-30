"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Whether the picture is following the page right now. Set by the scene. */
export const moving = { now: false };

const isIntegrated = (gl: THREE.WebGLRenderer) => {
  const c = gl.getContext();
  const e = c.getExtension("WEBGL_debug_renderer_info");
  return /intel|swiftshader|basic render/i.test(String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)));
};

/** Picks a resolution the graphics chip can fill 60 times a second, before the first picture is drawn. */
export function Warm({ setDpr }: { setDpr: (d: number) => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const low = isIntegrated(gl), c = gl.domElement, area = Math.max(1, c.clientWidth * c.clientHeight);
    setDpr(Math.max(0.8, Math.min(devicePixelRatio, low ? 1.25 : 1.75, Math.sqrt((low ? 1.1e6 : 3.2e6) / area))));
  }, [gl, setDpr]);
  return null;
}

const LOW = 0.8;

/** Keeps 3D smooth: lowers the resolution first, tries once to raise it again, and asks for the 2D page last. A new
 *  resolution causes a short stutter of its own, so it waits for a moment when the page is still. */
export function Pace({ onSlow, dpr, setDpr }: { onSlow: () => void; dpr: number; setDpr: (d: number) => void }) {
  const s = useRef({ wait: 2, t: 0, n: 0, bad: 0, good: 0, tried: false, next: 0 });
  useFrame((_, dt) => {
    const w = s.current;
    if (w.next && !moving.now) { setDpr(w.next); w.next = 0; w.wait = 0.5; w.t = w.n = w.bad = w.good = 0; return; }
    // Browsers slow down pages nobody is looking at, so only measure while this one has focus.
    if (!document.hasFocus()) { w.wait = 1; w.t = w.n = w.bad = w.good = 0; return; }
    if (w.wait > 0) { w.wait -= Math.min(dt, 0.5); return; }
    // One long gap is usually another program. Only steady slowness counts.
    if (dt > 0.2 || !moving.now) return;
    w.t += dt; w.n++;
    if (w.t < 0.8) return;
    const fps = w.n / w.t;
    w.t = w.n = 0;
    w.good = fps > 55 ? w.good + 1 : 0;
    w.bad = fps < 45 ? w.bad + 1 : 0;
    if (w.bad >= 2 && dpr > LOW) {
      w.next = fps > 25 && dpr > 1 ? 1 : LOW; w.bad = 0;
    } else if (w.good >= 6 && dpr < 1 && !w.tried) {
      w.tried = true; w.good = 0; w.next = 1;
    } else if (w.bad >= 3 && fps < 20) onSlow();
  });
  return null;
}
