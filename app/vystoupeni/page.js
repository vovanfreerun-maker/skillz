import Image from "next/image";
import Hero from "../../components/Hero";
import Gallery from "../../components/Gallery";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../../components/Reveal";
import { item } from "../../components/variants";
import { SHOW_GALLERY, EMAIL } from "../../components/data";

export const metadata = { title: "Vystoupení", description: "Akrobatické a parkourové vystoupení pro festivaly, firemní večírky, školy a městské slavnosti." };

const FOR = [["🎪", "Festivaly", "Velká pódia i venkovní akce"], ["🏢", "Firemní večírky", "Wow efekt pro vaše hosty"], ["🏫", "Školy", "Motivace k pohybu pro děti"], ["🏙️", "Městské slavnosti", "Show pro celé rodiny"]];

export default function Vystoupeni() {
  return (
    <>
      <Hero small img="/img/show6.jpg" position="50% 40%" eyebrow="Pro festivaly, školy a firmy" title="Parkourová" accent="vystoupení"
        lead="Akrobatické a parkourové vystoupení, které promění vaši akci v nezapomenutelný zážitek.">
        <a href={`mailto:${EMAIL}?subject=Vystoupení`} className="btn btn-primary">Poptat vystoupení <span className="arrow">→</span></a>
      </Hero>
      <section className="section">
        <div className="container split">
          <Reveal className="media"><Image src="/img/show-main.jpg" alt="Parkourové vystoupení" fill sizes="(max-width: 900px) 100vw, 50vw" /></Reveal>
          <div>
            <Reveal><span className="eyebrow">Co dostanete</span></Reveal>
            <SplitTitle className="display h2" text="Skoky na světové úrovni" />
            <Reveal delay={0.1}>
              <p className="lead" style={{ marginTop: 24 }}>Akrobatické skoky na světové úrovni a interakce s publikem zaujmou děti i dospělé.</p>
              <p style={{ color: "var(--muted)" }}>Vystoupení dokážeme přizpůsobit menším akcím i velkým festivalům, firemním večírkům, školám nebo městským slavnostem. Součástí může být také workshop, kde si návštěvníci pod vedením zkušených atletů mohou vyzkoušet různé triky.</p>
            </Reveal>
          </div>
        </div>
        <div className="container">
          <Stagger className="features" gap={0.06}>
            {FOR.map(([ic, b, s]) => <MotionDiv key={b} variants={item} className="feature"><div className="ic">{ic}</div><b>{b}</b><span>{s}</span></MotionDiv>)}
          </Stagger>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Galerie</span></Reveal>
          <SplitTitle className="display h2" text="Z našich vystoupení" />
          <Gallery images={SHOW_GALLERY} alt="Parkourové vystoupení" />
          <Reveal className="cta" style={{ marginTop: 100 }}>
            <h2 className="display h2">Chcete vystoupení <span className="grad">na své akci?</span></h2>
            <p className="lead">Napište termín, místo a typ akce – připravíme vystoupení na míru.</p>
            <div className="hero-actions"><a href={`mailto:${EMAIL}?subject=Vystoupení`} className="btn btn-primary">Kontaktovat <span className="arrow">→</span></a></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
