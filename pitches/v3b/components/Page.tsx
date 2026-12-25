"use client";

import { ArrowRight, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { ADDRESS, MAIL, PHONE, TEL } from "@/lib/shop";
import { Shop } from "./Shop";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const links = [["#mennyi", "Mennyi kell?"], ["#kinalat", "Kínálat"], ["#igy", "Így megy"], ["#kapcsolat", "Üzlet"]] as const;
const STEPS = [["Kimérem", "Mérlegen, nem szemre. Az arány a dobozon van."], ["Összekeverem", "Lassan, hogy ne menjen bele levegő."], ["Kiöntöm", "Formába, fa közé, vagy ecsettel az üvegszövetre."], ["Megköt", "Nem nyúlok hozzá. Utána csiszolható és fúrható."]] as const;

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">V+3B <span>gyanta</span></a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Hívás: ${PHONE}`}><Phone weight="fill" size={20} /> <span>{PHONE}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1><span className="soft">Folyékonyan indul.</span> <span className="hard">Kőkemény lesz.</span></h1>
              <p className="lead">Műgyanta, üvegszövet, önthető szilikon és szerszám egy helyen, Zuglóban.</p>
              <p className="acts"><a className="btn" href="#mennyi"><span>Mennyi anyag kell?</span> <ArrowRight weight="bold" size={20} /></a><a className="btn pale" href="#kapcsolat"><span>Hol van az üzlet?</span></a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, és kiöntjük</p>
                <div className="say" data-at="1"><h2>Fa közé öntve asztal</h2><p>Két szál deszka, közte egy folyó gyanta.</p></div>
                <div className="say" data-at="2"><h2>Üvegszövetre kenve hajó</h2><p>A fehér szövet a gyantától eltűnik. A héj ott marad.</p></div>
                <div className="say" data-at="3"><h2>Mehet a vízre</h2></div>
                <div className="say" data-at="4"><h2>És ha a tó is gyanta?</h2><p>Figyelje a buborékokat.</p></div>
                <div className="say end" data-at="5"><h2>Egy egész tó, egy tömbben</h2><p>Mit öntene ki először?</p><p><a className="btn" href="#mennyi"><span>Kiszámolom az anyagot</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Három kép arról, mi lesz a gyantából">
            <figure><img src="/flat/hajo.webp" width={1200} height={900} loading="lazy" alt="Narancssárga gyantahéj egy csónak sablonján, körben lelógó fehér üvegszövettel" /><figcaption><h2>Üvegszövetre kenve hajó</h2><p>A fehér szövet a gyantától eltűnik. A héj ott marad.</p></figcaption></figure>
            <figure><img src="/flat/to.webp" width={1200} height={900} loading="lazy" alt="Piros csónak egy tavon napkeltekor" /><figcaption><h2>Mehet a vízre</h2></figcaption></figure>
            <figure><img src="/flat/tomb.webp" width={1200} height={900} loading="lazy" alt="Kék gyantatömb a munkaasztalon lámpafényben, benne egy tó, a tetején csónak" /><figcaption><h2>Egy egész tó, egy tömbben</h2><p>Mit öntene ki először?</p></figcaption></figure>
          </section>
        )}

        <Shop />

        <section id="igy" className="part way">
          <h2><span className="soft">Folyékonyból</span> <span className="hard">keménybe</span></h2>
          <ol>{STEPS.map(([name, say]) => <li key={name}><h3>{name}</h3><p>{say}</p></li>)}</ol>
        </section>

        <section id="kapcsolat" className="part visit">
          <h2>Hozza el a feladatot, adunk hozzá anyagot</h2>
          <div className="ways">
            <div><h3>Nyitvatartás</h3><p className="big">Hétfő–csütörtök 8–16<br />Péntek 8–15.30</p></div>
            <div><h3>Üzlet</h3><p className="big">1149 Budapest,<br />Nagy Lajos király útja 108.</p><p><a className="btn" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}><span>Útvonal</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Telefon, e-mail</h3><p className="big"><a href={TEL}>{PHONE}</a><br /><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
          </div>
          <p className="small foot">Nem hivatalos bemutató, a Kitebright Studio készítette. A V+3B Bt. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
