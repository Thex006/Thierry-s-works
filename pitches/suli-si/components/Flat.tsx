"use client";

/** The 2D page: the same skis on the same mountain, as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt="Színes sílécek állnak a hóban, mögöttük napsütötte havas hegyek" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
