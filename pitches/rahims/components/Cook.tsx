"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { DISHES, list, say, type Dish } from "@/lib/feast";
import { STORES } from "@/lib/stores";

const at = (v: number) => { const n = 4 * Math.pow(250, v / 100); return n < 30 ? Math.round(n) : n < 200 ? Math.round(n / 5) * 5 : Math.round(n / 25) * 25; };

/** How many are you cooking for? Gives the packs to buy and writes the order. */
export default function Cook() {
  const [v, setV] = useState(48), [dishes, setDishes] = useState<Dish[]>(["rice", "daal"]), [shop, setShop] = useState(0), guests = at(v), items = list(guests, dishes), s = STORES[shop];
  const kilos = items.reduce((t, i) => t + i.bags.reduce((x, [size, n]) => x + size * n, 0), 0), flip = (d: Dish) => setDishes(dishes.includes(d) ? dishes.filter((x) => x !== d) : [...dishes, d]);
  const text = `Hello Rahims,\n\nI'm cooking for ${guests} people and would like to order:\n${items.map((i) => `${i.bags.map(([size, n]) => `${n} x ${say(size, i.unit)}`).join(" and ")} ${i.name.toLowerCase()}`).join("\n")}\n\nPlease tell me the price, and when I can pick it up at ${s.name}.\n\n(your name and phone number)`;
  return (
    <section id="amounts" className="part cook">
      <div className="ask">
        <h2>How many are you cooking for?</h2>
        <output className="count" htmlFor="guests">{guests}</output>
        <input id="guests" type="range" min={0} max={100} value={v} aria-label="People" aria-valuetext={`${guests} people`} onChange={(e) => setV(+e.target.value)} style={{ "--at": `${v}%` } as React.CSSProperties} />
        <fieldset className="dishes"><legend>What&rsquo;s on the table?</legend>{DISHES.map((d) => <label key={d.id} className="pick"><input type="checkbox" checked={dishes.includes(d.id)} onChange={() => flip(d.id)} /><span><b>{d.name}</b>{d.note}</span></label>)}</fieldset>
        <fieldset className="shops"><legend>Which store?</legend>{STORES.map((x, i) => <label key={x.name} className="pick"><input type="radio" name="shop" checked={shop === i} onChange={() => setShop(i)} /><span><b>{x.name}</b></span></label>)}</fieldset>
      </div>
      <div className="need" aria-live="polite">
        {items.length ? <ul>{items.map((i) => (
          <li key={i.name}><div><b>{i.name}</b><em>you need {say(i.need, i.unit)}</em></div><p className="bags">{i.bags.map(([size, n]) => <span key={size} className={`bag ${i.look}`} style={{ "--k": Math.min(1, 0.55 + Math.log10(size * 10) * 0.18) } as React.CSSProperties}><b>{say(size, i.unit)}</b>{n > 1 && <i>&times;{n}</i>}</span>)}</p></li>
        ))}</ul> : <p className="lead">Pick a dish and we&rsquo;ll work it out.</p>}
        <p className="weigh"><span>To carry</span><b>{kilos.toFixed(1)}</b><span>kg</span></p>
        <p className="acts"><a className="btn" href={`mailto:${s.mail}?subject=${encodeURIComponent(`Order for ${guests} people`)}&body=${encodeURIComponent(text)}`}><PaperPlaneTilt weight="fill" size={20} /> Write my order</a><a className="btn line" href={`tel:${s.tel.replace(/ /g, "")}`}><Phone weight="fill" size={20} /> {s.tel}</a></p>
        <p className="small">Your own email opens with the order in it. These are usual amounts, so buy more for hungry guests.</p>
      </div>
    </section>
  );
}
