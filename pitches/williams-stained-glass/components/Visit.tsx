import { EnvelopeSimple, MapPin } from "@phosphor-icons/react/dist/ssr";
import { BOX, mail, MAP, MAP2, NUM, NUM2, TEL, TEL2 } from "@/lib/house";

export default function Visit() {
  return (
    <section id="visit" className="part visit">
      <div className="head"><h2>Come in and hold it up to the light</h2><p className="lead">Walk in any time we’re open. If you call first, we make sure the right person is there for you.</p></div>
      <div className="shops">
        <div><h3>Pittsburgh</h3><p>1115 Castle Shannon Blvd<br />Pittsburgh, PA 15234</p><p>Monday to Friday, 9 to 4.<br />Evenings and Saturdays if we plan it.</p><a className="call" href={TEL}>{NUM}</a><a className="at" href={MAP} target="_blank" rel="noreferrer"><MapPin size={22} weight="fill" /> Show the way</a></div>
        <div><h3>Cumberland</h3><p>123 Baltimore Street<br />Cumberland, MD 21502</p><p>Thursday to Saturday.<br />Please call for the hours.</p><a className="call" href={TEL2}>{NUM2}</a><a className="at" href={MAP2} target="_blank" rel="noreferrer"><MapPin size={22} weight="fill" /> Show the way</a></div>
        <blockquote><p>“Many said it brought tears to their eyes.”</p><footer>Helen T., about our windows at Faith Lutheran Church</footer></blockquote>
      </div>
      <p className="acts"><a className="btn" href={mail("A question about stained glass")}>Write to us</a><a className="at" href={`mailto:${BOX}`}><EnvelopeSimple size={22} weight="fill" /> {BOX}</a></p>
      <p className="small">For a gift at Christmas, order by late September or early October. Good glass takes time.</p>
      <div className="foot"><p>Williams Stained Glass Studio · Member of the Stained Glass Association of America</p><p className="small">Unofficial demo by Kitebright Studio, a Punctum company. The studio did not order it. <a href="/about-this-demo">About this demo</a></p></div>
    </section>
  );
}
