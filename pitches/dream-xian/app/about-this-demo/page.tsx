const photos: [string, string, string, string, string][] = [
  ["BiangBiang noodles", "N509FZ", "https://commons.wikimedia.org/wiki/File:Biang_Biang_Noodles_at_Qintangyizhan,_Tianzhu,_Beijing_(20200412133323).jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Liangpi", "Liuxingy", "https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%AE%89%E7%BE%8E%E9%A3%9F%E5%87%89%E7%9A%AE.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Steamed dumplings", "Windmemories", "https://commons.wikimedia.org/wiki/File:20240730_Steamed_beef_dumplings_of_Chun_He_Lou.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Xinjiang style chicken", "Mizu basyo", "https://commons.wikimedia.org/wiki/File:Dapanji_Uyghur_Style.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
  ["Shaanxi noodles", "H2v5o68z", "https://commons.wikimedia.org/wiki/File:%E9%99%95%E8%A5%BF%E5%B0%8F%E5%90%83%E6%93%80%E9%9D%A2%E7%9A%AE.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Mapo tofu", "anagoria", "https://commons.wikimedia.org/wiki/File:20260426_Mapo_doufu_Restaurant_Kyoto_Seikaen_anagoria.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Noodles in broth", "Guilhem Vellut", "https://commons.wikimedia.org/wiki/File:Hand-stretched_noodles_with_pork,_Maison_Nouilles,_Paris_001.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
  ["Kung Pao chicken", "Miansari66", "https://commons.wikimedia.org/wiki/File:Kung_Pao_Chicken_With_Rice.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Edamame", "Daderot", "https://commons.wikimedia.org/wiki/File:Edamame_-_Massachusetts.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
];

export default function About() {
  return (
    <main id="main" className="mx-auto min-h-svh max-w-[680px] px-5 py-16">
      <h1 className="heading-1">About this demo</h1>
      <div className="title-2 mt-8 space-y-6">
        <p>Kitebright Studio, a Punctum company, made this page to show Dream Xi&apos;an what a new website could look like. The restaurant did not commission it and has not approved it. The dishes, prices, opening hours, address and phone number come from its own public website and menu, and the chef&apos;s story from published interviews, all read on 24 December 2026. Prices may have changed since.</p>
        <p>The page sets no cookies, stores nothing and has no forms to send. What you tick stays on your own device. The email button only opens your own email app.</p>
        <p>The food photos are not Dream Xi&apos;an&apos;s own dishes. They are free photos by other people, cut out and brightened by us. Our cut-outs of the CC BY-SA photos can be reused under the same licences.</p>
        <ul className="space-y-1">{photos.map(([what, who, page, name, terms]) => <li key={what}><a className="plain" href={page}>{what}</a> by {who}, <a className="plain" href={terms}>{name}</a></li>)}</ul>
        <p>The wood texture is from ambientCG (CC0) and the seal is set in Noto Serif SC. The turntable was drawn by us.</p>
        <p>If you work at Dream Xi&apos;an and want this changed or removed, email <a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and it will come down.</p>
        <p><a className="btn paperish button-md" href="/">Back to the table</a></p>
      </div>
    </main>
  );
}
