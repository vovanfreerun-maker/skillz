import Image from "next/image";
import Hero from "../../components/Hero";
import Marquee from "../../components/Marquee";
import Faq from "../../components/Faq";
import Gallery from "../../components/Gallery";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../../components/Reveal";
import { item } from "../../components/variants";
import { CAMP, registration } from "../../content/camp";

export const metadata = {
  title: `SKILLZ CAMP ${CAMP.year} – parkourový tábor s Vovou`,
  description: `Letní parkourový tábor SKILLZ CAMP ${CAMP.year} s Vovou a SKILLZ týmem. AirTrack, trampolína, bazén, lezecká stěna, parkourové překážky. Pro začátečníky i pokročilé.`,
};

const BENEFITS = [
  ["Technika a bezpečnost", "Naučíš se efektivně trénovat, osvojíš si správnou techniku a zjistíš, jak bezpečně překonávat strach."],
  ["Nové triky", "Zlepšíš kontrolu nad vlastním tělem, posuneš své parkourové skilly na vyšší úroveň a osvojíš si spoustu nových triků."],
  ["Parta a zážitky", "Týmové výzvy, nová přátelství a zážitky, na které jen tak nezapomeneš. SKILLZ CAMP není jen o parkouru – je o lidech a odvaze."],
];

const FEATURES = [
  ["AirTrack", "Bezpečné učení saltů a nových triků"],
  ["Trampolína", "Vzdušné prvky a kontrola těla"],
  ["Bazén", "Skoky do vody a odpočinek"],
  ["Lezecká stěna", "Síla, odvaha a koordinace"],
  ["Parkourové překážky", "Technika, flow a jistota"],
  ["Hřiště s pískem", "Týmové hry a měkké dopady"],
];

function RegButton({ t, primary = true }) {
  const r = registration(t);
  return (
    <a href={r.href} className={`btn ${primary ? "btn-primary" : "btn-ghost"}`} {...(r.external ? { target: "_blank", rel: "noopener" } : {})}>
      {r.label} <span className="arrow">→</span>
    </a>
  );
}

export default function Camp() {
  const reg = registration();
  return (
    <>
      <Hero small img="/img/camp/hero.jpg" position="50% 30%" eyebrow="Letní parkourový tábor s Vovou" title="SKILLZ CAMP" accent={String(CAMP.year)}
        lead="Zažij léto plné pohybu, zábavy a nezapomenutelných zážitků s Vovou a SKILLZ týmem!">
        <span className={`status-pill status-${CAMP.status}`}><span className="dot" />{reg.badge}</span>
        <div className="hero-actions" style={{ marginTop: 18 }}>
          <a href="#turnusy" className="btn btn-primary">Turnusy a registrace <span className="arrow">→</span></a>
          <a href="#tym" className="btn btn-ghost">Tým</a>
          <a href="#galerie" className="btn btn-ghost">Galerie</a>
        </div>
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
              <p style={{ color: "var(--muted)" }}>Ať už s parkourem teprve začínáš, nebo chceš posunout své dovednosti na další level, naši zkušení trenéři v čele s Vovou ti pomůžou překonat vlastní limity, získat větší jistotu a užít si každý den naplno.</p>
            </Reveal>
          </div>
          <Reveal className="media" delay={0.15}>
            <Image src="/img/camp/airtrack.jpg" alt="Salto na AirTracku na SKILLZ CAMPU" fill sizes="(max-width: 900px) 100vw, 50vw" />
          </Reveal>
        </div>
        <div className="container">
          <Stagger className="benefits" gap={0.1}>
            {BENEFITS.map(([t, d], i) => (
              <MotionDiv key={t} variants={item} className="benefit">
                <span className="benefit-n">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Vybavení</span></Reveal>
          <SplitTitle className="display h2" text="Celý týden k dispozici" />
          <Stagger className="features" gap={0.06}>
            {FEATURES.map(([b, s]) => (
              <MotionDiv key={b} variants={item} className="feature"><b>{b}</b><span>{s}</span></MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" id="tym" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Tým</span></Reveal>
          <SplitTitle className="display h2" text="Parta, která parkourem žije" />
          <Reveal delay={0.1}>
            <p className="lead" style={{ marginTop: 24 }}>V čele s Vovou tě budou provázet zkušení atleti s dlouholetými zkušenostmi z tréninků, závodů i práce s dětmi.</p>
            <p style={{ color: "var(--muted)", maxWidth: 640 }}>Nebudeme spolu jen na tréninku. Potkáme se u bazénu, při večerním programu i během celého dne. Poradíme, namotivujeme, společně se zasmějeme a budeme ti fandit při každém novém triku.</p>
          </Reveal>
          <Stagger className="crew" gap={0.05}>
            {CAMP.team.map((p) => (
              <MotionDiv key={p.name} variants={item} className="crew-card">
                <div className="crew-photo">
                  <Image src={`/img/team/${p.photo}`} alt={`${p.name} – ${p.role}, SKILLZ CAMP`} fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 20vw" />
                </div>
                <div className="crew-body">
                  <b>{p.name}</b>
                  <span className={`crew-role ${/Host/.test(p.role) ? "guest" : ""}`}>{p.role}</span>
                </div>
              </MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" id="turnusy" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Turnusy {CAMP.year}</span></Reveal>
          <SplitTitle className="display h2" text="Vyber si svůj termín" />
          {CAMP.status === "soon" && (
            <Reveal><p className="lead" style={{ marginTop: 20 }}>Termíny a ceny na rok {CAMP.year} právě chystáme. Napište nám a dáme vám vědět jako prvním, jakmile spustíme registraci.</p></Reveal>
          )}
          <Stagger className="pricing" gap={0.12}>
            {CAMP.turnusy.map((t) => (
              <MotionDiv key={t.name} variants={item} className="price-card">
                <span className="price-age">{t.age}</span>
                <div className="price-name">{t.name}</div>
                <div className="price-dates">{t.dates || "Termín upřesníme"}</div>
                <div className="price">{t.price || <span className="tba">Cenu upřesníme</span>} {t.price && <small>/ týden</small>}</div>
                <RegButton t={t} />
              </MotionDiv>
            ))}
          </Stagger>
          <Reveal><p style={{ color: "var(--muted)", marginTop: 24 }}>Na účast lze u většiny zdravotních pojišťoven čerpat příspěvek – potvrzení o účasti zašleme e-mailem po skončení campu.</p></Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Ubytování</span></Reveal>
          <SplitTitle className="display h2" text="Kde budeme bydlet" />
          <Gallery images={CAMP.stay} alt="Ubytování" />
        </div>
      </section>

      <section className="section" id="galerie" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Galerie</span></Reveal>
          <SplitTitle className="display h2" text="Zažij atmosféru SKILLZ campu" />
          <Gallery images={CAMP.gallery} alt="SKILLZ CAMP" />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">FAQ</span></Reveal>
          <SplitTitle className="display h2" text="Často kladené otázky" />
          <Faq items={CAMP.faq} />
          <Reveal className="cta" style={{ marginTop: 80 }}>
            <h2 className="display h2">SKILLZ CAMP <span className="grad">{CAMP.year}</span></h2>
            <p className="lead">Nevíte, jestli je camp pro vaše dítě vhodný? Ozvěte se – rádi poradíme.</p>
            <div className="hero-actions"><RegButton /></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
