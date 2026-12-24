"use client";

import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | null = null;
/** Slides the page to a scroll position. */
export const slideTo = (y: number) => { if (lenis) lenis.scrollTo(y, { duration: 0.8 }); else scrollTo({ top: y }); };

/** Eases the wheel, and lets a sideways wheel or trackpad swipe move the page too. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const own = lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, gestureOrientation: "both", anchors: true });
    let raf = requestAnimationFrame(function loop(t) {
      own.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); own.destroy(); lenis = null; };
  }, []);
  return null;
}
