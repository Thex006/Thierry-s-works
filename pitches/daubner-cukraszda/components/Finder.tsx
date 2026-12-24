"use client";

import { EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { cakes, ft, shop, tastes, type Taste } from "@/lib/content";

type Cake = (typeof cakes)[number];
/** Cheapest mix of small and big cakes that gives everybody a slice */
function serve(c: Cake, n: number) {
  let best = { big: 0, small: 0, price: Infinity, slices: 0 };
  for (let big = 0; big <= 4; big++) for (let small = 0; small <= 5; small++) {
    const slices = big * c.bigN + small * 8, price = big * c.big + small * c.small;
    if (slices >= n && price < best.price) best = { big, small, price, slices };
  }
  return best;
}
const words = (c: Cake, s: ReturnType<typeof serve>) => [s.big && `${s.big > 1 ? `${s.big} × ` : ""}${c.bigN} szeletes`, s.small && `${s.small > 1 ? `${s.small} × ` : ""}8 szeletes`].filter(Boolean).join(" + ");

/** Number of guests and a taste in, the right cakes and what they cost out. */
export default function Finder() {
  const [n, setN] = useState(12);
  const [taste, setTaste] = useState<Taste | "mind">("mind");
  const [pick, setPick] = useState("nosztalgia");
  const list = useMemo(() => cakes.filter((c) => taste === "mind" || c.taste.includes(taste)), [taste]);
  const c = list.find((x) => x.id === pick) ?? list[0], s = serve(c, n);
  const text = `Jó napot kívánok!\n\nTortát szeretnék rendelni.\n\nTorta: ${c.name}\nMéret: ${words(c, s)}\nVendégek száma: ${n}\nÁtvétel napja: (kérem, írja be)\nNév és telefonszám: (kérem, írja be)\n\nKérem, igazolják vissza a rendelést.\n\nKöszönöm!`;
  const mail = `mailto:${shop.email}?subject=${encodeURIComponent(`Tortarendelés: ${c.name}`)}&body=${encodeURIComponent(text)}`;
  return (
    <div>
      <div className="grid items-end gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <label htmlFor="vendeg" className="heading-5 flex items-baseline gap-3"><span className="count">{n}</span> vendég</label>
          <input id="vendeg" type="range" min={4} max={40} value={n} onChange={(e) => setN(+e.target.value)} className="slider mt-4" style={{ "--v": `${((n - 4) / 36) * 100}%` } as React.CSSProperties} />
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Milyen legyen?">
          {tastes.map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={taste === id} className="chip button-md" onClick={() => setTaste(id)}>{label}</button>)}
        </div>
      </div>
      <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-label="Torták">
        {list.map((x) => {
          const v = serve(x, n);
          return (
            <li key={x.id}>
              <button type="button" role="radio" aria-checked={x.id === c.id} onClick={() => setPick(x.id)} className="cake">
                <span className="pic"><img src={`/tortak/${x.id}.webp`} alt="" loading="lazy" /><img src={`/tortak/${x.id}-szelet.webp`} alt="" loading="lazy" /></span>
                <span className="body-1 mt-3 block">{x.name}</span>
                <span className="body-6 mt-1 block">{words(x, v)}</span>
                <span className="body-6 block">kb. {ft(v.price)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-8 flex flex-col gap-6 rounded-3xl bg-berry p-6 text-white sm:p-8 lg:flex-row lg:items-center lg:justify-between" aria-live="polite">
        <div>
          <p className="heading-4">{c.name}, {words(c, s)}</p>
          <p className="title-2 mt-2">Kb. {ft(s.price)}, {s.slices} szelet {n} vendégnek. Kilója {ft(c.kg)}.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href={mail} className="btn light button-md"><EnvelopeSimple size={20} weight="fill" />Rendelés e-mailben</a>
          <a href={shop.phones[0][1]} className="btn dark button-md"><Phone size={20} weight="fill" />{shop.phones[0][0]}</a>
        </div>
      </div>
    </div>
  );
}
