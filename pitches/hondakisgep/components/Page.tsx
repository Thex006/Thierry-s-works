"use client";

import { MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Letter } from "./Letter";
import { Load } from "./Load";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+3614245395", NUM = "06 1 424 5395", MAIL = "info@transaggregat.hu", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("1116 Budapest, Bazsalikom utca 27");
const STROKES = [["Szívás", "Benzinpára és levegő jön be"], ["Sűrítés", "A dugattyú összenyomja"], ["Munka", "A szikra begyújtja"], ["Kipufogás", "Az égett gáz távozik"]];
const YEAR = [["tel", "Tél", ["Hómarók", "Áramfejlesztők"], "A HS550 óránként 30 tonna havat visz el."], ["tavasz", "Tavasz", ["Kapálógépek", "Fűnyírók"], "Kis kertbe és profiknak is."], ["nyar", "Nyár", ["Szivattyúk", "Fűnyíró traktorok"], "Percenként 1700 literig vagy 50 méter magasra, géptől függően."], ["osz", "Ősz", ["Fűkaszák", "Kéziszerszámok", "Motorok"], "Motor 1-től 24 lóerőig."]] as const;
const WITH = ["MÁV FKG", "Főkert", "Fővárosi Csatornázási Művek", "Lufthansa Technik Budapest", "FER Tűzoltóság", "Holland Nagykövetség", "Swietelsky Magyarország", "Hídépítő Speciál"];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Transaggregát</a>
        <nav aria-label="Főmenü"><a href="#mekkora">Méretező</a><a href="#evszakok">Gépek</a><a href="#alkatresz">Alkatrész</a><a href="#rolunk">Rólunk</a><a href="#kapcsolat">Kapcsolat</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Hívás: ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Piros áramfejlesztő a hóban, mögötte sötét ház zöld spalettákkal" />}
            </div>
            <div className="words">
              <h1>Ha kell, beindul.</h1>
              <p className="lead">Honda kisgépek eladása, beüzemelése és javítása a XI. kerületben, 1989 óta.</p>
              <p className="acts"><a className="btn" href="#mekkora">Mekkora áramfejlesztő kell?</a><a className="btn line" href="#alkatresz">Alkatrészt keresek</a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, és áram lesz a házban</p>
                <div className="say" data-at="1"><h2>Nézzünk bele a motorba</h2></div>
                <div className="say" data-at="2"><h2>Négy ütem</h2><ol className="strokes">{STROKES.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol></div>
                <div className="say" data-at="3"><h2>És lett világosság</h2><p>Áram a háznak akkor is, amikor az egész utca sötét.</p></div>
                <div className="say" data-at="4"><h2>Tavasszal már füvet vág</h2><p>Kis motor, éles kés. Eladják, beüzemelik, javítják.</p></div>
                <div className="say end" data-at="5"><h2>Melyik gép kell Önnek?</h2><p>Vásárlás előtt is segítenek választani.</p><p className="acts"><a className="btn" href="#mekkora">Kiszámolom</a><a className="btn line" href={TEL}>Inkább felhívom őket</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="A szikrától a vágott fűig">
            <figure><img src="/flat/engine.webp" width={1200} height={900} loading="lazy" alt="Kettévágott motor: dugattyú, hajtókar, szelepek" /><figcaption><h2>Nézzünk bele a motorba</h2></figcaption></figure>
            <figure><img src="/flat/fire.webp" width={1200} height={900} loading="lazy" alt="A szikra begyújtja a benzinpárát a hengerben" /><figcaption><h2>Négy ütem, egy szikra</h2></figcaption></figure>
            <figure className="wide"><img src="/flat/house.webp" width={1600} height={900} loading="lazy" alt="Havas ház este, minden ablakában ég a villany, előtte az áramfejlesztő" /><figcaption><h2>És lett világosság</h2><p>Áram a háznak akkor is, amikor az egész utca sötét.</p></figcaption></figure>
          </section>
        )}

        <Load mail={MAIL} />

        <section id="evszakok" className="evszakok">
          <h2>Minden évszakra van gépük</h2>
          <ul className="year">{YEAR.map(([id, t, l, note]) => <li key={id}><img src={`/flat/${id}.webp`} width={700} height={1000} loading="lazy" alt="" /><div><h3>{t}</h3><p className="gear">{l.map((x) => <b key={x}>{x}</b>)}</p><p>{note}</p></div></li>)}</ul>
        </section>

        <Letter mail={MAIL} />

        <section id="rolunk" className="part rolunk">
          <h2>1989. március 3. óta ugyanaz a dolguk</h2>
          <div className="two">
            <div className="grid content-start gap-6"><p className="lead">Az ország első magáncégei között alakultak. Azóta Honda gépeket adnak el, üzemelnek be és javítanak, a saját épületükben, a saját raktárukból.</p><p className="lead">Nem csak eladják a gépet, hanem be is üzemelik, és így vállalnak rá garanciát. Vidékre is leszállítják, már beüzemelve.</p></div>
            <div className="with"><h3>Főbb partnereik</h3><ul>{WITH.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        </section>

        <section id="kapcsolat" className="part kapcsolat">
          <h2>Hozza be, megnézik</h2>
          <div className="two">
            <address className="lead">1116 Budapest,<br />Bazsalikom utca 27.<br />Hétfőtől csütörtökig 8–15, pénteken 8–13 óra</address>
            <div className="reach"><p className="acts"><a className="btn" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a><a className="btn line" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> Levél</a><a className="btn line" href={MAP}><MapPin weight="fill" size={20} /> Útvonal</a></p><p>{MAIL}<br />Mobil: <a href="tel:+36309404857">06 30 940 4857</a></p></div>
          </div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. A Transaggregát Kft. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
