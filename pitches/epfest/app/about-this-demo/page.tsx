const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.hu", by = "https://creativecommons.org/licenses/by/4.0/deed.hu";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne az Épfest (LA-Center Kft.) új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, az elérhetőségek, a nyitvatartás, a termékcsoportok és a szállítási díjak a lacenter.hu oldaláról származnak, 2026. december 26-án olvastuk el őket. Vásárlás előtt kérdezze meg az üzletet.</p>
      <p>A húsz színt és a nevüket mi választottuk példának, nem a bolt vagy a Trilak színkártyája. A képernyőn a szín mindig kicsit más, mint a falon. A festék mennyiségét literenként 8 négyzetméterrel számoljuk, új vakolatnál 20 százalékkal többel.</p>
      <p>Az udvart, a falat és a vödröt mi építettük 3D-ben. Nem az üzlet, és nem a cég saját autója. A kis teherautó: „Multicar M25”, SimonStrikesBack, <a href={by}>CC BY 4.0</a>, a Sketchfabról, átszíneztük. A felületek, a növények, a zsák, a létra, az ég és a műhely képe a <a href="https://polyhaven.com">Poly Haven</a> anyaga, <a href={cc0}>CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit. Az ajánlatkérés a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha az Épfestnél dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
