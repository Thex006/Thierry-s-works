"use client";

import { useEffect, useRef, useState } from "react";
import type { Kind } from "@/lib/apples";
import { fit } from "@/lib/peel";

/** The 2D page uses pictures of the same apple: eight stages of peeling, and one length of peel that repeats without a seam. */
const STAGES = 8;
/** Picture sizes in apple radii, as they were taken. */
const APPLE = 4.4, PEEL = { w: 4.8, h: 3.4 * Math.cos(0.2) };

export default function Flat({ kind, onReady }: { kind: Kind; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), long = useRef<HTMLDivElement>(null), imgs = useRef<(HTMLImageElement | null)[]>([]);
  const [show, setShow] = useState(kind);

  // Fetch the new variety's pictures first, then swap them all together.
  useEffect(() => {
    let live = true;
    const load = (src: string) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
    Promise.all([load(`/flat/${kind}-peel.webp`), ...Array.from({ length: STAGES }, (_, i) => load(`/flat/${kind}-${i + 1}.webp`))]).then(() => { if (live) { setShow(kind); onReady(); } });
    return () => { live = false; };
  }, [kind, onReady]);

  useEffect(() => {
    let wait = 0;
    const draw = () => {
      wait = 0;
      const w = document.documentElement.clientWidth, h = innerHeight, page = document.documentElement.scrollHeight, f = fit(w, h, page), el = box.current;
      if (!el || !long.current) return;
      const tile = PEEL.h * f.R, p = Math.max(0, Math.min(1, scrollY / Math.max(1, page - h)));
      el.style.setProperty("--r", `${f.R}px`); el.style.setProperty("--x", `${f.ax}px`); el.style.setProperty("--y", `${f.ay}px`);
      long.current.style.transform = `translate3d(0, ${-(scrollY % tile)}px, 0)`;
      const at = p * (STAGES - 1), i = Math.floor(at), mix = Math.min(1, Math.max(0, (at - i - 0.35) / 0.3));
      imgs.current.forEach((m, k) => { if (m) { const o = k === i ? 1 : k === i + 1 ? mix : 0; m.style.opacity = String(o); m.style.visibility = o ? "visible" : "hidden"; } });
    };
    const ask = () => { wait ||= requestAnimationFrame(draw); };
    const o = new ResizeObserver(ask); o.observe(document.body);
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); draw();
    return () => { cancelAnimationFrame(wait); o.disconnect(); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);

  return (
    <div ref={box} className="flat" style={{ "--aw": APPLE, "--pw": PEEL.w, "--ph": PEEL.h } as React.CSSProperties}>
      <div className="flat-peel"><div ref={long} style={{ backgroundImage: `url(/flat/${show}-peel.webp)` }} /></div>
      {Array.from({ length: STAGES }, (_, i) => <img key={i} ref={(m) => { imgs.current[i] = m; }} className="flat-apple" src={`/flat/${show}-${i + 1}.webp`} alt="" style={{ opacity: i ? 0 : 1 }} />)}
    </div>
  );
}
