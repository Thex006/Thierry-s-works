import type { Card } from "@/lib/cards";
import Spread from "./Spread";

/** The visitor's card. When sealed, it folds shut, slides into an envelope and gets a wax seal. */
export default function Post({ card, message, sealed, onOpen }: { card: Card; message: string; sealed: boolean; onOpen: () => void }) {
  return (
    <div className="post" data-sealed={sealed || undefined}>
      <div className="stage">
      <Spread card={card} message={message} />
      <div className="envelope" aria-hidden><i className="env-in" /><img className="env-card" src={`/set/${card.id}.webp`} alt="" /><i className="env-front" /><i className="env-flap" /><img className="env-seal" src="/pics/seal.webp" alt="" width={300} height={300} /></div>
      </div>
      <p className="env-say" role="status">{sealed && <>Sealed. Your email program opens now, press send there. <button type="button" onClick={onOpen}>Open the card again</button></>}</p>
    </div>
  );
}
