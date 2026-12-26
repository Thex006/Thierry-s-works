const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.hu", by = "https://creativecommons.org/licenses/by/4.0/deed.hu";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a Koch-Danica Cukrászda új weboldala. A cukrászda nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, az elérhetőségek, a nyitvatartás, a kínálat és az árak a cukraszda.net oldaláról származnak. 2026. december 25-én olvastuk el őket. Rendelés előtt kérdezze meg a cukrászdát, főleg az árakat és az allergéneket.</p>
      <p>A várost mi építettük 3D-ben, a sütemények leírása alapján. Nem a cukrászda saját fotói, az igazi sütemények máshogy nézhetnek ki.</p>
      <p>A két gyümölcsös torta: „strawberry Cake”, Siavash Razavi, és „Cake Skanned 7”, zamorev4d, <a href={by}>CC BY 4.0</a>. A dió: „Walnut kernel”, Archive RO_BG, <a href={by}>CC BY 4.0</a>. Mindhárom a Sketchfabról való, kicsinyítettük őket. A kávézó képe és a márvány a <a href="https://polyhaven.com">Poly Haven</a> anyaga, <a href={cc0}>CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit, a beírt nevet sem. A rendelés a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha a cukrászdában dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
