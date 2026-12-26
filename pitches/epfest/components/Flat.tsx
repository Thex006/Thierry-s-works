"use client";

/** A picture of the 3D scene with white paint, and the visitor's colour laid over it where the paint is. */
export function Tinted({ name, alt, w, h, tall, onReady }: { name: string; alt: string; w: number; h: number; tall?: boolean; onReady?: () => void }) {
  const mask = { "--m": `url(/flat/${name}-m.webp)`, "--mt": `url(/flat/${name}${tall ? "-tall" : ""}-m.webp)` } as React.CSSProperties;
  return (
    <span className="tinted" style={mask}>
      <picture>{tall && <source media="(max-aspect-ratio: 1/1)" srcSet={`/flat/${name}-tall.webp`} />}<img src={`/flat/${name}.webp`} width={w} height={h} alt={alt} loading={onReady ? "eager" : "lazy"} onLoad={onReady} ref={(i) => { if (i?.complete) onReady?.(); }} /></picture>
      <i aria-hidden />
    </span>
  );
}

/** The 2D page: the same first picture, without 3D. */
export default function Flat({ onReady, alt }: { onReady: () => void; alt: string }) {
  return <div className="fill flat"><Tinted name="hero" tall w={1920} h={800} alt={alt} onReady={onReady} /></div>;
}
