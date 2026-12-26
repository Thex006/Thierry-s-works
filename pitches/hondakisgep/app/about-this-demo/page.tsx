const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.hu";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a Transaggregát Kft. új weboldala. A cég nem rendelte meg és nem hagyta jóvá. A Hondához sincs közünk, a név csak azt mondja meg, milyen gépekkel foglalkoznak.</p>
      <p>A cím, az elérhetőségek, a nyitvatartás, a gépek adatai, a cég története és a partnerek a hondakisgepszerviz.hu oldalról származnak. 2026. december 26-án olvastuk el őket. Karácsony körül zárva szoktak lenni, ezért indulás előtt érdemes telefonálni.</p>
      <p>A háztartási gépek fogyasztása szokásos érték, nem mérés. A választó csak segítség, a végső döntéshez kérdezze meg a műhelyt.</p>
      <p>A piros áramfejlesztő egy szkennelt gép (<a href="https://polyhaven.com/a/portable_generator">Poly Haven</a>, <a href={cc0}>CC0</a>), átfestve, nem Honda termék. A házat, a kettévágott motort és a fűnyírót mi készítettük 3D-ben. A havas táj, a kert, az őszi park és a szoba fényképe, a kanna, az ásó és a lámpa szintén a <a href="https://polyhaven.com">Poly Haven</a> anyaga, <a href={cc0}>CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit. A levél a saját levelezőjében nyílik meg, mi nem kapjuk meg.</p>
      <p>Ha a Transaggregátnál dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
