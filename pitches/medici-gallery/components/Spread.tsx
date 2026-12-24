import type { Card } from "@/lib/cards";

/** A card shown flat: the front, and next to it the inside with the visitor's words. */
export default function Spread({ card, message }: { card: Card; message: string }) {
  return (
    <div className="spread" style={{ "--w": card.w, "--h": card.h } as React.CSSProperties}>
      <img src={`/set/${card.id}.webp`} alt={`Front: ${card.title} by ${card.by}`} width={Math.round(card.w * 400)} height={Math.round(card.h * 400)} />
      <p className="inside"><span className="sr-only">Inside: </span>{message}</p>
    </div>
  );
}
