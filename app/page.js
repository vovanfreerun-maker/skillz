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
  { for: "Pro děti", title: "Parkour bez strachu", text: "Camp a akce pro začátečníky i pokročilé. Bezpečně, s partou a s Vovou.", links: [["SKILLZ Camp", "/camp"], ["Akce", "/akce"]] },
  { for: "Pro dospělé", title: "Motivace k pohybu", text: "Videa a výzvy, které ukazují, že na zlepšování není nikdy pozdě.", links: [["YouTube", "http://youtube.com/sonicvova"], ["Instagram", "https://www.instagram.com/sonicvova/"]] },
  { for: "Pro organizátory", title: "Show na vaši akci", text: "Festivaly, školy, firemní večírky a městské slavnosti. Show i workshop na míru.", links: [["Show", "/show"]] },
];

const CARDS = [
  { href: "/camp", tag: "Letní tábor", title: "SKILLZ Camp", text: "Týden parkouru, bazénu, AirTracku a nových přátel. Pro začátečníky i pokročilé.", cta: "Turnusy a ceny", img: "/img/g15.jpg", wide: true },
  { href: "/akce", tag: "Workshopy a přespávačky", title: "Akce", text: "Přijď si s Vovou zaskákat, zažít skvělou atmosféru a posunout své triky na další level.", cta: "Nejbližší akce", img: "/img/ev-praha.jpg" },
  { href: "/show", tag: "Pro organizátory", title: "Show", text: "Akrobatické skoky na světové úrovni pro festivaly, školy i firemní akce.", cta: "Poptat show", img: "/img/show6.jpg" },
  { href: `mailto:${EMAIL}?subject=Osobní setkání`, tag: "Oslava nebo trénink", title: "Osobní setkání", text: "Oslava narozenin nebo individuální trénink s Vovou.", cta: "Napsat", img: "/img/card-setkani.jpg" },
  { href: SHOP, tag: "Oblečení", title: "SKILLZ Merch", text: "Značka postavená na myšlence neustálého zlepšování.", cta: "Do shopu", img: "/img/card-merch.jpg" },
];

export default function Home() {
  return (
    <>
      <Hero img="/img/show-main.jpg" position="50% 30%" eyebrow="Parkourista · YouTuber · Zakladatel SKILLZ" title="YouTuber" accent="Vova"
        lead="Na YouTube mě znáte z videí pro děti a mým životem je parkour – skáču, trénuju a inspiruji děti, teenagery i dospělé, aby byli každý den lepší verzí sebe sama.">
        <Link href="/camp" className="btn btn-primary">SKILLZ Camp <span className="arrow">→</span></Link>
        <Link href="/akce" className="btn btn-ghost">Akce</Link>
        <Link href="/show" className="btn btn-ghost">Show</Link>
        <a href="http://youtube.com/sonicvova" target="_blank" rel="noopener" className="btn btn-ghost">Videa na YouTube ↗</a>
      </Hero>

      <Marquee items={["YouTube", "Camp", "Akce", "Přespávačky", "Show", "SKILLZ"]} />

      <section className="section">
        <div className="glow" style={{ right: -200, top: 40 }} />
        <div className="container">
          <Reveal><span className="eyebrow">Moje poslání</span></Reveal>
          <SplitTitle as="h2" className="mission-quote" text="Každý den buď lepší verzí sebe sama" />
          <Reveal delay={0.1}><p className="lead" style={{ marginTop: 28 }}>Parkour a akrobacie jsou mou hlavní vášní i způsobem, jakým se vyjadřuji. Jde o všestranný sport, který rozvíjí sílu, koordinaci, rychlost reakcí i schopnost mozku osvojovat si nové dovednosti. Především ale učí systematicky pracovat na sobě a být každý den lepší verzí sebe sama. Tuto myšlenku předávám dětem, teenagerům i dospělým – ve videích na YouTube, na SKILLZ CAMPU, akcích i během show.</p></Reveal>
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
            <SplitTitle className="display h2" text="Víc než YouTuber" />
            <Reveal delay={0.1}>
              <p className="lead" style={{ marginTop: 24 }}>Od dětství mě fascinuje, kam až může člověk posunout své tělo i mysl, když na sobě pracuje. Z této zvědavosti se stal můj životní styl – a dnes ji předávám dál.</p>
              <p style={{ color: "var(--muted)" }}>Na YouTube točím zábavná videa pro děti. A kdo se chce potkat naživo, může přijít na moje akce – na letní SKILLZ CAMP, workshopy a přespávačky nebo na show. Tam spolu skáčeme, trénujeme a zkoušíme nové triky.</p>
              <p style={{ color: "var(--muted)" }}>Za ty roky jsem skákal na soutěžích po celém světě, objevil se v televizi i ve filmech jako kaskadér a napsal vlastní knihu. Dnes svou energii dávám hlavně do toho, co mě baví nejvíc – do práce s dětmi a do vlastní značky SKILLZ. Skillz znamená dovednosti a ty můžeme zlepšovat každý den.</p>
            </Reveal>
            <Stagger className="stats">
              {[["YouTube", "videa pro děti"], ["Parkour", "camp, akce, show"], ["SKILLZ", "vlastní značka a merch"]].map(([b, t]) => (
                <MotionDiv key={b} variants={item} className="stat"><b>{b}</b><span>{t}</span></MotionDiv>
              ))}
            </Stagger>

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
