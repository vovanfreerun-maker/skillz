import Image from "next/image";
import Hero from "../../components/Hero";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../../components/Reveal";
import { item } from "../../components/variants";
import { AKCE, EMAIL } from "../../components/data";

export const metadata = { title: "Tréninky a přespávačky", description: "Parkourové tréninky a přespávačky s Vovou. Přijď si zaskákat a posunout své triky na další level." };

export default function Treninky() {
  return (
    <>
      <Hero small img="/img/akce-hero.jpg" position="50% 35%" eyebrow="Tréninky a přespávačky" title="Tréninky" accent="s Vovou"
        lead="Přijď si s Vovou zaskákat, zažít skvělou atmosféru a posunout své triky na další level." />
      <section className="section">
        <div className="container">
          <Reveal><span className="eyebrow">Kalendář</span></Reveal>
          <SplitTitle className="display h2" text="Nadcházející akce" />
          <Stagger className="events" gap={0.1}>
            {AKCE.map((a) => (
              <MotionDiv key={a.title + a.date} variants={item} className="event">
                <div className="event-date"><span>{a.day}</span><b>{a.date}</b></div>
                <div className="event-img"><Image src={a.img} alt={a.title} fill sizes="240px" style={{ objectFit: a.contain ? "contain" : "cover" }} /></div>
                <div><div className="event-title">{a.title}</div><div className="event-place">📍 {a.place}</div></div>
                <a href={a.href} target="_blank" rel="noopener" className="btn btn-primary">Registrovat <span className="arrow">→</span></a>
              </MotionDiv>
            ))}
          </Stagger>
          <Reveal className="cta" style={{ marginTop: 100 }}>
            <h2 className="display h2">Trénink <span className="grad">u vás?</span></h2>
            <p className="lead">Chcete parkourový trénink nebo přespávačku ve vašem městě, škole či hale? Napište mi.</p>
            <div className="hero-actions"><a href={`mailto:${EMAIL}?subject=Trénink`} className="btn btn-primary">Domluvit trénink <span className="arrow">→</span></a></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
