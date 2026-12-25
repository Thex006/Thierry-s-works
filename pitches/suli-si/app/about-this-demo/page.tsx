const free = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a Suli Sí új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A cím, a telefonszám, a nyitvatartás, az árak és a bolt története a cég saját, nyilvános weboldaláról (sulisi.hu) való, az email cím a <a href="https://sielok.hu/szaknevsor/szakuzlet/sulisi/">sielok.hu szaknévsorából</a>. 2026. december 25-én olvastuk, azóta változhatott. A léchosszak szokásos kiindulópontok, nem a bolt tanácsai.</p>
      <p>A lécek a mi rajzaink, nem a bolt készlete. A hegy viszont igazi: St. Moritz fölött, a Silvaplanersee nevű tóval. A domborzat, az erdő és a légifotó forrása: <a href="https://www.swisstopo.admin.ch/en/geodata">Federal Office of Topography swisstopo</a> (swissALTI3D, swissSURFACE3D Raster, SWISSIMAGE). A havat, a napfényt és a nyomokat mi számoltuk rá. A távoli hegyek a <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a> nyílt adataiból valók (Mapzen, SRTM, EU-DEM: Copernicus program, Európai Unió).</p>
      <p>A hó közeli mintái a Poly Haven szabad gyűjteményéből valók, <a href={free}>CC0</a>: <a href="https://polyhaven.com/a/snow_02">Snow 02</a> és <a href="https://polyhaven.com/a/snow_field_aerial">Snow Field Aerial</a>.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A gombok csak a saját leveleződet, telefonodat vagy térképedet nyitják meg.</p>
      <p>Ha a Suli Sínél dolgozol, és módosítást vagy törlést kérsz, írj a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/"><span>Vissza a hegyre</span></a></p>
    </main>
  );
}
