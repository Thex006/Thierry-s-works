"use client";

/** The 2D page: the same counter as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/set/q0.webp" /><img src="/set/v0.webp" alt="A fishmonger's counter: mackerel, sea bass, John Dory, a lobster, scallops and oysters on crushed ice" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
