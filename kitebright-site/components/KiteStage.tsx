"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const STARS = [[-560, -300, 9], [-250, -350, 5], [610, -330, 14], [540, 120, 5], [120, -380, 4], [-610, 180, 5], [660, 290, 6]];
const BOWS = [["#ffc857", 0.3], ["#e07a52", 0.62], ["#6ab0ff", 0.94]] as const;
const TAIL = 24;

/** Sideways swing of the tail at t (0 at the kite, 1 at the end). */
const swing = (t: number, time: number) => Math.sin(t * 7 - time * 1.6) * 46 * t;

/**
 * The hero sits on a kite seen from very close: its four sails are the four colour fields and its
 * spars are the white lines. Scrolling pulls back until the whole kite hangs in the evening sky.
 */
export function KiteStage({ hero, tagline }: { hero: ReactNode; tagline: string }) {
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const body = useRef<SVGGElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const bows = useRef<(SVGGElement | null)[]>([]);
  const words = tagline.split(" ");

  useEffect(() => {
    const stage = root.current!;
    const wordNodes = [...stage.querySelectorAll<HTMLElement>(".word")];
    const text = stage.querySelector<HTMLElement>("[data-tagline]")!;
    let frame = 0;
    let visible = false;
    let sparY = 0;

    /** Puts the crossbar in the gap under the hero text, or behind the form on a phone. */
    const measure = () => {
      const wide = window.innerWidth >= 1024;
      const mark = stage.querySelector(wide ? "[data-fact]" : "[data-lead-form]");
      if (!mark) return;
      const box = mark.getBoundingClientRect();
      const y = (wide ? box.bottom + 48 : box.top + 56) + window.scrollY;
      sparY = (y - window.innerHeight / 2) / Math.max(window.innerWidth / 1440, window.innerHeight / 900);
    };
    measure();

    const draw = (now: number) => {
      const vh = window.innerHeight;
      const past = window.scrollY - (stage.offsetTop + heroRef.current!.offsetHeight - vh);
      const out = ease(clamp((past - vh * 0.75) / (vh * 0.9)));
      const wide = window.innerWidth >= 1024;
      const slice = Math.max(window.innerWidth / 1440, vh / 900);
      const halfW = window.innerWidth / 2 / slice;
      const time = now / 1000;

      const from = wide ? { x: 60, y: sparY } : { x: halfW * 0.9, y: sparY };
      const to = wide ? { x: halfW * 0.5, y: -110 } : { x: 0, y: -240 };
      const scale = Math.exp(mix(Math.log(9), Math.log(wide ? 1.2 : 0.62), out));
      const sway = out * Math.sin(time * 0.8);
      body.current!.style.transform = `translate(${mix(from.x, to.x, out)}px, ${mix(from.y, to.y, out) + sway * 8}px) rotate(${out * -9 + sway * 2.5}deg) scale(${scale})`;

      if (out > 0) {
        let d = "M0 258";
        for (let i = 1; i <= TAIL; i++) {
          const t = i / TAIL;
          d += `L${swing(t, time).toFixed(1)} ${(258 + t * 230).toFixed(1)}`;
        }
        tail.current!.setAttribute("d", d);
        BOWS.forEach(([, t], i) =>
          bows.current[i]?.setAttribute("transform", `translate(${swing(t, time).toFixed(1)} ${258 + t * 230}) rotate(${(Math.cos(t * 7 - time * 1.6) * 24).toFixed(1)})`),
        );
      }

      const read = clamp((past - vh * 1.45) / (vh * 0.9));
      text.style.opacity = String(clamp((past - vh * 1.1) / (vh * 0.3)));
      const lit = Math.ceil(read * wordNodes.length);
      wordNodes.forEach((node, i) => node.toggleAttribute("data-on", i < lit));
      frame = visible ? requestAnimationFrame(draw) : 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    observer.observe(stage);
    window.addEventListener("resize", measure);
    const heroSize = new ResizeObserver(measure);
    heroSize.observe(heroRef.current!);
    document.fonts.ready.then(measure);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      heroSize.disconnect();
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="relative bg-night">
      <div className="sticky top-0 -mb-[100svh] h-svh overflow-hidden" aria-hidden="true">
        <svg viewBox="-720 -450 1440 900" preserveAspectRatio="xMidYMid slice" className="size-full">
          {STARS.map(([x, y, r]) => (
            <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${r})`} d="M0-3 .7-.7 3 0 .7.7 0 3-.7.7-3 0-.7-.7Z" fill="#fff" />
          ))}
          <g ref={body} className="kite-body">
            <path ref={tail} fill="none" stroke="#f3eedf" strokeWidth="4" />
            {BOWS.map(([fill], i) => (
              <g key={fill} ref={(node) => { bows.current[i] = node; }}>
                <path d="M0 0-24-14V14L24-14V14Z" fill={fill} />
              </g>
            ))}
            <path d="M0-202-151 0H0Z" fill="#ffe28a" />
            <path d="M0-202 151 0H0Z" fill="#ffc857" />
            <path d="M-151 0H0v258Z" fill="#e07a52" />
            <path d="M151 0H0v258Z" fill="#c35f40" />
            <path d="M0-202V258M-151 0H151" stroke="#fff8ea" strokeWidth="6" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </div>
      <div ref={heroRef} className="relative">{hero}</div>
      <section className="relative h-[280svh]" aria-label={tagline}>
        <div className="sticky top-0 flex h-svh items-end pb-24 lg:items-center lg:pb-0">
          <div className="wrap">
            <p data-tagline className="heading-2 max-w-[680px] lg:!text-5xl lg:!leading-[3.5rem]">
              {words.map((word, i) => (
                <span key={i}><span className="word">{word}</span>{i < words.length - 1 ? " " : ""}</span>
              ))}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
