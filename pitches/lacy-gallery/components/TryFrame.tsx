"use client";

import { useEffect, useRef, useState } from "react";
import { UploadSimple } from "@phosphor-icons/react";
import { FRAMES, type FrameId } from "@/lib/content";

const OPTIONS: [FrameId, string][] = [
  ["swept", "Carved leaf"], ["gilt", "Gilt shell"], ["mirror", "Mirrored"], ["moorish", "Black and gold"], ["louis", "Fluted gilt"],
  ["acanthus", "Leaf corners"], ["plaster", "Worn gilt"], ["rococo", "Pierced scroll"], ["tramp", "Notched wood"], ["scroll", "Painted scroll"], ["white", "White rope"], ["wreath", "Fruit wreath"],
];
const SAMPLES = [
  { src: "/art/sample-moon.webp", name: "Moon" },
  { src: "/art/sample-apples.webp", name: "Apples" },
  { src: "/art/sample-swan.webp", name: "Swan" },
];

export default function TryFrame() {
  const [frame, setFrame] = useState<FrameId>("swept");
  const [src, setSrc] = useState(SAMPLES[0].src);
  const [error, setError] = useState("");
  const [turned, setTurned] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const own = useRef("");
  useEffect(() => () => { if (own.current) URL.revokeObjectURL(own.current); }, []);

  const pick = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file is not a picture. Choose a JPG, PNG or WebP.");
    setError("");
    if (own.current) URL.revokeObjectURL(own.current);
    own.current = URL.createObjectURL(file);
    setSrc(own.current);
  };
  const f = FRAMES[frame];
  const [x0, y0, x1, y1] = f.hole;
  const pad = 0.012;
  const label = OPTIONS.find((o) => o[0] === frame)![1];

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="grid h-[380px] place-items-center sm:h-[600px]" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
        <div
          key={frame}
          className="relative max-h-full max-w-full transition-transform duration-500 ease-settle"
          style={{ aspectRatio: `${f.w}/${f.h}`, [f.h > f.w ? "height" : "width"]: "100%", rotate: turned ? "90deg" : "0deg", scale: turned ? "0.8" : "1", filter: "drop-shadow(0 28px 24px #0008)" }}
        >
          <div className="absolute overflow-hidden bg-plaque" style={{ left: `${(x0 - pad) * 100}%`, top: `${(y0 - pad) * 100}%`, width: `${(x1 - x0 + pad * 2) * 100}%`, height: `${(y1 - y0 + pad * 2) * 100}%`, borderRadius: frame === "wreath" ? "50%" : 0 }}>
            <img
              src={src}
              alt="Your chosen picture"
              className="absolute left-1/2 top-1/2 max-w-none object-cover"
              style={turned
                ? { width: `${((y1 - y0) * f.h) / ((x1 - x0) * f.w) * 100}%`, height: `${((x1 - x0) * f.w) / ((y1 - y0) * f.h) * 100}%`, transform: "translate(-50%,-50%) rotate(-90deg)" }
                : { width: "100%", height: "100%", transform: "translate(-50%,-50%)" }}
            />
            <div className="absolute inset-0" style={{ boxShadow: "inset 0 10px 14px -4px #000a, inset 8px 0 12px -6px #0008", borderRadius: "inherit" }} />
          </div>
          <img src={`/frames/${frame}.webp`} alt={`${label} frame`} className="absolute inset-0 size-full" />
        </div>
      </div>

      <div>
        <h2 className="heading-2">See your picture in a real frame</h2>
        <p className="title-2 mt-6 max-w-[480px]">Pick a frame photographed in the gallery, then add your own picture. It stays on your device.</p>
        <div className="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {OPTIONS.map(([id, name]) => (
            <button key={id} type="button" aria-label={name} title={name} aria-pressed={frame === id} onClick={() => setFrame(id)} className="swatch relative aspect-square">
              <img src={`/frames/${id}.webp`} alt="" loading="lazy" className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-contain" />
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" className="btn light button-md" onClick={() => input.current?.click()}><UploadSimple size={18} weight="bold" />Add your picture</button>
          {SAMPLES.map((s) => (
            <button key={s.name} type="button" aria-pressed={src === s.src} aria-label={`Use sample picture: ${s.name}`} onClick={() => { setSrc(s.src); setError(""); }} className="swatch size-12 p-1">
              <img src={s.src} alt="" className="size-full object-cover" />
            </button>
          ))}
          <button type="button" className="link button-sm px-2 py-3" onClick={() => setTurned((v) => !v)}>Turn the frame</button>
          <input ref={input} type="file" accept="image/*" className="hidden" aria-label="Add your picture" onChange={(e) => pick(e.target.files?.[0])} />
        </div>
        <p role="alert" className="caption-2 mt-3 min-h-5">{error}</p>
        <p className="caption-2 max-w-[480px] opacity-80">Stock moves quickly, so a frame shown here may already have sold. Call to check.</p>
      </div>
    </div>
  );
}
