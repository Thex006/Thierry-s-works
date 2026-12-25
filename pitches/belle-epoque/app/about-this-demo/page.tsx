const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/", wiki = "https://commons.wikimedia.org/wiki/File:";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Belle Epoque Patisserie could look like. The company did not order or approve it.</p>
      <p>The shops, opening hours, phone numbers, the range and the allergens come from belleepoque.co.uk. We read them on 25 December 2026, so please check with the shop before you travel or order.</p>
      <p>The box is our idea. It opens your own email with the list in it. We don&rsquo;t receive it, and this page uses no cookies and stores nothing.</p>
      <p>The pastries, bread, dough and counter are 3D pictures and free photos, not the bakery&rsquo;s own products. The number of butter layers is that of a common way to fold croissant dough.</p>
      <p>The croissant, both cakes, the flour, the wooden table, the café and the field are 3D scans and photos from <a href="https://polyhaven.com">Poly Haven</a>, and the marble is from <a href="https://ambientcg.com">ambientCG</a>, all <a href={cc0}>CC0</a>. The field is not in France.</p>
      <p>The round loaf is <a href={`${wiki}Boule_de_campagne_01.jpg`}>Boule de campagne</a> by Zantastik, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, and our cropped copy may be used under the same licence. The tart is <a href={`${wiki}Fruit_Tart_from_La_Farine_on_College_Avenue.jpg`}>Fruit Tart from La Farine</a> by www.bluewaikiki.com, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, also cropped.</p>
      <p>If you work at Belle Epoque and would like something changed or this page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/"><span>Back to the page</span></a></p>
    </main>
  );
}
