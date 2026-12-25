const by = "https://creativecommons.org/licenses/by/4.0/deed.hu", sk = (id: string) => `https://sketchfab.com/3d-models/${id}`;

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a V.P. Savanyúság Kft. új weboldala. A cég nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, az elérhetőségek, a termékek, az erjedési idők és a cég története a vpsavanyusag.hu nyilvános oldaláról származik. 2026. december 25-én olvastuk el őket, ezért indulás vagy rendelés előtt érdemes telefonálni.</p>
      <p>Az üvegek a képeken a mi szemléltető képeink, nem a cég termékfotói, és a „Mi lesz mellé?” ajánlások is a mi ötleteink. Árat és kiszerelést ezért nem írtunk.</p>
      <p>Az uborkák, a paprikák, a karfiol, a dinnye és a fokhagyma valódi zöldségek 3D szkennelései, ezeket raktuk üvegbe és világítottuk be. Szerzők, <a href={by}>CC BY 4.0</a>: <a href={sk("9231e77e152d4e54b1673eae6686ba0d")}>ruda5</a> és <a href={sk("0aef5e1b2ef446d7a5663674e75d45c8")}>JFN</a> (uborka), <a href={sk("8d074abe0cbf43cca36e4cf2addaa837")}>prapunthlong001</a> (uborkaszelet), <a href={sk("10dc2660dcdb482a88b46d3ca72d50c3")}>Reductio</a> (fokhagyma), <a href={sk("92b1bb0824ab4a238c5ec899729067b8")}>Muhammad Azim</a> (chili), <a href={sk("f0a1d2b4f1934bd79aaae4a89023dd71")}>ariadams</a> és <a href={sk("65ac23e97fd141569be711fd875dc162")}>Moshe Caine</a> (paprika), <a href={sk("294b5774d94141358a7b6b1708860dde")}>Lassi Kaukonen</a> (dinnye), <a href={sk("f36c65438c5043dd9e42d76faaa50c22")}>STUDIO DUCKBILL</a> és <a href={sk("d2ba8154fb1a4303928d657beeb2b8f2")}>ruda5</a> (karfiol).</p>
      <p>A táj, a faasztal, a kőpadló és a kőfal a <a href="https://polyhaven.com">Poly Haven</a> felvételei, <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.hu">CC0</a>. A tájat ugyanarról a helyről tizenegy napszakban fényképezték, ezért telhetnek a napok az üveg mögött.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit. A rendelési lista a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha a V.P. Savanyúságnál dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/"><span>Vissza az oldalra</span></a></p>
    </main>
  );
}
