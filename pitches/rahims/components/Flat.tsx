"use client";

/** The 2D page: the same first picture, without 3D. */
export default function Flat({ onReady, alt }: { onReady: () => void; alt: string }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt={alt} onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
