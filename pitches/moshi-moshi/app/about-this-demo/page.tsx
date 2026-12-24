export default function About() {
  return (
    <main id="main" className="mx-auto min-h-svh max-w-[680px] px-4 py-24">
      <h1 className="heading-1">About this demo</h1>
      <div className="title-2 mt-8 space-y-6">
        <p>Kitebright Studio made this page to show Moshi Moshi what a new website could look like. The restaurant did not commission it and has not approved it. The facts, such as the plate prices, opening hours, address and phone number, come from their own public website and menu, copied on 24 December 2026. Which sushi rides on which plate is our own guess.</p>
        <p>The page sets no cookies, stores nothing and has no forms to send. The plates you pick stay on your own device. The email button only opens your own email app.</p>
        <p>The sushi photos show real plates from other restaurants, not their own food. They come from Wikimedia Commons and were cut out, straightened and brightened:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Orange: <a className="plain" href="https://commons.wikimedia.org/wiki/File:Two_nigirizushi_on_an_orange_plate_at_Mashiro_Sushi.jpg">photo by JIP</a>, CC BY-SA 4.0</li>
          <li>Black Gold: <a className="plain" href="https://commons.wikimedia.org/wiki/File:Nigirizushi_at_Mashiro_Sushi.jpg">photo by JIP</a>, CC BY-SA 4.0, gold rim added</li>
          <li>Blue: <a className="plain" href="https://commons.wikimedia.org/wiki/File:Nigiri_zushi_(iwashi).jpg">photo by Lombroso</a>, public domain</li>
          <li>Red and Cream: <a className="plain" href="https://commons.wikimedia.org/wiki/File:%E3%81%8C%E3%81%A3%E3%81%A6%E3%82%93%E5%AF%BF%E5%8F%B8_(43592845481).jpg">photo by bryan...</a>, CC BY-SA 2.0, the cream plate was red</li>
          <li>Silver Pink: <a className="plain" href="https://commons.wikimedia.org/wiki/File:Aji.JPG">photo by Arashiyama</a>, CC BY-SA 3.0, the pink plate was red</li>
        </ul>
        <p>Our changed versions of these plates may be shared under the same licences. The boats at Port Isaac were photographed by David Jones, cropped, <a className="plain" href="https://commons.wikimedia.org/wiki/File:Boats_at_Port_Isaac_20091021_125450.jpg">CC BY 2.0</a>. The linen, wood and steel are free textures from ambientCG.</p>
        <p>If you work at Moshi Moshi and want it changed or removed, email <a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and it will come down.</p>
        <p><a className="btn button-md" href="/">Back to the demo</a></p>
      </div>
    </main>
  );
}
