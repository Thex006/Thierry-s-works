const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, egy Punctum cég készítette, hogy megmutassa, milyen lehetne a Dunapark Nails új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A termékek, darabszámok, árak, a cím, a nyitvatartás és a hűségpontok szabályai a dunaparknails.hu oldalról származnak, 2026. december 26-án olvastuk őket. Az oldal utolsó újdonságai 2022-esek, ezért vásárlás előtt kérdezd meg az üzletet.</p>
      <p>A tervező színei csak minták, nem egy-egy termék pontos színei. Az üzlet segít megtalálni a hozzájuk legközelebbi árnyalatot.</p>
      <p>A körmök, az üvegek, az ecset és a lámpa 3D-ben készültek, nem az üzlet fotói. A szoba és a rét fényképe és a pitypangok a <a href="https://polyhaven.com">Poly Haven</a> oldaláról valók, <a href={cc0}>CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem ment el semmit. A levél a saját levelezőprogramodban nyílik meg, mi nem látjuk.</p>
      <p>Ha az üzletben dolgozol, és változtatnál valamin, vagy szeretnéd, hogy levegyük az oldalt, írj ide: <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a>.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
