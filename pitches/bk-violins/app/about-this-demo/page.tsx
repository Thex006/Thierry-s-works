const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string, string][] = [
  ["The “Francesca” Violin, Antonio Stradivari, 1694", "The Metropolitan Museum of Art", "https://www.metmuseum.org/art/collection/search/503010"],
  ["Artist Workshop (műhely)", "Poly Haven", "https://polyhaven.com/a/artist_workshop"],
  ["Theater 01 (színház)", "Poly Haven", "https://polyhaven.com/a/theater_01"],
  ["Painted Wooden Chair 02 (szék)", "Poly Haven", "https://polyhaven.com/a/painted_wooden_chair_02"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a B&amp;K Violins új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A címek, az elérhetőségek, a nyitvatartás és a szolgáltatások a cég saját, nyilvános weboldaláról (masterviolin.eu) valók. A műhely részleteit a <a href="https://jozsefvarosujsag.hu/mesterhegeduk-a-luther-utcabol/">Józsefváros újság 2026. márciusi cikke</a> írja le. 2026. december 24-én olvastuk, azóta változhatott. Az ünnepek alatt érdemes előbb telefonálni.</p>
      <p>A hegedű nem a műhely hangszere. Egy múzeumi hegedű szabad fényképeiből építettük fel, a belseje és a parányi székek a mi ötletünk. A húrok hangját a böngésző számolja ki, nem felvétel.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A gombok csak a saját levelezőjét nyitják meg.</p>
      <ul>{works.map(([what, by, page]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={free}>CC0</a></li>)}</ul>
      <p>Ha Ön a B&amp;K Violinsnál dolgozik, és módosítást vagy törlést kér, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/">Vissza a hegedűhöz</a></p>
    </main>
  );
}
