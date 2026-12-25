"use client";

import { ArrowRight, MapPin, Phone, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { listen, play, stop } from "@/lib/sound";
import { Dig } from "./Dig";
import { Ear } from "./Ear";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const TEL = "tel:+3613651929", MOB = "tel:+36706065000", MAIL = "musicland@musicland.hu", MAP = "https://www.google.com/maps/search/?api=1&query=Musicland%2C%20Tivadar%20utca%201%2C%20Budapest%201077";
const links = [["#keres", "Készlet"], ["#allapot", "Állapotok"], ["#tortenet", "Történetünk"], ["#hol", "Nyitvatartás"]] as const;

function Sound() {
  const [on, setOn] = useState(false);
  useEffect(() => listen(setOn), []);
  return <button type="button" className="sound" aria-pressed={on} onClick={() => (on ? stop() : play(1))}>{on ? <SpeakerHigh weight="fill" size={22} /> : <SpeakerSlash weight="fill" size={22} />} <span>{on ? "Szól a lemez" : "Kapcsold be a hangot"}</span></button>;
}

const HOURS = [["Hétfő", 1], ["Kedd", 1], ["Szerda", 1], ["Csütörtök", 1], ["Péntek", 1], ["Szombat", 0], ["Vasárnap", 0]] as const;
function Hours() {
  const [day, setDay] = useState(-1);
  useEffect(() => { const d = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/Budapest" }).format(new Date()); setDay(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(d)); }, []);
  return <dl className="hours">{HOURS.map(([d, open], i) => <div key={d} data-today={i === day || undefined}><dt>{d}{i === day && <em> (ma)</em>}</dt><dd>{open ? "kb. 11–19" : "zárva"}</dd></div>)}</dl>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><i aria-hidden="true" />musicland</a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label="Hívd a boltot: 06 1 365 19 29"><Phone weight="fill" size={20} /> <span>06 1 365 19 29</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Használt lemez, új&nbsp;kedvenc</h1>
              <p className="lead">Magyarország legnagyobb használt hanglemezboltja, az Almássy tér sarkán. LP, CD és DVD, 1998 óta.</p>
              <p className="acts"><a className="btn white" href="#keres"><span>Keress a készletben</span> <ArrowRight weight="bold" size={20} /></a><a className="btn line" href="#hol"><span>Mikor vagytok nyitva?</span></a></p>
              {mode === "3d" && <p className="hint">Görgess, és leszáll a tű</p>}
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="card" data-at="1"><h2>Leszáll a tű</h2><p>Ez a lemez tényleg szól: Bihari csárdás, Sió Aladár és zenekara, 1920.</p></div>
                <div className="card" data-at="2"><h2>Így néz ki a zene</h2><p>A barázda fala pontosan úgy hullámzik, ahogy ez a felvétel szól.</p></div>
                <div className="card" data-at="3"><h2>Az a rönk ott? Egy hajszál</h2><p>A sziklák pedig porszemek. Ezért számít, milyen állapotban van egy lemez.</p></div>
                <div className="card" data-at="4"><h2>6 milliméter zene</h2><p>Eddig tartott az út. A lemezjátszó ezt 12 ezredmásodperc alatt futja le.</p></div>
                <div className="card" data-at="5"><h2>Lapozz, mint a boltban</h2><p>Naponta más kerül a ládákba, és amit itt látsz, azt ott rögtön meg is veheted.</p></div>
                <div className="total" data-at="6"><h2>7319</h2><p>Ennyi lemez, CD és DVD volt a boltban 2026. december 25-én. Itt mind egyetlen lemezzé áll össze.</p><p><a className="btn white" href="#keres"><span>Keresd meg a tiédet</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
            <Sound />
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="A tűtől a ládáig, képekben">
            <figure><img src="/flat/groove.webp" width={1100} height={760} loading="lazy" alt="A lemez barázdája óriásira nagyítva, benne gyémánt tű, fölötte rönknyi hajszál" /><figcaption><h2>Így néz ki a zene</h2><p>A barázda fala pontosan úgy hullámzik, ahogy a felvétel szól.</p></figcaption></figure>
            <figure><img src="/flat/crate.webp" width={1100} height={760} loading="lazy" alt="Piros műanyag láda tele kopott lemezborítókkal" /><figcaption><h2>Lapozz, mint a boltban</h2><p>Naponta más kerül a ládákba.</p></figcaption></figure>
          </section>
        )}

        <section id="keres" className="part search">
          <div className="head"><h2>Mit keresel?</h2><p>A 7319 tételes készletlista 2026. december 25-i állapota. Kattints egy sorra, és a musicland.hu megmutatja, megvan-e még.</p></div>
          <Dig />
        </section>

        <section id="allapot" className="part grades">
          <div className="head"><h2>Halld a különbséget</h2><p>Mit jelent a VG+, és miért kerül feleannyiba? Tekerd végig hibátlantól a menthetetlenig.</p></div>
          <Ear />
        </section>

        <section id="tortenet" className="part story">
          <h2>Két oldal, egy bolt</h2>
          <div className="sides">
            <div><h3>A oldal</h3><ol><li><b>1998</b><span>Az első bolt a József körúton</span></li><li><b>1999</b><span>Felmegyünk a netre: az első magyar webáruház használt CD-nek, LP-nek, DVD-nek</span></li></ol></div>
            <div><h3>B oldal</h3><ol><li><b>2009</b><span>Átköltözünk az Almássy tér és a Tivadar utca sarkára, közel 150 négyzetméterre</span></li><li><b>Ma</b><span>Több ezer lemez, és minden nap változó lista</span></li></ol></div>
          </div>
        </section>

        <section id="hol" className="part visit">
          <h2>Gyere, lapozz bele</h2>
          <div className="ways">
            <div><h3>Nyitvatartás</h3><Hours /><p className="small">Ünnepek körül előbb hívj fel.</p></div>
            <div><h3>A bolt</h3><p>1077 Budapest,<br />Tivadar utca 1.</p><p>Az Almássy tér sarkán.</p><p><a className="btn white" href={MAP}><span>Útvonal</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Kérdésed van?</h3><p><a href={TEL}>06 1 365 19 29</a><br /><a href={MOB}>06 70 606 5000</a><br />SMS-t ne küldj, hívj.</p><p><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
            <div><h3>Nem érsz ide?</h3><p>Elküldjük GLS futárral vagy a Magyar Postával. Ha a boltban veszed át, az ingyenes.</p></div>
          </div>
          <p className="small foot">Nem hivatalos bemutató, a Kitebright Studio készítette. A musicland.hu Kft. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">Erről a bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
