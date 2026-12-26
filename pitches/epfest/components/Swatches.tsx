"use client";

import { useSyncExternalStore } from "react";
import { now, pick, SHADES, watch } from "@/lib/shade";

export const useShade = () => { const hex = useSyncExternalStore(watch, now, () => SHADES[0].hex); return { hex, name: SHADES.find((s) => s.hex === hex)?.name ?? "Saját szín" }; };

/** Colours to choose from. The whole page and the film take the one that is picked. */
export default function Swatches({ own = false, id }: { own?: boolean; id: string }) {
  const { hex } = useShade();
  return (
    <div className={`swatches ${own ? "big" : ""}`} role="radiogroup" aria-label="Válasszon színt">
      {SHADES.map((s) => (
        <label key={s.hex} className="chip" style={{ "--c": s.hex } as React.CSSProperties} title={s.name}>
          <input type="radio" name={`szin-${id}`} checked={hex === s.hex} onChange={() => pick(s.hex)} aria-label={s.name} />
          <span>{own ? s.name : ""}</span>
        </label>
      ))}
      {own && <label className="chip own" style={{ "--c": hex } as React.CSSProperties}><input type="color" value={hex} onChange={(e) => pick(e.target.value)} aria-label="Saját szín" /><span>Saját szín</span></label>}
    </div>
  );
}
