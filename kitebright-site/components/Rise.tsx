"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Lifts its content into place once, the first time it is seen. */
export function Rise({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.setAttribute("data-in", "");
      observer.disconnect();
    }, { rootMargin: "0px 0px -8% 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`rise ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
