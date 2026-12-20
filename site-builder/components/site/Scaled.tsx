"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Renders children at a fixed design width and zooms them to fit the box.
// Container queries see the design width, so a 390 wide render is a true phone layout.
export function Scaled({ width, children, className = "", scroll = true }: { width: number; children: ReactNode; className?: string; scroll?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setZ(Math.min(el.clientWidth / width, 1)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={`${scroll ? "overflow-y-auto overscroll-contain" : "overflow-hidden"} ${className}`} data-lenis-prevent>
      {z > 0 && (
        <div style={{ width, zoom: z }}>
          {children}
        </div>
      )}
    </div>
  );
}
