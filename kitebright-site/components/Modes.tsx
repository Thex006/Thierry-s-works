"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { Copy } from "@/lib/copy";

type Id = Copy["modes"]["items"][number]["id"];

const FACES = {
  flat: { tl: "#ffe28a", tr: "#ffc857", bl: "#e07a52", br: "#c35f40" },
  deep: { tl: "#fff0b8", tr: "#eda93a", bl: "#ee8c64", br: "#a54a2f" },
};

/** One kite, two looks: a flat drawing, or two sails folded along the mast that follow the pointer. */
export function Modes({ copy }: { copy: Copy["modes"] }) {
  const [mode, setMode] = useState<Id>("2d");
  const [flipped, setFlipped] = useState(true);
  const kite = useRef<HTMLDivElement>(null);
  const deep = mode === "3d" || (mode === "both" && flipped);
  const active = copy.items.find((item) => item.id === mode)!;
  const colours = deep ? FACES.deep : FACES.flat;

  useEffect(() => {
    const node = kite.current!;
    const rest = deep ? "rotateX(14deg) rotateY(-32deg) rotateZ(6deg)" : "none";
    node.style.transform = rest;
    if (!deep) return;
    const area = node.closest<HTMLElement>("[data-area]")!;
    const move = (event: PointerEvent) => {
      const box = area.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      node.style.transform = `rotateX(${14 - y * 50}deg) rotateY(${x * 110}deg) rotateZ(6deg)`;
    };
    const leave = () => { node.style.transform = rest; };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [deep]);

  const half = (side: "l" | "r") => (
    <div className="half" style={{ transform: deep ? `rotateY(${side === "l" ? 34 : -34}deg)` : "rotateY(0deg)" }}>
      <svg viewBox="-160 -210 320 480" className="size-full">
        {side === "l" ? (
          <>
            <path d="M0-202-151 0H0Z" fill={colours.tl} className="transition-[fill] duration-700" />
            <path d="M-151 0H0v258Z" fill={colours.bl} className="transition-[fill] duration-700" />
            <path d="M-151 0H0M0-202V258" stroke="#fff" strokeWidth="5" />
          </>
        ) : (
          <>
            <path d="M0-202 151 0H0Z" fill={colours.tr} className="transition-[fill] duration-700" />
            <path d="M151 0H0v258Z" fill={colours.br} className="transition-[fill] duration-700" />
            <path d="M0 0H151M0-202V258" stroke="#fff" strokeWidth="5" />
          </>
        )}
      </svg>
    </div>
  );

  return (
    <section id="modes" className="relative bg-dusk">
      <div className="wrap grid items-center gap-12 py-24 lg:min-h-svh lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="heading-2">{copy.h2}</h2>
          <p className="lead mt-4 text-mist">{copy.text}</p>
          <div role="radiogroup" aria-label={copy.label} className="mt-8 flex max-w-[480px] gap-2">
            {copy.items.map((item) => (
              <label key={item.id} className="choice button-md">
                <input type="radio" name="look" value={item.id} checked={mode === item.id} onChange={() => setMode(item.id)} className="absolute size-px opacity-0" />
                {item.name}
              </label>
            ))}
          </div>
          <div className="mt-8 min-h-56 max-w-[480px] sm:min-h-48" aria-live="polite">
            <h3 className="heading-3">{active.title}</h3>
            <p className="lead mt-3 text-mist">{active.text}</p>
          </div>
        </div>
        <div data-area className="relative flex flex-col items-center lg:col-span-6">
          <div style={{ perspective: "900px" }}>
            <div ref={kite} className="fold relative h-[360px] w-[240px] lg:h-[540px] lg:w-[360px]">
              {half("l")}
              {half("r")}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className={`btn btn-sun button-md mt-6 ${mode === "both" ? "" : "invisible"}`}
          >
            <ArrowsClockwiseIcon size={20} weight="bold" aria-hidden="true" /> {copy.flip}
          </button>
        </div>
      </div>
    </section>
  );
}
