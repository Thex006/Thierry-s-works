"use client";

import { useEffect, useRef } from "react";
import { dishes } from "@/lib/content";
import { STEP, turn } from "@/lib/turn";
import { RING, lay, project, view } from "@/lib/view";

const SIDE = 1400;
/** The 2D version: the same photos and table, moved by the browser alone. No 3D code is loaded. */
export default function Flat() {
  const disc = useRef<HTMLImageElement>(null), wood = useRef<HTMLDivElement>(null), plates = useRef<(HTMLDivElement | null)[]>([]), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let was = NaN, size = "";
    let raf = requestAnimationFrame(function draw() {
      raf = requestAnimationFrame(draw);
      const now = `${innerWidth} ${innerHeight}`;
      if (turn.at === was && size === now) return;
      const v = view(root.current!.clientWidth, root.current!.clientHeight), moved = size !== now; was = turn.at; size = now;
      if (moved) wood.current!.style.transform = lay(v, 1024, 7.4, 0);
      disc.current!.style.transform = lay(v, SIDE, 5.4, -turn.at * STEP);
      dishes.forEach((d, i) => {
        const a = (i - turn.at) * STEP, p = project(v, RING * Math.sin(a), 0, RING * Math.cos(a)), el = plates.current[i]!, side = v.plate * d.size * (d.key === "steam" ? 1.5 : 900 / 704);
        const show = p.k > 0.6 && p.x > -side && p.x < v.w + side && p.y > -side && Math.cos(a) > -0.2;
        el.style.visibility = show ? "visible" : "hidden"; if (!show) return;
        if (moved || !el.dataset.set) { el.style.width = el.style.height = `${side}px`; el.dataset.set = "1"; }
        // A little of the turn shows as a lean, which is how a round plate reads when it swings past.
        el.style.transform = `translate3d(${p.x - side / 2}px,${p.y - side / 2}px,0) scale(${p.k},${p.k * 0.788}) rotate(${(-a * 180) / Math.PI}deg)`;
        el.style.zIndex = String(Math.round(p.k * 100));
      });
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={root} className="flat" aria-hidden>
      <div ref={wood} className="flat-wood" />
      <img ref={disc} className="flat-disc" src="/tex/disc.webp" alt="" width={SIDE} height={SIDE} draggable={false} />
      <div className="flat-light" />
      {dishes.map((d, i) => <div key={d.key} ref={(e) => { plates.current[i] = e; }} className="flat-plate"><img src={`/pics/${d.key}.webp`} alt="" draggable={false} /></div>)}
    </div>
  );
}
