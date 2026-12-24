"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { clamp01 } from "@/lib/lock";

const FRAMES = 30; // the last six show the barrel turning
const TURN = 24;
const src = (i: number) => `/lock/${String(i).padStart(2, "0")}.webp`;

/** The 2D version of the lock: thirty stills of the same lock on the bench, worked by a slider. */
export default function LockPhoto({ children }: { children: ReactNode }) {
  const [v, setV] = useState(0);
  const [shown, setShown] = useState(0);
  const loaded = useRef<Set<number>>(new Set([0]));
  const touched = useRef(false);
  const want = Math.round((v / 100) * (FRAMES - 1));
  const open = want >= TURN - 1;

  // Load the stills after the page has settled, then slide the key in once.
  useEffect(() => {
    let raf = 0, live = true;
    const all = Array.from({ length: FRAMES }, (_, i) => new Promise<void>((done) => {
      const im = new Image();
      im.onload = im.onerror = () => { if (im.naturalWidth) loaded.current.add(i); done(); };
      im.src = src(i);
    }));
    Promise.all(all).then(() => {
      if (!live || touched.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(100); return; }
      const t0 = performance.now();
      raf = requestAnimationFrame(function go(t) {
        if (touched.current) return;
        const k = clamp01((t - t0 - 500) / 3800);
        setV(100 * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2));
        if (k < 1) raf = requestAnimationFrame(go);
      });
    });
    return () => { live = false; cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { if (loaded.current.has(want)) setShown(want); }, [want]);

  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden bg-bench text-white sm:landscape:min-h-[600px] sm:landscape:justify-center">
      <img src={src(shown)} width={1600} height={860} fetchPriority="high" alt={open ? "A cutaway lock on a workbench, the key is in and the barrel turns" : "A cutaway lock on a workbench, the pins hold the barrel still"}
        className="h-[52svh] w-full object-cover object-[74%_50%] sm:landscape:absolute sm:landscape:inset-0 sm:landscape:h-full sm:landscape:object-right" />
      <div aria-hidden className="shade" />
      <div className="relative -mt-10 px-4 pb-8 sm:px-10 sm:landscape:mt-0 sm:landscape:pb-0 sm:landscape:pt-20 xl:px-16">
        {children}
        <label className="mt-8 block max-w-[420px]">
          <span className="body-1 flex justify-between"><span>Slide the key in</span><span aria-live="polite">{open ? "Pins aligned. It turns." : "Blocked"}</span></span>
          <input type="range" min={0} max={100} step={0.5} value={v} onChange={(e) => { touched.current = true; setV(Number(e.target.value)); }} className="slider mt-1" />
        </label>
      </div>
    </section>
  );
}
