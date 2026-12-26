const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.hu";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a Promontor Print új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, az elérhetőségek, a nyitvatartás, az évszámok és a kínálat a promontorprint.hu és a turbucz.hu oldaláról származik. 2026. december 25-én olvastuk el őket, ezért indulás előtt érdemes telefonálni.</p>
      <p>A táblát, a palackot, a bögrét, a névjegyeket, a nyomógépet és a nyomtatófejet mi készítettük 3D-ben. Nem a cég gépei és termékei. Árat ezért nem írtunk.</p>
      <p>A festmény: Severin Roesen, An Abundance of Fruit, <a href="https://www.artic.edu">Art Institute of Chicago</a>, <a href={cc0}>CC0</a>. A stúdió fénye a <a href="https://polyhaven.com">Poly Haven</a> anyaga, <a href={cc0}>CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit, a beírt nevet sem. Az ajánlatkérés a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha a Promontor Printnél dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
