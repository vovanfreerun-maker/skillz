import Image from "next/image";
import Hero from "../../components/Hero";
import Marquee from "../../components/Marquee";
import Faq from "../../components/Faq";
import Gallery from "../../components/Gallery";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../../components/Reveal";
import { item } from "../../components/variants";
import { TURNUSY, FAQ, CAMP_GALLERY, STAY_GALLERY, EMAIL } from "../../components/data";

export const metadata = { title: "SKILLZ CAMP – parkourový tábor s Vovou", description: "Letní parkourový tábor s Vovou a SKILLZ týmem. AirTrack, trampolína, bazén, lezecká stěna, parkourové překážky." };

const FEATURES = [
  ["🤸", "AirTrack", "Bezpečné učení saltů a nových triků"],
  ["🦘", "Trampolína", "Vzdušné prvky a kontrola těla"],
  ["🏊", "Bazén", "Skoky do vody a odpočinek"],
  ["🧗", "Lezecká stěna", "Síla, odvaha a koordinace"],
  ["🧱", "Parkourové překážky", "Technika, flow a jistota"],
  ["🏖️", "Hřiště s pískem", "Týmové hry a měkké dopady"],
];

export default function Camp() {
  return (
    <>
      <Hero small img="/img/g15.jpg" position="50% 40%" eyebrow="Letní parkourový tábor" title="SKILLZ" accent="Camp"
        lead="Zažij léto plné pohybu, zábavy a nezapomenutelných zážitků s Vovou a SKILLZ týmem!">
        <a href="#turnusy" className="btn btn-primary">Turnusy a ceny <span className="arrow">→</span></a>
        <a href="#galerie" className="btn btn-ghost">Galerie</a>
      </Hero>

      <Marquee items={["Parkour", "Workshopy", "Týmové hry", "Skoky do vody", "Natáčení videí", "Opékání"]} />

      <section className="section">
        <div className="glow" style={{ right: -200, top: 0 }} />
        <div className="container split">
          <div>
            <Reveal><span className="eyebrow">Program</span></Reveal>
            <SplitTitle className="display h2" text="Týden, na který nezapomeneš" />
            <Reveal delay={0.1}>
              <p className="lead" style={{ marginTop: 24 }}>Čeká tě nabitý program plný parkouru, workshopů, týmových her, skoků do vody, natáčení videí i večerního opékání.</p>
              <p style={{ color: "var(--muted)" }}>Ať už s parkourem teprve začínáš, nebo chceš posunout své dovednosti na další level, naši zkušení trenéři v čele s Vovou ti pomůžou překonat vlastní limity, získat větší jistotu a užít si každý den naplno. Naučíš se efektivně trénovat, osvojíš si správnou techniku a zjistíš, jak bezpečně překonávat strach.</p>
              <p style={{ color: "var(--muted)" }}>SKILLZ CAMP totiž není jen o parkouru. Je o lidech, odvaze, překonávání sebe sama a létě, které si budeš pamatovat ještě dlouho.</p>
            </Reveal>
          </div>
          <Reveal className="media tall" delay={0.15}>
            <Image src="/img/camp-hero.jpg" alt="SKILLZ Camp" fill sizes="(max-width: 900px) 100vw, 50vw" />
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Vybavení</span></Reveal>
          <SplitTitle className="display h2" text="Celý týden k dispozici" />
          <Stagger className="features" gap={0.06}>
            {FEATURES.map(([ic, b, s]) => (
              <MotionDiv key={b} variants={item} className="feature"><div className="ic">{ic}</div><b>{b}</b><span>{s}</span></MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" id="turnusy" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Turnusy</span></Reveal>
          <SplitTitle className="display h2" text="Vyber si svůj termín" />
          <Stagger className="pricing" gap={0.12}>
            {TURNUSY.map((t) => (
              <MotionDiv key={t.name} variants={item} className="price-card">
                <span className="price-age">{t.age}</span>
                <div className="price-name">{t.name}</div>
                <div className="price-dates">{t.dates}</div>
                <div className="price">{t.price} <small>/ týden</small></div>
                <a href={t.href} className="btn btn-primary" target="_blank" rel="noopener">Rezervovat <span className="arrow">→</span></a>
              </MotionDiv>
            ))}
          </Stagger>
          <Reveal><p style={{ color: "var(--muted)", marginTop: 24 }}>Na účast lze u většiny zdravotních pojišťoven čerpat příspěvek – potvrzení o účasti zašleme e-mailem po skončení campu.</p></Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Tým</span></Reveal>
          <SplitTitle className="display h2" text="Trenéři, kteří parkourem žijí" />
          <Reveal delay={0.1}>
            <p className="lead" style={{ marginTop: 24 }}>V čele s Vovou tě budou provázet zkušení atleti s dlouholetými zkušenostmi z tréninků, závodů i práce s dětmi. Potkáme se u bazénu, při večerním programu i během celého dne – a budeme ti fandit při každém novém triku.</p>
          </Reveal>
          <Stagger className="team" gap={0.08}>
            {["team1", "team2", "team3", "team4"].map((t) => (
              <MotionDiv key={t} variants={item} className="media">
                <Image src={`/img/${t}.jpg`} alt="Trenér SKILLZ CAMPU" fill sizes="(max-width: 820px) 50vw, 25vw" style={{ objectPosition: "50% 20%" }} />
              </MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Ubytování</span></Reveal>
          <SplitTitle className="display h2" text="Kde budeme bydlet" />
          <Gallery images={STAY_GALLERY} alt="Ubytování" />
        </div>
      </section>

      <section className="section" id="galerie" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Galerie</span></Reveal>
          <SplitTitle className="display h2" text="Zažij atmosféru SKILLZ campu" />
          <Gallery images={CAMP_GALLERY} alt="SKILLZ Camp" />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">FAQ</span></Reveal>
          <SplitTitle className="display h2" text="Často kladené otázky" />
          <Faq items={FAQ} />
          <Reveal className="cta" style={{ marginTop: 80 }}>
            <h2 className="display h2">Máš další <span className="grad">otázku?</span></h2>
            <p className="lead">Nevíte, jestli je camp pro vaše dítě vhodný? Ozvěte se – rádi poradíme.</p>
            <div className="hero-actions"><a href={`mailto:${EMAIL}?subject=SKILLZ CAMP`} className="btn btn-primary">Napsat e-mail <span className="arrow">→</span></a></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
