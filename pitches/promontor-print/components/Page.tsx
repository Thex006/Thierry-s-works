"use client";

import { MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { who } from "@/lib/name";
import { NameField, Proof } from "./Proof";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+3614820210", NUM = "06 1 482 0210", MAIL = "uzlet@promontorprint.hu", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Promontor Udvar Üzletház, 1221 Budapest, Kossuth Lajos utca 25-29");
const NAMES = ["Anna", "Bence", "Zsófi", "Márton", "Eszter", "Dániel"];
const THINGS = [["Táblák", "Utcanév, házszám, cégtábla, fémre nyomva"], ["Borcímkék", "Saját névvel, saját képpel"], ["Névjegyek", "Kis és nagy példányszámban"], ["Bögrék", "Fényképpel, névvel, céges logóval"], ["Naptárak", "Falra, asztalra, a saját képeivel"], ["Bélyegzők", "Cégeknek és magánszemélyeknek"], ["Pólók", "Egy darabtól is érdemes rákérdezni"]];
const YEARS = [["1992", "Könyvkötő műhelyként indulunk."], ["2003", "Megnyílik a bolt, és megalakul a cég."], ["2008", "Táblákat is nyomtatunk."], ["2022", "A XXII. kerületi önkormányzat partnere vagyunk."]];

/** Three inks printed on top of each other; together they read as black. */
const Inks = ({ children }: { children: string }) => <span className="inks" data-t={children}>{children}</span>;

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let i = 0; const t = setInterval(() => { if (!document.hidden) who.set(NAMES[++i % NAMES.length], false); }, 2800); return () => clearInterval(t); }, []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Promontor <span>Print</span></a>
        <nav aria-label="Főmenü"><a href="#proba">Próbanyomat</a><a href="#mit">Kínálat</a><a href="#rolunk">Rólunk</a><a href="#kapcsolat">Kapcsolat</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Hívás: ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Nyomtatott dolgok fehér szobában: kép, utcatábla, borosüveg, bögre és névjegyek, színes árnyékkal" />}
            </div>
            <div className="words">
              <h1><Inks>Mindent nyomunk</Inks></h1>
              <p className="lead">Fémre, papírra, bögrére, borosüvegre. Családi nyomda Budafokon, 1992 óta.</p>
              <p className="acts"><a className="btn" href="#proba">Kipróbálom a nevemmel</a><a className="btn line" href="#kapcsolat">Hol vannak?</a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, belemegyünk a képbe</p>
                <div className="say" data-at="1"><h2>Minden kép pöttyökből áll</h2></div>
                <div className="say" data-at="2"><h2>Négy szín, egymás után</h2><ul className="wells" aria-label="A négy szín sorrendben"><li>Sárga</li><li>Bíbor</li><li>Cián</li><li>Fekete</li></ul></div>
                <div className="say" data-at="3"><h2>Fémre is, közvetlenül</h2><p>Táblák legfeljebb 300 × 200 centiméterben, 3 év UV-garanciával.</p></div>
                <div className="say end" data-at="4"><h2>Most az Ön neve jön</h2><NameField label="Írja be, és nézze a tárgyakat" /><p className="acts"><a className="btn" href="#proba">Tovább a próbanyomathoz</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="A képtől a tábláig">
            <figure><img src="/flat/dots.webp" width={1200} height={900} loading="lazy" alt="Festmény nyomata egészen közelről, színes pöttyökből" /><figcaption><h2>Minden kép pöttyökből áll</h2></figcaption></figure>
            <figure><img src="/flat/press.webp" width={1200} height={900} loading="lazy" alt="Négy festékező henger egymás után, alattuk fut a papír" /><figcaption><h2>Négy szín, egymás után</h2></figcaption></figure>
            <figure className="wide"><img src="/flat/plate.webp" width={1600} height={900} loading="lazy" alt="A nyomtatófej kék utcatáblát nyomtat egy fémlapra" /><figcaption><h2>Fémre is, közvetlenül</h2><p>Táblák legfeljebb 300 × 200 centiméterben, 3 év UV-garanciával.</p></figcaption></figure>
          </section>
        )}

        <Proof mail={MAIL} />

        <section id="mit" className="part mit">
          <h2>Mit nyomunk?</h2>
          <ul className="list">{THINGS.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul>
          <p className="lead">Nem látja, amit keres? Kérdezze meg. A mottónk nem véletlenül az, hogy mindent nyomunk.</p>
        </section>

        <section id="rolunk" className="part rolunk">
          <h2>Két ember, egy család, egy nyomda</h2>
          <div className="two"><p className="lead">Turbucz Balázs 34 éve dolgozik a nyomdaiparban. Virág Dóra tördel és kiadványt szerkeszt. Testvérek, és Önnel is ők beszélnek.</p>
            <ol className="years">{YEARS.map(([y, t]) => <li key={y}><b>{y}</b><span>{t}</span></li>)}</ol></div>
        </section>

        <section id="kapcsolat" className="part kapcsolat">
          <h2>Jöjjön be Budafokon</h2>
          <div className="two">
            <address className="lead">Promontor Udvar Üzletház, F04<br />1221 Budapest, Kossuth Lajos utca 25–29.<br />Hétfőtől péntekig 9 és 17 óra között</address>
            <div className="reach"><p className="acts"><a className="btn" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a><a className="btn line" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> Levél</a><a className="btn line" href={MAP}><MapPin weight="fill" size={20} /> Útvonal</a></p><p>{MAIL}<br />Mobil: <a href="tel:+36706629255">06 70 662 9255</a></p></div>
          </div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. A Promontor Print nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
