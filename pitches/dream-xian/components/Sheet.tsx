"use client";

import { Minus, Plus, X } from "@phosphor-icons/react";
import { CHEF, count, dishes, mailto, money, shop, total } from "@/lib/content";
import { ModeSwitch } from "@/lib/mode";
import { add, seat, useOrder, usePeople } from "@/lib/order";
import { go, useFront } from "@/lib/turn";

export function Seal() { return <i className="seal" aria-hidden>{"\u{30EDE}"}</i>; }

/** The paper order sheet: it steers the table, takes the order and holds the address. */
export default function Sheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const front = useFront(), order = useOrder(), people = usePeople(), sum = total(order);
  const show = (i: number) => { go(i); onClose(); };
  return (
    <aside id="order" className={`paper ${open ? "is-open" : ""}`} aria-label="Order sheet">
      <header className="paper-head">
        <Seal /><p className="heading-3 grow">Dream Xi&apos;an</p>
        <div className="paper-switch"><ModeSwitch /></div>
        <button type="button" className="round paper-close" onClick={onClose} aria-label="Back to the table"><X weight="bold" /></button>
      </header>
      <p className="body-6 paper-help">Tick the box to order one, again for two. Press a name to turn the table.</p>
      <ul className="rows">
        {dishes.map((d, i) => d.price ? (
          <li key={d.key} className="row" aria-current={front === i ? "true" : undefined}>
            <button type="button" className="tick" onClick={() => add(d.key, 1)} aria-label={`Add one ${d.short}, ${money(d.price)}. You have ${order[d.key] ?? 0}.`}><span key={order[d.key] ?? 0} className="pen">{order[d.key] || ""}</span></button>
            <button type="button" className="name body-3" onClick={() => show(i)}>{d.short}{d.veg && <abbr title="Vegetarian">v</abbr>}</button>
            {order[d.key] ? <button type="button" className="less" onClick={() => add(d.key, -1)} aria-label={`One ${d.short} fewer`}><Minus weight="bold" /></button> : <span />}
            <span className="cost body-3">{money(d.price)}</span>
          </li>
        ) : null)}
      </ul>
      <div className="sums">
        <div className="flex items-center gap-1.5" role="group" aria-label="People at the table">
          <button type="button" className="round" onClick={() => seat(-1)} disabled={people <= 1} aria-label="One person fewer"><Minus weight="bold" /></button>
          <output className="body-3 min-w-[74px] text-center" aria-live="polite">{people} {people === 1 ? "person" : "people"}</output>
          <button type="button" className="round" onClick={() => seat(1)} aria-label="One person more"><Plus weight="bold" /></button>
        </div>
        <p className="text-right" aria-live="polite"><span className="pen sum">{money(sum)}</span><span className="caption-4 block">{count(order) ? `${money(sum / people)} each` : "nothing ticked yet"}</span></p>
      </div>
      <a className="btn button-md paper-send" href={mailto(order, people)}>Email this to book a table</a>
      <footer className="body-6 paper-foot">
        <p>Mon to Sat 11.30am to 10pm, Sun to 9pm</p>
        <p><a className="plain" href={shop.map}>{shop.address}</a></p>
        <p><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a><button type="button" className="plain ml-4 cursor-pointer" onClick={() => show(CHEF)}>Meet the chef</button></p>
        <p className="paper-about mt-2">Unofficial demo by Kitebright Studio, a Punctum company. Dream Xi&apos;an did not commission it. Food photos are free stock photos. <a className="plain" href="/about-this-demo/">About this demo and your data</a></p>
      </footer>
    </aside>
  );
}
