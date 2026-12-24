"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { count, dishes, mailto, money, total } from "@/lib/content";
import { add, seat, useOrder, usePeople } from "@/lib/order";

export function Seal() { return <i className="seal" aria-hidden>{"\u{30EDE}"}</i>; }

/** The paper order sheet: tick the dishes, and it adds up the bill and writes the booking email. */
export default function Sheet() {
  const order = useOrder(), people = usePeople(), sum = total(order);
  return (
    <div className="paper">
      <h2 className="heading-1">Tick what you&apos;d like</h2>
      <p className="title-2">Tick once for one, again for two. The bill adds up below and goes in your booking email.</p>
      <ul className="rows">
        {dishes.map((d) => d.price ? (
          <li key={d.key} className="row">
            <button type="button" className="tick" onClick={() => add(d.key, 1)} aria-label={`Add one ${d.short}, ${money(d.price)}. You have ${order[d.key] ?? 0}.`}><span key={order[d.key] ?? 0} className="pen">{order[d.key] || ""}</span></button>
            <img src={`/pics/${d.key}.webp`} alt="" width={900} height={900} loading="lazy" />
            <div className="min-w-0"><h3 className="title-2">{d.short}{d.veg && <abbr title="Vegetarian">v</abbr>}</h3><p className="body-6">{d.words}</p></div>
            <span className="cost title-2">{money(d.price)}</span>
            {order[d.key] ? <button type="button" className="less" onClick={() => add(d.key, -1)} aria-label={`One ${d.short} fewer`}><Minus weight="bold" /></button> : <span />}
          </li>
        ) : null)}
      </ul>
      <div className="sums">
        <div className="flex items-center gap-1.5" role="group" aria-label="People at the table">
          <button type="button" className="round" onClick={() => seat(-1)} disabled={people <= 1} aria-label="One person fewer"><Minus weight="bold" /></button>
          <output className="title-2 min-w-[92px] text-center" aria-live="polite">{people} {people === 1 ? "person" : "people"}</output>
          <button type="button" className="round" onClick={() => seat(1)} aria-label="One person more"><Plus weight="bold" /></button>
        </div>
        <p className="bill" aria-live="polite"><span className="pen sum">{money(sum)}</span><span className="body-6">{count(order) ? `${money(sum / people)} each` : "nothing ticked yet"}</span></p>
        <a className="btn button-md" href={mailto(order, people)}>Email this to book a table</a>
      </div>
    </div>
  );
}
