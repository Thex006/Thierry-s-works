"use client";

import { ArrowRight, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { DAYS, MAIL, OPEN, PHONE, PHONE2, TEL, TEL2 } from "@/lib/shop";
import { Plate } from "./Plate";
import { Visit } from "./Visit";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const MAP = "https://www.google.com/maps/search/?api=1&query=Sensitiv%20L%C3%A1b%C3%A1szat%2C%20Dob%20utca%2050%2C%20Budapest%201072";
const links = [["#betet", "Talpbetét"], ["#cipo", "Egyedi cipő"], ["#vizsgalat", "Vizsgálat"], ["#muhely", "A műhely"], ["#kapcsolat", "Kapcsolat"]] as const;

function Hours() {
  const [day, setDay] = useState(-1);
  useEffect(() => { setDay(DAYS.indexOf(new Intl.DateTimeFormat("hu-HU", { weekday: "long", timeZone: "Europe/Budapest" }).format(new Date()))); }, []);
  return <dl className="hours">{DAYS.map((d, i) => <div key={d} data-today={i === day || undefined}><dt>{d}{i === day && <em> (ma)</em>}</dt><dd>{OPEN[i] ? `${OPEN[i][0]}–${OPEN[i][1]}` : "zárva"}</dd></div>)}</dl>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Sensitiv <span>Lábászat</span></a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="#idopont" aria-label="Időpontot kérek"><Phone weight="fill" size={20} /> <span>Időpontot kérek</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Segítünk, hogy ne csak jönni, menni is tudjon</h1>
              <p className="lead">Egyedi ortopéd és diabéteszes cipő, helyben készülő talpbetét, lábvizsgálat a Dob utcában.</p>
              <p className="acts"><a className="btn" href="#idopont"><span>Időpontot kérek</span> <ArrowRight weight="bold" size={20} /></a><a className="btn line" href={TEL}><Phone weight="fill" size={20} /> <span>{PHONE}</span></a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, lépésről lépésre</p>
                <div className="say" data-at="1"><h2>Minden lépés nyomot hagy</h2><p>A talpnyomás-mérés megmutatja, hová nehezedik a súlya. A kék alig ér le, a piros nyom.</p></div>
                <div className="say" data-at="2"><h2>Több mint 85&nbsp;000 talp térképe</h2><p>Ennyi mérés gyűlt össze a Sensitiv adatbázisában.</p></div>
                <div className="say" data-at="3"><h2>A betét helyben készül</h2><p>Meg is várhatja.</p></div>
                <div className="say" data-at="4"><h2>Több száz kaptafa, mindegyiken egy név</h2><p>A bolt alatti műhely falán lógnak. Az itteni neveket mi találtuk ki.</p></div>
                <div className="say" data-at="5"><h2>A cipő a kaptafára épül</h2><p>Méretvételtől az átadásig 2⁠–⁠3 hónap.</p></div>
                <div className="say end" data-at="6"><h2>Innen már Ön lép</h2><p>Dob utca 50., az Akácfa utca sarkán.</p><p><a className="btn" href="#idopont"><span>Időpontot kérek</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Így készül, képekben">
            <figure><img src="/flat/foam.webp" width={1100} height={760} loading="lazy" alt="Egy talp nyomástérképe színes habrétegekből, kéktől a pirosig" /><figcaption><h2>Több mint 85&nbsp;000 talp térképe</h2><p>A kék alig ér le, a piros nyom. Ennyi mérés gyűlt össze a Sensitiv adatbázisában.</p></figcaption></figure>
            <figure><img src="/flat/park.webp" width={1100} height={760} loading="lazy" alt="Egy pár barna bőrcipő lépked az őszi avarban" /><figcaption><h2>Hogy menni is tudjon</h2><p>Macskakövön, avarban, hóban és homokban is.</p></figcaption></figure>
          </section>
        )}

        <section id="betet" className="part soles">
          <figure><img src="/flat/insole.webp" width={1100} height={760} loading="lazy" alt="Félig kész talpbetét a munkapadon, mellette a színes nyomástérkép" /></figure>
          <div>
            <h2>Talpbetét, amit megvárhat</h2>
            <p className="lead">Méretre készül, itt, a műhelyben. Az a jó betét, amelyik ahhoz a cipőhöz és ahhoz a naphoz való, amiben viseli.</p>
            <dl className="types">
              <div><dt>¾-es thermoplaszt</dt><dd>Hétköznapi viseletre</dd></div>
              <div><dt>Hosszú thermoplaszt</dt><dd>Egy adott cipőbe</dd></div>
              <div><dt>Sportbetét</dt><dd>Mozgáshoz</dd></div>
              <div><dt>Diabétesz betét</dt><dd>Cukorbetegeknek</dd></div>
              <div><dt>J-10 TTT és J-15</dt><dd>Speciális lábágy</dd></div>
            </dl>
          </div>
        </section>

        <section id="cipo" className="part shoes">
          <img src="/flat/shoe.webp" width={2000} height={860} loading="lazy" alt="Barna bőrcipő darabjai lebegnek a fa kaptafa körül: talp, orr, sarok és fűző" />
          <div className="head"><h2>Egyedi cipő, három alkalom</h2><p>Ortopéd és diabéteszes cipő méretre, Magyarországon készítve. Vényt is elfogadunk.</p></div>
          <ol className="steps">
            <li><h3>Méretvétel</h3><p>Lemérjük mindkét lábát, ehhez igazodik a kaptafa.</p></li>
            <li><h3>Próba</h3><p>Felpróbálja a félkész cipőt, még lehet rajta igazítani.</p></li>
            <li><h3>Átadás</h3><p>2⁠–⁠3 hónappal a méretvétel után viheti haza.</p></li>
          </ol>
          <p className="ready">Ha nem egyedi cipő kell: <strong>kényelmi cipőt</strong> készen is talál nálunk, nőknek, férfiaknak és gyerekeknek.</p>
        </section>

        <section id="vizsgalat" className="part exam">
          <div>
            <h2>Így lát minket a talaj</h2>
            <p className="lead">A podoszkóp és a számítógépes talpnyomás-mérés megmutatja, mi történik egyetlen lépés alatt. Indítsa el, vagy húzza a csúszkát.</p>
            <p className="small">Szemléltetés, nem az Ön lába. A méréshez be kell lépni hozzánk.</p>
          </div>
          <Plate />
        </section>

        <section id="idopont" className="part book">
          <div className="head"><h2>Kérjen időpontot</h2></div>
          <Visit />
        </section>

        <section id="muhely" className="part cellar">
          <img src="/flat/wall.webp" width={2048} height={931} loading="lazy" alt="Fali polcokon több száz fa kaptafa lóg, névcédulákkal" />
          <div className="tag">
            <h2>Informatikusból cipész</h2>
            <p>Basch László lábvizsgáló programot írt egy kórháznak, közben beleszeretett a szakmába, és átképezte magát. Az utcában ő „Basch Laci bácsi”.</p>
            <p>Ma is programokat ír és gépeket épít. A bolt alatt suszterműhely van, a falakon több száz egyedi kaptafával, rajtuk a gazdájuk nevével.</p>
          </div>
        </section>

        <section id="kapcsolat" className="part contact">
          <h2>Dob utca 50.</h2>
          <div className="ways">
            <div><h3>Nyitvatartás</h3><Hours /></div>
            <div><h3>Itt vagyunk</h3><p>1072 Budapest, Dob utca 50.<br />Az Akácfa utca sarkán</p><p><a className="btn dark" href={MAP}><span>Útvonal</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Hívjon vagy írjon</h3><p className="big"><a href={TEL}>{PHONE}</a></p><p className="big"><a href={TEL2}>{PHONE2}</a></p><p><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
          </div>
          <p className="small foot">Nem hivatalos bemutató, a Kitebright Studio készítette. A Sensitiv nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
