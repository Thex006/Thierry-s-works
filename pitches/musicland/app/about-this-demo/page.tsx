const free = "https://creativecommons.org/publicdomain/zero/1.0/", by = "https://creativecommons.org/licenses/by/4.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a musicland új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A cím, a telefonszám, a nyitvatartás, az állapotjelölések, a bolt története és a készletlista a cég saját, nyilvános weboldaláról (musicland.hu) való. 2026. december 25-én olvastuk, azóta változhatott. Az árak is az aznapiak.</p>
      <p>A lemezborítókat mi rajzoltuk, nem létező kiadványok. A háttérfotóik a <a href="https://polyhaven.com/hdris">Poly Haven</a> szabad gyűjteményéből valók, <a href={free}>CC0</a>.</p>
      <p>A lemezjátszó modellje: <a href="https://sketchfab.com/3d-models/147cd49228e24746a6a2b3c45440d989">Pioneer PLX-1000 Turntable Ltd. (Remastered)</a>, Mateusz Kołakowski, <a href={by}>CC BY 4.0</a>. Átszíneztük és egyszerűsítettük. A láda: <a href="https://polyhaven.com/a/plastic_crate_01">Plastic Crate 01</a>, Poly Haven, <a href={free}>CC0</a>.</p>
      <p>A zene: Bihari csárdás, Sió Aladár és zenekara, 1920. február 3. A Library of Congress <a href="https://archive.org/details/loc-jukebox-35365-bihari-cs-rd-s">National Jukebox</a> gyűjteményéből, közkincs. Megtisztítottuk, a sercegést pedig mi adtuk hozzá. A barázda falai ennek a felvételnek egy rövid szakaszát követik, egy percenként 33⅓-ot forduló lemez méreteivel.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A keresés a te gépeden fut. A gombok csak a saját leveleződet, telefonodat, térképedet vagy a musicland.hu oldalát nyitják meg.</p>
      <p>Ha a musiclandnél dolgozol, és módosítást vagy törlést kérsz, írj a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/"><span>Vissza a lemezhez</span></a></p>
    </main>
  );
}
