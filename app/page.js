import Image from "next/image";
import Link from "next/link";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../components/Reveal";
import { item } from "../components/variants";
import { EMAIL, SHOP, SOCIALS } from "../components/data";

const CARDS = [
  { href: "/camp", tag: "Léto", title: "SKILLZ Camp", text: "Týden parkouru, bazénu, AirTracku a nových přátel. Tábor pro začátečníky i pokročilé.", img: "/img/g15.jpg", wide: true },
  { href: "/akce", tag: "Celý rok", title: "Workshopy a přespávačky", text: "Přijď si s Vovou zaskákat a posunout své triky na další level.", img: "/img/ev-praha.jpg" },
  { href: "/show", tag: "Pro vaši akci", title: "Parkour show", text: "Akrobatické skoky na světové úrovni pro festivaly, školy i firemní akce.", img: "/img/show6.jpg" },
  { href: `mailto:${EMAIL}?subject=Osobní setkání`, tag: "Oslava nebo trénink", title: "Osobní setkání", text: "Oslava narozenin nebo individuální trénink s Vovou.", img: "/img/card-setkani.jpg", ext: true },
  { href: SHOP, tag: "Oblečení", title: "SKILLZ Merch", text: "Značka postavená na myšlence neustálého zlepšování.", img: "/img/card-merch.jpg", ext: true },
];

export default function Home() {
  return (
    <>
      <Hero img="/img/show-main.jpg" position="50% 30%" eyebrow="Parkourista · YouTuber · Kaskadér" title="Vova" accent="Skillz"
        lead="Parkour tábory, workshopy a show. Přivádím mladou generaci k pohybu – a k tomu, aby byla každý den lepší verzí sebe sama.">
        <Link href="/camp" className="btn btn-primary">SKILLZ Camp <span className="arrow">→</span></Link>
        <Link href="/akce" className="btn btn-ghost">Nadcházející akce</Link>
      </Hero>

      <Marquee items={["Parkour", "Tábory", "Show", "Workshopy", "Přespávačky", "SKILLZ"]} />

      <section className="section">
        <div className="glow" style={{ left: -200, top: 100 }} />
        <div className="container split">
          <Reveal className="media tall">
            <Image src="/img/team1.jpg" alt="Vova" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectPosition: "50% 20%" }} />
          </Reveal>
          <div>
            <Reveal><span className="eyebrow">O mně</span></Reveal>
            <SplitTitle className="display h2" text="Život v pohybu" />
            <Reveal delay={0.1}>
              <p className="lead" style={{ marginTop: 24 }}>Od dětství jsem vášnivě spojen s pohybem – parkour a akrobacie se staly nedílnou součástí mého života. Neustále překonávám své hranice a inspiruji ostatní, aby se odvážili udělat totéž.</p>
              <p style={{ color: "var(--muted)" }}>Jako skokan se občas účastním světových soutěží, objevuji se v televizi a příležitostně působím jako kaskadér ve filmech a seriálech. Jsem také zakladatelem značky oblečení SKILLZ – „skillz“ totiž znamená dovednosti, něco, co můžeme každý den zdokonalovat.</p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="quote">„Každý den buď lepší verzí sebe sama.“</div>
            </Reveal>
            <Stagger className="stats">
              {[["YouTube", "videa"], ["TV", "& film"], ["SKILLZ", "značka"]].map(([b, s]) => (
                <MotionDiv key={b} variants={item} className="stat"><b>{b}</b><span>{s}</span></MotionDiv>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Co dělám</span></Reveal>
          <SplitTitle className="display h2" text="Vyber si svůj level" />
          <Stagger className="cards" gap={0.1}>
            {CARDS.map((c) => {
              const Comp = c.ext ? "a" : Link;
              return (
                <MotionDiv key={c.title} variants={item} className={`card ${c.wide ? "wide" : ""}`} style={c.wide ? undefined : undefined}>
                  <Comp href={c.href} {...(c.ext && c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} style={{ position: "absolute", inset: 0, zIndex: 1 }} aria-label={c.title} />
                  <Image src={c.img} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
                  <span className="card-go">↗</span>
                  <div className="card-body">
                    <div className="card-tag">{c.tag}</div>
                    <div className="card-title">{c.title}</div>
                    <div className="card-text">{c.text}</div>
                  </div>
                </MotionDiv>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Sleduj mě</span></Reveal>
          <SplitTitle className="display h2" text="Online každý den" />
          <Stagger className="socials">
            {SOCIALS.map((s) => (
              <MotionDiv key={s.name} variants={item}>
                <a className="social" href={s.href} target="_blank" rel="noopener">
                  <div><b>{s.name}</b><span>{s.handle}</span></div>
                  <span style={{ fontSize: 26 }}>↗</span>
                </a>
              </MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="cta">
            <span className="eyebrow">Spolupráce</span>
            <h2 className="display h2">Máte akci? <span className="grad">Ozvěte se.</span></h2>
            <p className="lead">Show, workshop, reklamní spolupráce nebo oslava narozenin – napište mi a domluvíme se.</p>
            <div className="hero-actions">
              <a href={`mailto:${EMAIL}`} className="btn btn-primary">Napsat e-mail <span className="arrow">→</span></a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
