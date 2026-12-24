"use client";

import { ArrowRight, Check, EnvelopeSimple, MapPin, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { airlines, colours, over, presets } from "@/lib/bags";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "viandi@viandi.hu";
const links = [["#meret", "Belefér?"], ["#javitas", "Javítás"], ["#kinalat", "Kínálat"], ["#rolunk", "Rólunk"], ["#kapcsolat", "Kapcsolat"]] as const;
const faults = ["Kerék", "Cipzár", "Zár", "Fogantyú", "Húzókar", "Repedt héj"] as const;
const story = [
  ["1990", "December 1-jén megalakul a Viandi, 100% magyar tulajdonnal."],
  ["1996", "Bőráruval és aktatáskákkal bővül a kínálat."],
  ["2001", "Elkészülnek az első saját, Viandi márkájú bőröndök."],
  ["2009", "Hivatalos Samsonite és American Tourister kereskedő leszünk."],
] as const;
const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"] as const;
const hours: Record<number, [number, number]> = { 1: [11, 19], 3: [11, 19], 5: [11, 15] };

/** Today and the time in Budapest. */
function useNow() {
  const [now, set] = useState<{ day: number; hour: number } | null>(null);
  useEffect(() => {
    const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    set({ day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(t.weekday), hour: Number(t.hour) });
  }, []);
  return now;
}

function Sizes() {
  const [bag, set] = useState<number[]>([55, 40, 20]);
  const cell = (max: readonly number[], what: string) => { const n = over(bag, max); return <td data-label={what} data-ok={!n}>{n ? <X weight="bold" size={20} aria-hidden /> : <Check weight="bold" size={20} aria-hidden />}<span>{n ? `${n} cm-rel nagyobb` : "Belefér"}<small>{max.join(" × ")} cm</small></span></td>; };
  return (
    <div className="sizes">
      <div className="dims">
        {["Magasság", "Szélesség", "Mélység"].map((n, i) => (
          <label key={n}>{n}<span><input type="number" inputMode="numeric" min={5} max={99} value={bag[i] || ""} onChange={(e) => set(bag.map((v, k) => (k === i ? Math.min(99, Math.max(0, Math.round(Number(e.target.value)))) : v)))} /> cm</span></label>
        ))}
        <div className="chips" role="group" aria-label="Kész méretek">{presets.map(([n, d]) => <button key={n} type="button" className="chip" aria-pressed={d.join() === bag.join()} onClick={() => set([...d])}>{n}</button>)}</div>
        <p className="small">A kerékkel és a fogantyúval együtt mérje. A Wizz Airnél a kerék nem számít bele, ha 5 cm-nél nem nagyobb.</p>
      </div>
      <table aria-live="polite">
        <thead><tr><th scope="col">Légitársaság</th><th scope="col">Ülés alá</th><th scope="col">Fej fölé</th></tr></thead>
        <tbody>{airlines.map((a) => <tr key={a.name}><th scope="row">{a.name}</th>{cell(a.small, "Ülés alá")}{cell(a.big, a.pays ? "Fej fölé, felárért" : "Fej fölé")}</tr>)}</tbody>
      </table>
      <p className="small">Fej fölé a Ryanairnél, a Wizz Airnél és az easyJetnél felár ellenében lehet táskát vinni. Forrás: <a href="https://www.which.co.uk/reviews/airlines/article/most-generous-airline-hand-luggage-aF9jK9M1uoMk">Which?, 2026. december 9.</a> Indulás előtt nézze meg a légitársaság oldalán is.</p>
    </div>
  );
}

/** The bars of a luggage tag, drawn from the words on it. */
function Bars({ text }: { text: string }) {
  let x = 0; const bars = [];
  for (let i = 0; i < 46; i++) { const c = text.charCodeAt(i % Math.max(1, text.length)) || 7, w = 1 + ((c * (i + 3)) % 3), gap = 1 + ((c + i * 5) % 2); bars.push(<rect key={i} x={x} width={w} height={40} />); x += w + gap; }
  return <svg className="bars" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden>{bars}</svg>;
}

function Repair() {
  const [brand, setBrand] = useState(""), [bad, setBad] = useState<string[]>(["Kerék"]), [flight, setFlight] = useState(false), [note, setNote] = useState("");
  const what = bad.length ? bad.join(", ") : "Nem tudom", subject = `Bőröndjavítás: ${what.toLowerCase()}${brand ? `, ${brand}` : ""}`;
  const letter = `Tisztelt Viandi!\n\nBőröndöt szeretnék javíttatni.\n\nMárka: ${brand || "-"}\nMi romlott el: ${what.toLowerCase()}\nRepülőúton sérült meg: ${flight ? "igen" : "nem"}\nMegjegyzés: ${note || "-"}\n\nMeg tudják javítani? Mennyibe kerül, és mikor vihetem be?\n\nNév:\nTelefon:`;
  return (
    <div className="repair">
      <form onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter)}`; }}>
        <fieldset><legend>Mi romlott el?</legend>
          <div className="chips">{faults.map((f) => <label key={f} className="chip"><input type="checkbox" className="sr-only" checked={bad.includes(f)} onChange={() => setBad(bad.includes(f) ? bad.filter((x) => x !== f) : [...bad, f])} />{f}</label>)}</div></fieldset>
        <div><label htmlFor="marka">Milyen márkájú?</label><input id="marka" value={brand} maxLength={24} autoComplete="off" onChange={(e) => setBrand(e.target.value)} /></div>
        <label className="tick"><input type="checkbox" checked={flight} onChange={(e) => setFlight(e.target.checked)} /> Repülőúton sérült meg</label>
        <div><label htmlFor="megj">Megjegyzés</label><textarea id="megj" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <button type="submit" className="btn">E-mail megírása <EnvelopeSimple weight="bold" size={20} /></button>
        <p className="small">A saját levelezője nyílik meg a kész levéllel, fotót ott tud hozzátenni. Innen semmi nem megy el.</p>
      </form>
      <div className="tag" aria-hidden>
        <i />
        <p className="from">Lehel tér</p>
        <p className="to">VIANDI</p>
        <Bars text={what + brand} />
        <dl><div><dt>Márka</dt><dd>{brand || "bármilyen"}</dd></div><div><dt>Hiba</dt><dd>{what}</dd></div><div><dt>Kész</dt><dd>1 héten belül</dd></div></dl>
        {flight && <p className="stamp">Repülőúton sérült</p>}
      </div>
    </div>
  );
}

export default function Page() {
  const [colour, setColour] = useState<string>(colours[0][1]), [ready, setReady] = useState(false), { mode, fallback } = useMode(), now = useNow(), onReady = useCallback(() => setReady(true), []);
  const open = now && hours[now.day] ? now.hour >= hours[now.day][0] && now.hour < hours[now.day][1] : false;
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">VIANDI</a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="#javitas">Javítást kérek</a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene colour={colour} onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Bőröndök és bőröndjavítás a Lehel térnél</h1>
              <p className="lead">Márkabolt és szerviz egy helyen, 1990 óta.</p>
              <p className="acts"><a className="btn" href="#meret">Belefér a táskám? <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#kapcsolat">Nyitvatartás</a></p>
              {mode === "3d" ? (
                <div className="paint" role="group" aria-label="A bőrönd színe">{colours.map(([n, c]) => <button key={c} type="button" title={n} aria-label={n} aria-pressed={c === colour} style={{ background: c }} onClick={() => setColour(c)} />)}</div>
              ) : null}
              <p className="hint">{mode === "2d" ? "Húzza el a csúszkát, és meglátja, mi van benne." : "Görgessen, és átküldjük a röntgenen."}</p>
              <p className="demo">Nem hivatalos bemutató</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="sign" data-at="1"><h2>A röntgen mindent lát</h2><p>Mi a bőröndöt nézzük: a héjat, a cipzárt és a kerekeket.</p></div>
                <div className="sign" data-at="2"><h2>Ennyi fér egy kabinbőröndbe</h2><p>55 × 40 × 20 centi, és még a maci is befér.</p></div>
                <div className="sign" data-at="3"><h2>Egy héten belül megjavítjuk</h2><p>Kerék, cipzár, zár, fogantyú. Bármilyen márkán.</p><a href="#javitas">Javítást kérek</a></div>
                <div className="sign" data-at="4"><h2>Egy cipzár, és 3 centivel nagyobb</h2><p>Alapméretben a Ryanair, kinyitva a Wizz Air méretkeretébe való.</p><a href="#meret">Megmérem a táskámat</a></div>
              </>
            )}
          </section>
        </div>

        <section id="meret" className="part">
          <h2>Belefér a táskája?</h2>
          <Sizes />
        </section>

        <section id="javitas" className="part fix">
          <div className="head"><h2>Elromlott? Hozza be, egy hét, és viheti</h2><p>Bőröndöt és utazótáskát javítunk, bármilyen márkájút. A repülőúton sérült darabokat is.</p></div>
          <Repair />
        </section>

        <section id="kinalat" className="stock">
          <img src="/pics/line.webp" width={1920} height={878} loading="lazy" alt="Kabinbőröndök több színben a reptéri szalagon" />
          <div>
            <h2>Közel 40 féle bővíthető kabinbőrönd</h2>
            <ul className="brands">{["Samsonite", "American Tourister", "Lojel", "Verage", "Viandi"].map((b) => <li key={b}>{b}</li>)}</ul>
            <dl>
              <div><dt>24 990 Ft-tól</dt><dd>Műanyag és textil, két vagy négy kerékkel.</dd></div>
              <div><dt>TSA zárral</dt><dd>Az amerikai vizsgálók feltörés nélkül ki tudják nyitni.</dd></div>
              <div><dt>3 év garancia</dt><dd>Laptoptáska, hátizsák és háromrészes szett is van.</dd></div>
            </dl>
          </div>
        </section>

        <section id="rolunk" className="part story">
          <h2>Harminchat éve a bőröndnél</h2>
          <ol>{story.map(([y, t]) => <li key={y}><strong>{y}</strong><p>{t}</p></li>)}</ol>
        </section>

        <section id="kapcsolat" className="gate">
          <table className="board">
            <caption>Nyitvatartás{now && <span data-on={open || undefined}>{open ? "Most nyitva" : "Most zárva"}</span>}</caption>
            <tbody>{days.map((d, i) => <tr key={d} data-today={now?.day === i || undefined} data-off={!hours[i] || undefined}><th scope="row">{d}</th><td>{hours[i] ? `${hours[i][0]}:00–${hours[i][1]}:00` : "Zárva"}</td></tr>)}</tbody>
          </table>
          <address>
            <h2>Dévai utca 7.</h2>
            <p>1134 Budapest, a Lehel térnél. Öt perc a WestEndtől.</p>
            <p><a href="tel:+3614120285">06 1 412 0285</a><a href={`mailto:${mail}`}>{mail}</a></p>
            <p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Viandi%2C%20Budapest%2C%20D%C3%A9vai%20utca%207">Útvonal <MapPin weight="bold" size={20} /></a></p>
          </address>
          <p className="small foot">Nem hivatalos bemutató. A Kitebright Studio készítette, a Viandi nem rendelte meg. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
