"use client";

/** The 2D page: the same violin in the workshop, as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt="Narancsvörösre lakkozott hegedű a műhelyben" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
