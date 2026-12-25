"use client";

/** The 2D page: the same treadle machine in the old hall, as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt="An old black and gold treadle sewing machine in a grand, sunlit hall" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
