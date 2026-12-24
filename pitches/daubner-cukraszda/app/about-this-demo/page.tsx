export default function About() {
  return (
    <main id="main" className="mx-auto min-h-svh max-w-[680px] px-4 py-24">
      <h1 className="heading-2">A demóról</h1>
      <div className="title-2 mt-8 space-y-6">
        <p>Ezt az oldalt a Kitebright Studio készítette, hogy megmutassa a Daubner Cukrászdának, milyen lehetne egy új honlap. A cukrászda nem rendelte meg, és nem hagyta jóvá.</p>
        <p>Az oldal nem használ sütiket, és semmit sem tárol. A rendelési rész csak a saját levelezőjét nyitja meg, innen semmi sem megy el magától.</p>
        <p>Ha Ön a Daubner Cukrászdában dolgozik, és változtatna rajta vagy levetetné, írjon a <a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és eltávolítjuk.</p>
        <p><a className="btn button-md" href="/">Vissza a demóhoz</a></p>
      </div>
    </main>
  );
}
