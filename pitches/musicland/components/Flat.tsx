"use client";

/** The 2D page: the same record player on the same red paper, as a picture. */
export default function Flat({ onReady }: { onReady: () => void }) {
  return (
    <div className="fill flat">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/flat/hero-tall.webp" /><img src="/flat/hero.webp" alt="Piros lemezjátszó piros papíron, rajta fekete bakelitlemez" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} /></picture>
    </div>
  );
}
