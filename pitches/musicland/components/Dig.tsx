"use client";

import { ArrowUpRight, MagnifyingGlass, Shuffle } from "@phosphor-icons/react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

type Item = { type: string; artist: string; title: string; note: string; price: number; key: string; group: string };
const KINDS = [["", "Minden"], ["lp", "Lemez"], ["cd", "CD"], ["dvd", "DVD"], ["other", "Egyéb"]] as const, SHOWN = 24;
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const groupOf = (t: string) => (/LP|"/.test(t) ? "lp" : /CD/.test(t) ? "cd" : /DVD|BR/.test(t) ? "dvd" : "other");
export const forint = (n: number) => `${n > 9999 ? String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0") : n}\u00a0Ft`;
/** Their own search reads Central European letters (ISO 8859-2), not UTF-8. */
const LATIN2: Record<string, string> = { á: "E1", é: "E9", í: "ED", ó: "F3", ö: "F6", ő: "F5", ú: "FA", ü: "FC", ű: "FB" };
const shop = (i: Item) => { const words = i.title.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && /^[a-z0-9áéíóöőúüű]+$/.test(w)).slice(0, 5), q = words.map((w) => w.replace(/[áéíóöőúüű]/g, (c) => `%${LATIN2[c]}`)).join("+"); return `https://musicland.hu/?s=${q}&f=artist;title;notes&m=`; };

/** Searches the shop's own list of what is on the shelves. The list loads when this part of the page comes near. */
export function Dig() {
  const [items, setItems] = useState<Item[] | null>(null), [fail, setFail] = useState(false), [q, setQ] = useState(""), [kind, setKind] = useState(""), [turn, setTurn] = useState(0), box = useRef<HTMLDivElement>(null), slow = useDeferredValue(q);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; o.disconnect();
      fetch("/set/keszlet.txt").then((r) => { if (!r.ok) throw 0; return r.text(); }).then((t) => setItems(t.split("\n").map((l) => { const [type, artist, title, note, price] = l.split("\t"); return { type, artist, title, note, price: +price, key: ` ${plain(`${artist} ${title} ${note}`)}`, group: groupOf(type) }; }))).catch(() => setFail(true));
    }, { rootMargin: "1200px" });
    if (box.current) o.observe(box.current); return () => o.disconnect();
  }, []);
  const found = useMemo(() => {
    if (!items) return []; const words = plain(slow).split(/\s+/).filter(Boolean), all = items.filter((i) => (!kind || i.group === kind) && words.every((w) => i.key.includes(w)));
    if (words.length) return all.sort((a, b) => +b.key.includes(` ${words[0]}`) - +a.key.includes(` ${words[0]}`));
    const pool = kind ? all : all.filter((i) => i.group === "lp"); let s = 7 + turn * 7919; const hand: Item[] = []; for (let n = 0; n < SHOWN && pool.length > hand.length; n++) { s = (s * 1103515245 + 12345) % 2147483648; const p = pool[s % pool.length]; if (!hand.includes(p)) hand.push(p); } return hand;
  }, [items, slow, kind, turn]);
  const asked = slow.trim() !== "";
  return (
    <div ref={box} className="dig">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="q" className="sr-only">Előadó vagy cím</label>
        <MagnifyingGlass weight="bold" aria-hidden="true" /><input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Omega, Coltrane, jazz…" autoComplete="off" enterKeyHint="search" />
      </form>
      <div className="tabs" role="group" aria-label="Formátum">{KINDS.map(([k, n]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{n}</button>)}<button type="button" className="again" onClick={() => { setQ(""); setTurn((t) => t + 1); }}><Shuffle weight="bold" aria-hidden="true" /> Húzz ki találomra</button></div>
      <p className="count" role="status">{fail ? "A lista most nem töltődött be. Frissítsd az oldalt, vagy keress a musicland.hu oldalon." : !items ? "Hozzuk a ládákat…" : asked ? `${found.length} találat${found.length > SHOWN ? `, itt az első ${SHOWN}` : ""}` : "Ezekre bukkantunk a ládában:"}</p>
      <ul className="spines">
        {found.slice(0, SHOWN).map((i) => { const g = i.note.match(/Cover\/Media: ([^,]+)/)?.[1], rest = i.note.replace(/,? ?Cover\/Media: [^,]+/, "").replace(/^, /, ""); return (
          <li key={`${i.type}${i.artist}${i.title}${i.note}${i.price}`}><a href={shop(i)} target="_blank" rel="noreferrer"><b>{i.type}</b><span className="who"><strong>{i.artist}</strong> <span>{i.title}</span></span><span className="note">{rest}</span><span className="grade">{g && <><span className="sr-only">Borító és lemez állapota: </span>{g}</>}</span><span className="price">{forint(i.price)}</span><ArrowUpRight weight="bold" aria-hidden="true" /><span className="sr-only"> (megnyílik a musicland.hu oldalon)</span></a></li>
        ); })}
      </ul>
      {items && asked && !found.length && <p className="none">Ez most nincs a listán. Próbáld rövidebben, vagy nézz be holnap: a kínálat naponta változik.</p>}
    </div>
  );
}
