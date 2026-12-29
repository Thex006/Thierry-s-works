import { EnvelopeSimple, MapPin } from "@phosphor-icons/react/dist/ssr";
import { BOX, mail, MAP, NUM, TEL, TOWNS } from "@/lib/house";
import Star from "./Star";

export default function Owners() {
  return (
    <section id="owners" className="part owners">
      <div className="head"><h2>You get an owner, not a salesman</h2><p className="lead">We are a family business in its third generation, and nobody here works on commission. The owner who gives you the price is the one who watches over your roof.</p></div>
      <blockquote><p>“Rich Cosmos was extremely helpful with impeccable attention to detail.”</p><footer>A. &amp; T. S., Palo Alto</footer></blockquote>
      <div className="call">
        <a className="phone" href={TEL}>{NUM}</a>
        <p className="acts"><a className="btn" href={mail("A free look at our roof", "Hi,\n\nCould one of the owners come and look at our roof?\n\nAddress:\n\nWhat kind of roof it has now, and how old it is:\n\nWhat worries us:\n\nBest days and times:\n\nThank you")}>Write about your roof</a><a className="at" href={`mailto:${BOX}`}><EnvelopeSimple size={22} weight="bold" /> {BOX}</a><a className="at" href={MAP} target="_blank" rel="noreferrer"><MapPin size={22} weight="bold" /> 2541 Leghorn St, Suite 7, Mountain View, CA 94043</a></p>
      </div>
      <div className="towns"><h3>We drive out to</h3><ul>{TOWNS.map((t) => <li key={t}><Star />{t}</li>)}</ul></div>
      <div className="foot"><p>Cosmos Roofing, Inc. · California license 785441 (C39) · Diamond Certified five years in a row · BBB A+</p><p className="small">Unofficial demo by Kitebright Studio, a Punctum company. Cosmos Roofing did not order it. <a href="/about-this-demo">About this demo</a></p></div>
    </section>
  );
}
