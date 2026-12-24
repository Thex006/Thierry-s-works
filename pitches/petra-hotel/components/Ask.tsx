"use client";

import { EnvelopeSimple, Minus, Phone, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { TAX, hotel, rooms } from "@/lib/content";

function Count({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return (
    <div role="group" aria-label={label}>
      <p className="body-6">{label}</p>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" className="step" aria-label={`${label}: eggyel kevesebb`} disabled={value <= min} onClick={() => set(value - 1)}><Minus size={18} weight="bold" /></button>
        <output className="heading-5 w-8 text-center">{value}</output>
        <button type="button" className="step" aria-label={`${label}: eggyel több`} disabled={value >= max} onClick={() => set(value + 1)}><Plus size={18} weight="bold" /></button>
      </div>
    </div>
  );
}

/** Puts a booking request together and opens it in the guest's own email app. Nothing is sent or stored here. */
export default function Ask() {
  const [room, setRoom] = useState("standard");
  const [date, setDate] = useState("");
  const [nights, setNights] = useState(2);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const r = rooms.find((x) => x.id === room)!;
  const over = adults + kids > r.max;
  const tax = (adults * nights * TAX).toLocaleString("hu-HU");
  const day = date ? new Date(`${date}T12:00`).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric" }) : "";
  const text = `Jó napot kívánok!\n\nSzobát szeretnék foglalni.\n\nSzoba: ${r.name}\nÉrkezés: ${day || "(kérem, írja be a napot)"}\nÉjszakák száma: ${nights}\nFelnőttek: ${adults}\n18 év alattiak: ${kids}\n\nKérem, írják meg, van-e szabad szobájuk, és mennyibe kerül.\n\nKöszönöm!`;
  const mail = `mailto:${hotel.email}?subject=${encodeURIComponent("Szobafoglalás")}&body=${encodeURIComponent(text)}`;
  return (
    <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <ul className="border-t border-bone/25" role="radiogroup" aria-label="Melyik szoba?">
        {rooms.map((x) => (
          <li key={x.id}>
            <button type="button" role="radio" aria-checked={room === x.id} onClick={() => setRoom(x.id)} className="room">
              <span className="mark" aria-hidden />
              <span><span className="heading-5 block">{x.name}</span><span className="body-3 mt-1 block text-bone/80">{x.text}</span></span>
            </button>
          </li>
        ))}
      </ul>
      <div className="stepped bg-bone p-6 text-night sm:p-10">
        <label className="body-6 block" htmlFor="erkezes">Érkezés napja</label>
        <input id="erkezes" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field body-1 mt-2" />
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-6">
          <Count label="Éjszakák" value={nights} set={setNights} min={1} max={14} />
          <Count label="Felnőttek" value={adults} set={setAdults} min={1} max={8} />
          <Count label="18 év alattiak" value={kids} set={setKids} min={0} max={6} />
        </div>
        <p className="body-3 mt-8" aria-live="polite">
          {over ? `Ez a szoba ${r.max} főre szól. Írja meg így is, a hotel megmondja, melyik szobák férnek össze.` : "A reggeli és a parkolás benne van a szoba árában."} Idegenforgalmi adó: {tax} Ft.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={mail} className="btn button-md"><EnvelopeSimple size={20} weight="fill" />E-mail megnyitása</a>
          <a href={hotel.tel} className="btn dark button-md"><Phone size={20} weight="fill" />{hotel.phone}</a>
        </div>
      </div>
    </div>
  );
}
