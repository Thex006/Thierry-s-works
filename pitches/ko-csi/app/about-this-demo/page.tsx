const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, egy Punctum cég készítette, hogy megmutassa, milyen lehetne a Ko-Csi Kft. új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A termékek, árak, kedvezmények, címek és nyitvatartások a ko-csi.hu oldalról származnak, 2026. december 26-án olvastuk őket. Az az oldal évek óta nem változott, ezért vásárlás előtt kérdezze meg az üzletet.</p>
      <p>A hibakereső a leggyakoribb okokat mutatja, nem helyettesíti a mérést. A nyomásmérő számai csak példák.</p>
      <p>A pumpa, a csövek és az orgona 3D-ben készült, nem az üzlet fotói. A régi díszterem fényképe a <a href="https://polyhaven.com/a/old_hall">Poly Haven</a> oldaláról való, <a href={cc0}>CC0</a>. A hangokat a böngésző számolja ki, nem felvételek.</p>
      <p>Az oldal nem használ sütiket és nem ment el semmit. A levél a saját levelezőprogramjában nyílik meg, mi nem látjuk.</p>
      <p>Ha az üzletben dolgozik, és változtatna valamin, vagy szeretné, hogy levegyük az oldalt, írjon ide: <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a>.</p>
      <p><a className="btn" href="/">Vissza az oldalra</a></p>
    </main>
  );
}
