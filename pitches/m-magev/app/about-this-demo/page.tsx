const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string][] = [["drill_press_01", "Drill Press 01 (a fúrógép)"], ["machine_shop_03", "Machine Shop 03 (a régi csarnok)"], ["machine_shop_01", "Machine Shop 01 (a világos csarnok)"], ["rusty_metal_02", "Rusty Metal 02 (rozsda)"], ["rust_coarse_01", "Rust Coarse 01 (rozsda)"]];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne az M-Magév új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A cím, a telefonszámok, a géptípusok, az alkatrészek és a garancia a cég saját, nyilvános weboldaláról (m-magev.hu) való. 2026. december 25-én olvastuk, azóta változhatott.</p>
      <p>A fúrógép és a két csarnok nem az M-Magév gépe és műhelye. A gépet szabadon használható 3D szkenből szedtük darabokra, a rozsdát és az új festést mi készítettük. A fogaskereket, a köszörűt, a fúrót és a forgácsot mi modelleztük.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A gombok csak a saját levelezőjét vagy telefonját nyitják meg.</p>
      <p>A szkenek és a csarnokfotók a Poly Haven szabad gyűjteményéből valók, <a href={free}>CC0</a>:</p>
      <ul>{works.map(([id, name]) => <li key={id}><a href={`https://polyhaven.com/a/${id}`}>{name}</a></li>)}</ul>
      <p>Ha Ön az M-Magévnél dolgozik, és módosítást vagy törlést kér, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/">Vissza a géphez</a></p>
    </main>
  );
}
