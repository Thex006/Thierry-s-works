"use client";

import { ArrowRight, EnvelopeSimple, Minus, Plus, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { TRUCK, kinds, mail, months, tonnes, type Kind } from "@/lib/apples";
import { hand } from "@/lib/hand";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const links = [["#kertek", "Kertek"], ["#fajtak", "Fajták"], ["#hutohaz", "Hűtőház"], ["#gyumolcsle", "Gyümölcslé"], ["#ajanlat", "Ajánlatkérés"], ["#kapcsolat", "Kapcsolat"]] as const;

/** The round fruit sticker under the apple. It is the logo, and it opens into the menu. */
function Sticker() {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), knob = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); knob.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key); addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);
  return (
    <div ref={box} className="sticker" data-open={open || undefined}>
      <nav id="menu" className="disc" aria-label="Főmenü" inert={!open}>
        <p className="heading-4">Szatmárkert</p>
        <ul>{links.map(([to, name]) => <li key={to}><a className="title-2" href={to} onClick={() => setOpen(false)}>{name}</a></li>)}</ul>
        <ModeSwitch />
      </nav>
      <button ref={knob} type="button" className="knob" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? <><X weight="bold" size={22} /><span className="sr-only">Menü bezárása</span></> : <><strong>Szatmár&shy;kert</strong><span>Menü</span></>}
      </button>
    </div>
  );
}

/** Drag the apple sideways to look round it. The page still scrolls when you swipe up or down on it. */
function Handle() {
  const from = useRef<{ x: number; turn: number } | null>(null);
  const drop = () => { from.current = null; hand.held = false; };
  return (
    <div className="handle" aria-hidden="true"
      onPointerDown={(e) => { if (e.button) return; from.current = { x: e.clientX, turn: hand.turn }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const f = from.current; if (!f) return; const x = e.clientX - f.x; if (!hand.held && Math.abs(x) < 5) return; hand.held = true; hand.turn = f.turn - x / 110; }}
      onPointerUp={drop} onPointerCancel={drop} />
  );
}

function Quote({ kind, pick }: { kind: Kind; pick: (k: Kind) => void }) {
  const [amount, setAmount] = useState(48), [month, setMonth] = useState(0);
  useEffect(() => setMonth((new Date().getMonth() + 1) % 12), []);
  const name = kinds.find((k) => k.id === kind)!.name, trucks = Math.ceil(amount / TRUCK), step = (d: number) => setAmount((n) => Math.max(1, Math.min(2000, d > 0 ? (n < 8 ? 8 : n + 8) : n <= 8 ? 1 : n - 8)));
  const letter = `Tisztelt Szatmárkert!\n\nAjánlatot kérek ${tonnes(amount)} tonna ${name} almára, ${months[month]} hónapra.\n\nCégnév:\nTelefon:\nSzállítási cím:\n\nKöszönettel,`;
  return (
    <form className="quote" onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mail}?subject=${encodeURIComponent(`Ajánlatkérés: ${tonnes(amount)} t ${name}`)}&body=${encodeURIComponent(letter)}`; }}>
      <fieldset><legend className="body-6">Fajta</legend>
        <div className="chips">{kinds.map((k) => <label key={k.id} className="chip button-md"><input type="radio" name="fajta" className="sr-only" checked={kind === k.id} onChange={() => pick(k.id)} />{k.name}</label>)}</div></fieldset>
      <div className="pair">
        <div><label className="body-6" htmlFor="tonna">Mennyiség, tonna</label>
          <div className="count"><button type="button" onClick={() => step(-1)} aria-label="Kevesebb"><Minus weight="bold" /></button>
            <input id="tonna" type="number" inputMode="numeric" min={1} max={2000} value={amount || ""} onChange={(e) => setAmount(Math.max(0, Math.min(2000, Math.round(Number(e.target.value)))))} onBlur={() => setAmount((n) => n || 1)} />
            <button type="button" onClick={() => step(1)} aria-label="Több"><Plus weight="bold" /></button></div></div>
        <div><label className="body-6" htmlFor="honap">Szállítás</label>
          <select id="honap" value={month} onChange={(e) => setMonth(Number(e.target.value))}>{months.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></div>
      </div>
      <p className="sum" aria-live="polite"><strong className="heading-2">{tonnes(amount || 1)} t {name}</strong><span className="body-3">Körülbelül {Math.max(1, trucks)} kamion, {TRUCK} tonnás rakománnyal számolva.</span></p>
      <button type="submit" className="btn button-md">E-mail megírása <EnvelopeSimple weight="bold" size={20} /></button>
      <p className="body-6">A saját levelezője nyílik meg a kitöltött levéllel. Innen semmi nem megy el.</p>
    </form>
  );
}

const others = [["Körte", 1200], ["Szilva", 1000], ["Meggy", 1000], ["Cseresznye", 300]] as const;
const juice = [["Mosás", "Csak ép gyümölcs kerül bele, tisztára mosva."], ["Darálás, préselés", "A tiszta gyümölcsöt daráljuk, majd préseljük."], ["Szűrés", "Centrifuga veszi ki a nagyobb rostokat."], ["Töltés 80 fokon", "Pasztőrözve, melegen, légmentes tasakba."]] as const;

export default function Page() {
  const [kind, setKind] = useState<Kind>("idared"), [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  const now = kinds.find((k) => k.id === kind)!;
  useEffect(() => { document.documentElement.style.setProperty("--ground", now.ground); }, [now]);
  return (
    <>
      <div className="stage" data-ready={ready || undefined} aria-hidden="true">
        {mode === "3d" && <Scene kind={kind} onReady={onReady} onSlow={fallback} />}
        {mode === "2d" && <Flat kind={kind} onReady={onReady} />}
      </div>
      <Handle />
      <main id="main" className="stem">
        <section className="hero-a"><h1 className="display">Szatmári alma</h1></section>
        <section className="hero-b">
          <p className="heading-1">a mindennapok jutalma</p>
          <p className="lead">Negyven termelő gyümölcse Szatmárból, egy szövetkezetben hűtve, válogatva és csomagolva.</p>
          <p><a className="btn button-md" href="#ajanlat">Ajánlatot kérek <ArrowRight weight="bold" size={20} /></a></p>
        </section>

        <section id="kertek">
          <img className="shot" src="/tex/orchard.webp" width={1200} height={800} alt="Almafák két sora között zöld fű, a fákon piros és sárga almák" loading="lazy" />
          <h2 className="heading-1">700 hektár, negyven tag</h2>
          <p className="lead">Őstermelők és gazdasági társaságok termesztenek nálunk, évente mintegy 12&nbsp;000 tonna almát. Integrált növényvédelemmel, GLOBALGAP minőségbiztosítással.</p>
        </section>

        <section id="fajtak">
          <h2 className="heading-1">Ebből van a legtöbb</h2>
          <div className="picks" role="group" aria-label="Válasszon fajtát">
            {kinds.map((k) => <button key={k.id} type="button" className="pick" aria-pressed={k.id === kind} onClick={() => setKind(k.id)}><img src={`/apple/${k.id}-t.webp`} width={88} height={88} alt="" />{k.name}</button>)}
          </div>
          <p className="lead" aria-live="polite">{now.words}</p>
          <p className="body-3">Terem még summerred, early gold, jonatán, braeburn, red chief, gloster, mutsu és granny smith is.</p>
        </section>

        <section>
          <blockquote><p className="heading-1">„A vevő szemmel vásárol.”</p><footer className="body-3">Kovács Oszkár, ügyvezető elnök</footer></blockquote>
          <p className="lead">Ezért gép válogat: méretre, színre és súlyra. A leválogatott alma innen a csomagolósorokra megy.</p>
        </section>

        <section id="hutohaz">
          <h2 className="heading-1">Hodászon alszik az alma</h2>
          <p className="lead">A hűtőházunk 4&nbsp;500 tonnát fogad be. Ebből 3&nbsp;500 tonna ULO kamra: alig van benne oxigén, így az alma hónapokig ropogós marad.</p>
          <div className="store" role="img" aria-label="4 500 tonnából 3 500 tonna ULO kamra"><span className="body-3">ULO 3&nbsp;500 t</span><span className="body-3">1&nbsp;000 t</span></div>
        </section>

        <section>
          <img className="shot small" src="/tex/meggy.webp" width={700} height={562} alt="Esőcseppes meggyszemek az ágon" loading="lazy" />
          <h2 className="heading-1">Nem csak alma</h2>
          <dl className="others">{others.map(([n, t]) => <div key={n}><dt className="title-2">{n}</dt><dd className="heading-3">{tonnes(t)} t</dd></div>)}</dl>
          <p className="body-6">Éves mennyiség</p>
        </section>

        <section id="gyumolcsle">
          <h2 className="heading-1">Száz százalék gyümölcslé</h2>
          <ol className="juice">{juice.map(([n, t]) => <li key={n}><strong className="title-2">{n}</strong><span className="body-3">{t}</span></li>)}</ol>
        </section>

        <section id="ajanlat">
          <h2 className="heading-1">Mennyi almát vigyünk?</h2>
          <Quote kind={kind} pick={setKind} />
        </section>

        <section id="kapcsolat">
          <h2 className="heading-1">Vagy hívjon</h2>
          <address>
            <p><span className="body-6">Központ</span><a className="heading-3" href="tel:+3642504359">+36 42 504 359</a><a className="heading-3" href="tel:+36309117010">+36 30 911 7010</a><a className="heading-3" href="tel:+36309552550">+36 30 955 2550</a><span className="body-3">4400 Nyíregyháza, Sólyom u. 3. 1/1</span></p>
            <p><span className="body-6">Hűtőház és üzemek, Hodász</span><a className="heading-3" href="tel:+3644350162">+36 44 350 162</a></p>
            <p><a className="plain title-2" href={`mailto:${mail}`}>{mail}</a></p>
          </address>
          <p className="body-6 small-print">Nem hivatalos bemutató. A Kitebright Studio készítette, a Szatmárkert nem rendelte meg. <a className="plain" href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
      <div className="corner"><ModeSwitch /><p className="caption-4">Nem hivatalos bemutató</p></div>
      <Sticker />
    </>
  );
}
