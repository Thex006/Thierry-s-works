"use client";

import { ArrowRight, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { ADDRESS, MAIL, PHONE, TEL, WAITS } from "@/lib/shop";
import { Shelf } from "./Shelf";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const links = [["#termekek", "Termékek"], ["#keszites", "Így készül"], ["#rendeles", "Rendelés"], ["#kapcsolat", "Kapcsolat"]] as const;
const LAST = 28, WEEKS = [1, 2, 3, 4];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">V.P. Savanyúság</a>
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
              <h1>Savanyúság, ahogy otthon&nbsp;volt.</h1>
              <p className="lead">Családi üzem Rákospalotán, több mint 40&nbsp;éve. 27&nbsp;féle savanyúság boltoknak, kifőzdéknek és henteseknek.</p>
              <p className="acts"><a className="btn" href="#termekek"><span>Nézzük az üvegeket</span> <ArrowRight weight="bold" size={20} /></a><a className="btn pale" href="#rendeles"><span>Ajánlatot kérek</span></a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, és érni kezd</p>
                <div className="say" data-at="1"><h2 data-days>1. nap</h2><p>A kovászos uborka 1–3&nbsp;hét alatt készül el. Ha meleg van, siet.</p></div>
                <div className="say" data-at="2"><h2>Megszurkáljuk, hogy lélegezzen</h2><p>Az erjedés gázai így kijutnak az uborkából.</p></div>
                <div className="say end" data-at="3"><h2>27 féle. Melyik kell?</h2><p>Káposzta, uborka, paprika, cékla, karfiol, gyöngyhagyma.</p><p><a className="btn" href="#termekek"><span>Nézzük az üvegeket</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Két kép az üzemről szóló történetből">
            <figure><img src="/flat/deep.webp" width={1100} height={760} loading="lazy" alt="Óriásinak látszó uborkák és kapor a lé belsejében, fentről süt be a nap" /><figcaption><h2>Megszurkáljuk, hogy lélegezzen</h2><p>Az erjedés gázai így kijutnak az uborkából.</p></figcaption></figure>
            <figure><img src="/flat/window.webp" width={1100} height={760} loading="lazy" alt="Boltíves ablak 27 üveg savanyúsággal, színes fény a kőpadlón" /><figcaption><h2>27 féle. Melyik kell?</h2><p>Káposzta, uborka, paprika, cékla, karfiol, gyöngyhagyma.</p></figcaption></figure>
          </section>
        )}

        <section id="termekek" className="part goods">
          <div className="head"><h2>Tizenkettő a 27-ből</h2><p>Válassza ki, mi lesz az ebéd, és felkapcsoljuk a villanyt a hozzá illő üvegek mögött.</p></div>
          <Shelf />
        </section>

        <section id="keszites" className="part wait">
          <div className="head"><h2>A jó savanyúság ráér</h2><p>Nem sietünk vele. Ennyi idő, míg kinyithatja.</p></div>
          <ol className="days">
            {WAITS.map((w) => (
              <li key={w.id} data-jar={w.id}><h3>{w.name}</h3><div className="track-line" aria-hidden="true"><i style={{ left: 0, width: `${(w.from / LAST) * 100}%` }} /><b style={{ left: `${((w.from - (w.from === w.to ? 0.6 : 0)) / LAST) * 100}%`, width: `${((w.to - w.from || 0.6) / LAST) * 100}%` }} /></div><p>{w.say}</p></li>
            ))}
            <li className="weeks" aria-hidden="true"><span /><div>{WEEKS.map((w) => <span key={w}>{w}. hét</span>)}</div><span /></li>
          </ol>
          <div className="steps">
            <div><h3>Mosás kefével</h3><p>Az uborka méret szerint válogatva érkezik, és kefés mosóba kerül.</p></div>
            <div><h3>Lé alatt, levegő nélkül</h3><p>A tartályt vízzel töltött tömlő zárja le, így semmi sem marad ki a léből.</p></div>
            <div><h3>Cukor helyett édesítő</h3><p>A csemege uborkát és a céklát édesítőszerrel ízesítjük.</p></div>
          </div>
        </section>

        <section id="kapcsolat" className="part visit">
          <h2>Jöjjön el, vagy hívjon minket</h2>
          <div className="ways">
            <div><h3>Telefon</h3><p className="big"><a href={TEL}>{PHONE}</a></p><p>Varga Pál és családja</p></div>
            <div><h3>Üzem</h3><p className="big">{ADDRESS}</p><p><a className="btn" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`V.P. Savanyúság Kft, ${ADDRESS}`)}`}><span>Útvonal</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>E-mail</h3><p className="mail"><a href={`mailto:${MAIL}`}>vpsavanyusag@<wbr />vpsavanyusag.hu</a></p><p>Árajánlat, új bolt, nagyobb tétel.</p></div>
          </div>
          <p className="small foot">Nem hivatalos bemutató, a Kitebright Studio készítette. A V.P. Savanyúság Kft. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
