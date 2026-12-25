"use client";

/** The 2D page: the same wall as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt="A wall of glossy dark red tiles with one missing, warm light behind the gap" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
