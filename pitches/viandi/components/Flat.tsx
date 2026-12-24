"use client";

import { useState } from "react";

/** The 2D page: a picture of the same case, with the X-ray under it. The slider pulls the scanner across. */
export default function Flat({ onReady }: { onReady: () => void }) {
  const [tall] = useState(() => matchMedia("(max-aspect-ratio: 1/1)").matches), [at, set] = useState(tall ? 44 : 64);
  return (
    <div className="fill flat" style={{ "--at": `${at}%` } as React.CSSProperties}>
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/case-tall.webp" /><img src="/flat/case.webp" alt="Sárga kabinbőrönd a reptéri szalagon" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/ray-tall.webp" /><img className="ray" src="/flat/ray.webp" alt="Ugyanaz a bőrönd a röntgenen: fényképezőgép, vekker, cipő, laptop és maci van benne" /></picture>
      <input type="range" min={tall ? 0 : 36} max={100} value={at} onChange={(e) => set(Number(e.target.value))} aria-label="Húzza el, és meglátja, mi van a bőröndben" />
    </div>
  );
}
