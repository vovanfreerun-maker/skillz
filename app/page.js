import Image from "next/image";
import Link from "next/link";
import Hero from "../components/Hero";
import ServiceCard from "../components/ServiceCard";
import Marquee from "../components/Marquee";
import { Reveal, SplitTitle, Stagger, MotionDiv } from "../components/Reveal";
import { item } from "../components/variants";
import { EMAIL, SHOP, SOCIALS } from "../components/data";

// video: přidej soubory do public/video a doplň např. video: { mp4: "/video/camp.mp4" }
const AUDIENCES = [
  { for: "Pro děti", title: "Parkour bez strachu", text: "Tábory a tréninky pro začátečníky i pokročilé. Bezpečně, s partou a s Vovou.", links: [["Letní tábor", "/tabor"], ["Tréninky", "/treninky"]] },
  { for: "Pro dospělé", title: "Motivace k pohybu", text: "Videa a výzvy, které ukazují, že na zlepšování není nikdy pozdě.", links: [["YouTube", "http://youtube.com/sonicvova"], ["Instagram", "https://www.instagram.com/sonicvova/"]] },
  { for: "Pro organizátory", title: "Vystoupení na vaši akci", text: "Festivaly, školy, firemní večírky a městské slavnosti. Vystoupení i trénink pro návštěvníky na míru.", links: [["Vystoupení", "/vystoupeni"]] },
];

const CARDS = [
  { href: "/tabor", tag: "SKILLZ CAMP · léto", title: "Letní tábor", text: "Týden parkouru, bazénu, AirTracku a nových přátel. Pro začátečníky i pokročilé.", cta: "Turnusy a ceny", img: "/img/g15.jpg", wide: true },
  { href: "/treninky", tag: "Celý rok", title: "Tréninky a přespávačky", text: "Přijď si s Vovou zaskákat a posunout své triky na další level.", cta: "Nejbližší akce", img: "/img/ev-praha.jpg" },
  { href: "/vystoupeni", tag: "Pro organizátory", title: "Vystoupení", text: "Akrobatické skoky na světové úrovni pro festivaly, školy i firemní akce.", cta: "Poptat vystoupení", img: "/img/show6.jpg" },
  { href: `mailto:${EMAIL}?subject=Osobní setkání`, tag: "Oslava nebo trénink", title: "Osobní setkání", text: "Oslava narozenin nebo individuální trénink s Vovou.", cta: "Napsat", img: "/img/card-setkani.jpg" },
  { href: SHOP, tag: "Oblečení", title: "SKILLZ Merch", text: "Značka postavená na myšlence neustálého zlepšování.", cta: "Do shopu", img: "/img/card-merch.jpg" },
];

export default function Home() {
  return (
    <>
      <Hero img="/img/show-main.jpg" position="50% 30%" eyebrow="Parkourista · YouTuber · Kaskadér" title="YouTuber" accent="Vova"
        lead="Inspiruji děti, teenagery i dospělé, aby se nebáli překonávat své limity a byli každý den lepší verzí sebe sama.">
        <Link href="/tabor" className="btn btn-primary">Letní tábor <span className="arrow">→</span></Link>
        <Link href="/treninky" className="btn btn-ghost">Tréninky a přespávačky</Link>
        <Link href="/vystoupeni" className="btn btn-ghost">Vystoupení</Link>
        <a href="http://youtube.com/sonicvova" target="_blank" rel="noopener" className="btn btn-ghost">Videa na YouTube ↗</a>
      </Hero>

      <Marquee items={["YouTube", "Letní tábory", "Tréninky", "Přespávačky", "Vystoupení", "SKILLZ"]} />

      <section className="section">
        <div className="glow" style={{ right: -200, top: 40 }} />
        <div className="container">
          <Reveal><span className="eyebrow">Moje poslání</span></Reveal>
          <SplitTitle as="h2" className="mission-quote" text="Každý den buď lepší verzí sebe sama" />
          <Reveal delay={0.1}><p className="lead" style={{ marginTop: 28 }}>Parkour mě naučil, že každý strach jde překonat krok po kroku. Tohle předávám dětem, teenagerům i dospělým – ve videích na YouTube, na táborech, trénincích i při vystoupeních.</p></Reveal>
          <Stagger className="audiences" gap={0.1}>
            {AUDIENCES.map((a) => (
              <MotionDiv key={a.title} variants={item} className="aud">
                <div className="aud-for">{a.for}</div>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
                <div className="links">{a.links.map(([l, h]) => (h.startsWith("http") ? <a key={l} className="chip" href={h} target="_blank" rel="noopener">{l} ↗</a> : <Link key={l} className="chip" href={h}>{l}</Link>))}</div>
              </MotionDiv>
            ))}
          </Stagger>
        </div>
      </section>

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

          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><span className="eyebrow">Co dělám</span></Reveal>
          <SplitTitle className="display h2" text="Co pro vás dělám" />
          <Stagger className="cards" gap={0.1}>
            {CARDS.map((c) => <ServiceCard key={c.title} c={c} />)}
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
            <p className="lead">Vystoupení, trénink, reklamní spolupráce nebo oslava narozenin – napište mi a domluvíme se.</p>
            <div className="hero-actions">
              <a href={`mailto:${EMAIL}`} className="btn btn-primary">Napsat e-mail <span className="arrow">→</span></a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
