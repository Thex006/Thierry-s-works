"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { start } from "@/lib/shade";
import { call, CELL, LAYERS, MAIL, open, PLACE, TEL } from "@/lib/shop";
import { Tinted } from "./Flat";
import Paint from "./Paint";
import Swatches from "./Swatches";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const ALSO = ["Gipszkarton és profil", "Hőszigetelő rendszer", "Csemperagasztó és fugázó", "Csavar és rögzítés", "Festőszerszám", "Faáru", "Szilikon és tömítő", "Munkavédelem"];

export default function Page() {
  const [ready, setReady] = useState(false), [state, setState] = useState<ReturnType<typeof open>>(), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => { start(); const f = () => setState(open()); f(); const t = setInterval(f, 60000); return () => clearInterval(t); }, []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Épfest</a>
        <nav aria-label="Főmenü"><a href="#szin">Színek</a><a href="#mennyi">Mennyiség</a><a href="#szallitas">Szállítás</a><a href="#fal">Építőanyag</a><a href="#bolt">Üzlet</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={call(TEL)} aria-label={`Hívjon minket, ${TEL}`}><Phone weight="fill" size={20} /> <span>{TEL}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Festékesvödör a színkeverő gép alatt, a fehér festékbe három színes sugár folyik" />}
            </div>
            <div className="words">
              <h1>Bármilyen színt kikeverünk</h1>
              <p className="lead">Festék, vakolat, szigetelés és vasanyag egy helyen, a VIII. kerületben, az Orczy úton. Házhoz is visszük.</p>
              <Swatches id="kicsi" />
              <p className="acts"><a className="btn" href="#mennyi">Mennyi festék kell?</a><a className="btn line" href="#bolt">Hol találom?</a></p>
              <p className="demo tag">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>Több ezer árnyalat</h2><p>A Trilak keverőgépet számítógép vezérli. Ha később még egy vödör kell, ugyanazt a színt kapja.</p></div>
                <div className="say" data-at="2"><h2>Előbb a fal</h2><p>Lejön a régi vakolat, és jöhet az új. A habarcs, a háló és a glett is nálunk van.</p></div>
                <div className="say wide" data-at="3"><ol>{[...LAYERS].reverse().map((l) => <li key={l.id}>{l.name}</li>)}</ol></div>
                <div className="say" data-at="4"><h2>Befér a kapun</h2><p>Saját teherautónk akár 2 méter széles kapun is behajt, és ott rakodik le, ahol Ön kéri.</p></div>
                <div className="say end" data-at="5"><h2>Kész az udvar, az Ön színében</h2><Swatches id="veg" /><p className="acts"><a className="btn" href="#mennyi">Mennyi festék kell?</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="A vödörtől a kész udvarig">
            <figure><Tinted name="kever" w={1200} h={900} alt="A szín csíkokban keveredik a fehér festékbe" /><figcaption><h2>Több ezer árnyalat</h2><p>Számítógéppel keverjük, így később is ugyanazt a színt kapja.</p></figcaption></figure>
            <figure><Tinted name="kapu" w={1200} h={900} alt="Kis teherautó zsákokkal és vödrökkel egy belső udvarban" /><figcaption><h2>Befér a kapun</h2><p>Saját teherautónk akár 2 méter széles kapun is behajt.</p></figcaption></figure>
            <figure className="wide"><Tinted name="fal" w={1600} h={900} alt="Egy fal rétegei egymás mellett: festék, glett, háló, vakolat és tégla" /><figcaption><h2>Egy fal, rétegről rétegre</h2><p>Minden réteg anyaga nálunk van.</p></figcaption></figure>
          </section>
        )}

        <Paint />

        <section id="fal" className="part wall">
          <h2>Ami a festék alá kell</h2>
          <ol className="steps">{LAYERS.map((l, i) => <li key={l.id} className={l.id} style={{ "--i": i } as React.CSSProperties}><h3>{l.name}</h3><p>{l.sells}</p></li>)}</ol>
          <p className="lead">És ami még kell hozzá: {ALSO.map((a) => a.toLowerCase()).join(", ")}. Nem tudja, melyik anyag való a falára? Szakképzett kollégáink segítenek választani.</p>
        </section>

        <section className="part steel">
          <h2>Vasat vágunk, milliméterre</h2>
          <p className="lead">Zártszelvényt és szögvasat géppel fűrészelünk, betonacélt és hegesztett síkhálót méretre darabolunk. Mondja meg a méretet telefonon, és kérjen árat.</p>
          <p className="rule" aria-hidden />
          <p className="acts"><a className="btn" href={call(CELL)}><Phone weight="fill" size={20} /> {CELL}</a></p>
        </section>

        <section id="bolt" className="part shop">
          <h2>Orczy út 33–37.</h2>
          <div className="two">
            <div>
              <p className="sign" data-open={state?.open}>{state?.text ?? "Hétfőtől szombatig nyitva"}</p>
              <dl><div><dt>Hétfőtől péntekig</dt><dd>7.00–16.00</dd></div><div><dt>Szombat</dt><dd>7.00–12.00</dd></div><div><dt>Vasárnap</dt><dd>zárva</dd></div></dl>
              <p>Bankkártyával is fizethet.</p>
            </div>
            <div>
              <p className="lead">{PLACE}</p>
              <p className="acts"><a className="btn" href={call(TEL)}><Phone weight="fill" size={20} /> {TEL}</a><a className="btn line" href="https://www.google.com/maps/search/?api=1&query=1089%20Budapest%2C%20Orczy%20%C3%BAt%2033">Térkép <ArrowUpRight weight="bold" size={20} /></a></p>
              <p><a className="under" href={`mailto:${MAIL}`}>{MAIL}</a></p>
              <p>„Mert ha építőanyag, akkor ÉPFEST”</p>
            </div>
          </div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. Az Épfest nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">Erről a bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
