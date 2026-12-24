"use client";

import { useState } from "react";
import { bikes, cats, sizeText, src, type Cat } from "@/lib/content";

export default function Range() {
  const [cat, setCat] = useState<Cat | "mind">("mind");
  const list = bikes.filter((b) => cat === "mind" || b.cat === cat);
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Szűrés">{cats.map(([id, l]) => <button key={id} type="button" aria-pressed={cat === id} onClick={() => setCat(id)} className="pick button-md">{l}</button>)}</div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((b) => (
          <li key={b.id} className="bike card overflow-hidden">
            <div className="overflow-hidden bg-tile"><img src={src(b)} alt={`Mali ${b.name}`} loading="lazy" className={`h-[230px] w-full ${b.photo ? "object-cover" : "object-contain p-5"}`} /></div>
            <div className="p-5"><div className="flex items-baseline justify-between gap-3"><h3 className="heading-5">{b.name}</h3>{b.sizes && <p className="body-3 text-neon">{sizeText(b)}</p>}</div><p className="body-1 mt-2">{b.line}</p><p className="body-3 mt-1 text-mute">{b.spec}</p></div>
          </li>
        ))}
      </ul>
    </>
  );
}
