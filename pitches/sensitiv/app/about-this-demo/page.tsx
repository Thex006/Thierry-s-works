const by = "https://creativecommons.org/licenses/by/4.0/deed.hu", sk = (id: string) => `https://sketchfab.com/3d-models/${id}`;

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cég stúdiója készítette, hogy megmutassa, milyen lehetne a Sensitiv Lábászat új weboldala. A Sensitiv nem rendelte meg és nem hagyta jóvá.</p>
      <p>A cím, a telefonszámok, a nyitvatartás, a szolgáltatások és a talpnyomás-térképek száma a Sensitiv nyilvános weboldaláról származik. A műhely és Basch László története az Erzsébetváros újság 2022. augusztusi cikkéből való. 2026 decemberében olvastuk el őket, ezért indulás előtt érdemes telefonálni.</p>
      <p>Az oldal nem ad orvosi tanácsot. A talpnyomás-mérés itt csak szemléltetés, és a kaptafákon lévő nevek kitaláltak.</p>
      <p>A lábnyom, a betét, a kaptafa és a cipő valódi tárgyak 3D szkennelései, nem a Sensitiv termékei. Átalakítottuk és mi világítottuk be őket. Szerzők, <a href={by}>CC BY 4.0</a>: <a href={sk("32ba2d850eaa4ba0b73e5152825b8468")}>Reality_3D</a> (cipő), <a href={sk("731754ca949843e4bf085b1880e80e08")}>podotools</a> és <a href={sk("d0501a5d95894dfa8c26bbfcb56fe296")}>lamont-media</a> (kaptafa), <a href={sk("87693a81c4f9430486be2c24813e98d0")}>grafi</a> (talpbetét), <a href={sk("82fd67e88a304200a7ed8f28fb98ed0a")}>Osama Elhadidi</a> (láb).</p>
      <p>A tengerpart, a műhely, az utca, az erdő és a hó a <a href="https://polyhaven.com">Poly Haven</a> panorámái és felületei, <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.hu">CC0</a>.</p>
      <p>Az oldal nem használ sütiket és nem tárol semmit. Az időpontkérés a saját levelezőjét nyitja meg, mi nem kapjuk meg.</p>
      <p>Ha a Sensitivnél dolgozik, és szeretné, hogy valamit átírjunk vagy levegyük az oldalt, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és megtesszük.</p>
      <p><a className="btn" href="/"><span>Vissza az oldalra</span></a></p>
    </main>
  );
}
