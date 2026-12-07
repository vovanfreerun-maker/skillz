import paras from "../podminky-text.json";
import { Reveal } from "../../components/Reveal";

export const metadata = { title: "Zpracování osobních údajů" };

const isHeading = (p) => p.length < 70 && !/[.;:]$/.test(p);

export default function Podminky() {
  return (
    <section className="section" style={{ paddingTop: 160 }}>
      <div className="container">
        <Reveal><span className="eyebrow">Podmínky</span></Reveal>
        <Reveal><h1 className="display h2">Zpracování osobních údajů</h1></Reveal>
        <div className="prose" style={{ marginTop: 40 }}>
          {paras.slice(1).map((p, i) => (isHeading(p) ? <h3 key={i}>{p}</h3> : <p key={i}>{p}</p>))}
        </div>
      </div>
    </section>
  );
}
