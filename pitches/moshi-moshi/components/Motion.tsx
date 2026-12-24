"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/** Eases the mouse wheel and the jumps from the menu. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const own = new Lenis({ lerp: 0.12, anchors: true });
    let raf = requestAnimationFrame(function loop(t) {
      own.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); own.destroy(); };
  }, []);
  return null;
}
