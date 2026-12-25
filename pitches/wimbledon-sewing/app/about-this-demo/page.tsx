const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string][] = [["old_hall", "Old Hall (the hall)"], ["denim_fabric", "Denim Fabric"], ["denim_fabric_03", "Denim Fabric 03"], ["crepe_georgette", "Crepe Georgette"], ["stretch_poplin", "Stretch Poplin"], ["cotton_jersey", "Cotton Jersey"], ["fabric_leather_02", "Fabric Leather 02"], ["caban", "Caban"], ["velour_velvet", "Velour Velvet"], ["hessian_230", "Hessian 230"], ["quatrefoil_jacquard_fabric", "Quatrefoil Jacquard"], ["gingham_check", "Gingham Check"], ["wool_boucle", "Wool Boucle"], ["waffle_pique_cotton", "Waffle Pique Cotton"], ["scuba_suede", "Scuba Suede"], ["rough_linen", "Rough Linen"]];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Wimbledon Sewing Machine Co Ltd could look like. The company did not order it or approve it.</p>
      <p>The addresses, phone numbers, email addresses, brands and opening dates come from the company&apos;s own public website, craftysewer.com. The museum facts also come from <a href="https://www.timeout.com/london/museums/london-sewing-machine-museum">Time Out</a> and <a href="https://www.londonxlondon.com/sewing-machine-museum-london/">London x London</a>. We read them on 25 December 2026, and they may have changed since. Ring before you make a special trip.</p>
      <p>The hall and the machines in it are not the real museum. With the company&apos;s own photos, this page could show the real one. The needle advice is a common starting point, not advice from the shop.</p>
      <p>The page uses no cookies and stores nothing. The buttons only open your own email, phone or map.</p>
      <p>The sewing machine is based on <a href="https://sketchfab.com/3d-models/singer-15-old-sewing-machine-65e18a7f558c42b28cf090858071b744">Singer 15, Old Sewing Machine</a> by Sebastian Kansik (Pepego), used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We changed its colours, made its parts move and added the cloth, the thread and the stitches.</p>
      <p>The hall and the cloth are free photographs and scans from Poly Haven, <a href={free}>CC0</a>:</p>
      <ul>{works.map(([id, name]) => <li key={id}><a href={`https://polyhaven.com/a/${id}`}>{name}</a></li>)}</ul>
      <p>If you work at Wimbledon Sewing Machine Co and would like something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/">Back to the machine</a></p>
    </main>
  );
}
