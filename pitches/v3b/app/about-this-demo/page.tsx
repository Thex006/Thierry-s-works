const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.hu";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a V+3B Bt. új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, a telefonszám, az e-mail-cím és a nyitvatartás a v3b.hu oldaláról, a kínálat nyilvános cégadatokból és térképadatokból (<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>) származik. 2026. december 25-én olvastuk el őket, ezért indulás előtt érdemes telefonálni.</p>
      <p>Az anyagszámoló a mi ötletünk, és csak tájékoztató becslést ad. Az asztal, a csónak és a gyantatömb a mi 3D képeink, nem a cég termékei vagy munkái. Árat ezért nem írtunk.</p>
      <p>A műhely, a tó napkeltekor, a dió és a fakéreg felvétele, a kavics és az asztali lámpa 3D szkennelése a <a href="https://polyhaven.com">Poly Haven</a> anyaga, <a href={cc0}>CC0</a>. A tó nem magyarországi. Az üvegszövetet, a gyantát és a csónakot mi készítettük.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit. A lista a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha a V+3B Bt.-nél dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/"><span>Vissza az oldalra</span></a></p>
    </main>
  );
}
