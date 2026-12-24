"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue,
  useVelocity, useAnimationFrame, useMotionValueEvent, useInView,
} from "motion/react";

const ease = [0.2, 0.8, 0.2, 1];
const thumb = (src, w = 640) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/* Štítek s číslem ukázky – ať se dá říct „chci 02 a 05“ */
function Tag({ n, title, text }) {
  return (
    <div className="lab-tag">
      <span className="lab-n">{n}</span>
      <div><strong>{title}</strong><span>{text}</span></div>
    </div>
  );
}

/* 01 – Intro: kruhové odhalení fotky, písmena vyjedou, vrstvy reagují na myš */
function IntroHero() {
  const ref = useRef(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 });
  const imgX = useTransform(sx, (v) => v * -40), imgY = useTransform(sy, (v) => v * -40);
  const txtX = useTransform(sx, (v) => v * 24), txtY = useTransform(sy, (v) => v * 24);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1.3]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <section ref={ref} className="lab-intro" onPointerMove={onMove}>
      <motion.div className="lab-fill" initial={{ clipPath: "circle(0% at 50% 55%)" }}
        animate={{ clipPath: "circle(85% at 50% 55%)" }} transition={{ duration: 1.6, ease: [0.7, 0, 0.2, 1], delay: 0.2 }}>
        <motion.div className="lab-fill lab-bleed" style={{ x: imgX, y: imgY, scale }}>
          <Image src="/img/camp/hero.jpg" alt="" fill priority sizes="100vw" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
        </motion.div>
      </motion.div>
      <div className="lab-intro-shade" />
      <motion.div className="lab-intro-text container" style={{ x: txtX, y: txtY, opacity: fade }}>
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.8 }}>
          YouTuber · Parkour · SKILLZ
        </motion.p>
        <h1 className="display lab-giant" aria-label="YouTuber Vova">
          {"VOVA".split("").map((l, i) => (
            <span className="lab-mask" key={i}>
              <motion.span initial={{ y: "110%", rotate: 14 }} animate={{ y: "0%", rotate: 0 }}
                transition={{ delay: 0.9 + i * 0.09, duration: 1, ease }}>{l}</motion.span>
            </span>
          ))}
        </h1>
      </motion.div>
      <Tag n="01" title="Intro" text="Fotka se odhalí kruhem, písmena vyskočí, vrstvy se hýbou s myší" />
      <motion.div className="lab-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>Scrolluj ↓</motion.div>
    </section>
  );
}

/* 02 – Zoom do písma: fotka je vidět skrz SKILLZ, scroll „proletí“ písmenem */
function TextZoom() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, (v) => Math.pow(40, Math.min(Math.max(v - 0.12, 0) / 0.6, 1)));
  const overlay = useTransform(p, [0.55, 0.72], [1, 0]);
  const imgScale = useTransform(p, [0, 1], [1.3, 1]);
  const titleO = useTransform(p, [0.75, 0.9], [0, 1]);
  const titleY = useTransform(p, [0.75, 0.9], [50, 0]);
  return (
    <section ref={ref} className="lab-zoom">
      <div className="lab-sticky">
        <motion.div className="lab-fill" style={{ scale: imgScale }}>
          <Image src="/img/camp/flip-hill.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        </motion.div>
        <motion.div className="lab-zoom-mask" style={{ opacity: overlay }}>
          <motion.span className="display" style={{ scale }}>SKILLZ</motion.span>
        </motion.div>
        <motion.div className="lab-zoom-shade" style={{ opacity: titleO }} />
        <motion.div className="lab-zoom-title container" style={{ opacity: titleO, y: titleY }}>
          <h2 className="display h2">Tady začíná<br /><span className="grad">tvůj level up</span></h2>
        </motion.div>
        <Tag n="02" title="Zoom do písma" text="Fotka je vidět skrz nápis, scrollem proletíš dovnitř" />
      </div>
    </section>
  );
}

/* 03 – Text se rozsvěcuje slovo po slově podle scrollu */
const MISSION = "Parkour a akrobacie jsou mou hlavní vášní i způsobem, jakým se vyjadřuji. Především ale učí systematicky pracovat na sobě a být každý den lepší verzí sebe sama.";
const HILITE = ["lepší", "verzí", "sebe", "sama."];
function Word({ children, p, range, hi }) {
  const o = useTransform(p, range, [0.12, 1]);
  return <motion.span className={hi ? "grad" : undefined} style={{ opacity: o }}>{children} </motion.span>;
}
function ScrollWords() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = MISSION.split(" ");
  return (
    <section className="lab-words">
      <Tag n="03" title="Rozsvěcující text" text="Slova se postupně rozsvítí, jak čteš a scrolluješ" />
      <div className="container">
        <p className="eyebrow">Moje motto</p>
        <p ref={ref} className="lab-words-p">
          {words.map((w, i) => (
            <Word key={i} p={p} range={[i / words.length, (i + 1) / words.length]} hi={HILITE.includes(w)}>{w}</Word>
          ))}
        </p>
      </div>
    </section>
  );
}

/* 04 – Salto na scrollu: rozběh, odraz, salto, dopad po křivce */
const STEPS = [["Rozběh", 0.08], ["Odraz", 0.3], ["Salto", 0.5], ["Dopad", 0.85]];
function Step({ t, label, at }) {
  const o = useTransform(t, [at - 0.08, at], [0.2, 1]);
  const y = useTransform(t, [at - 0.08, at], [20, 0]);
  return <motion.span style={{ opacity: o, y }}>{label}</motion.span>;
}
function FlipPath() {
  const ref = useRef(null), path = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = useTransform(p, [0.05, 0.9], [0, 1], { clamp: true });
  const x = useMotionValue(60), y = useMotionValue(440), rot = useMotionValue(0);
  const place = (v) => {
    if (!path.current) return;
    const len = path.current.getTotalLength();
    const pt = path.current.getPointAtLength(v * len);
    x.set(pt.x); y.set(pt.y);
    const s = Math.min(Math.max((v - 0.3) / 0.45, 0), 1);
    rot.set(s * s * (3 - 2 * s) * -360);
  };
  useMotionValueEvent(t, "change", place);
  useEffect(() => place(t.get()), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={ref} className="lab-flip">
      <div className="lab-sticky lab-flip-inner">
        <div className="container">
          <h2 className="display h2">Každý skok<br /><span className="grad">má svůj příběh</span></h2>
        </div>
        <svg className="lab-flip-svg" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="lab-g" x1="0" x2="1"><stop offset="0" stopColor="#9b30ff" /><stop offset=".6" stopColor="#ff3d9a" /><stop offset="1" stopColor="#2de2ff" /></linearGradient>
            <clipPath id="lab-c"><circle r="46" /></clipPath>
          </defs>
          <line x1="0" y1="486" x2="1000" y2="486" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
          <path ref={path} d="M 60 440 L 300 440 C 400 440, 430 80, 560 80 S 760 440, 940 440" fill="none"
            stroke="rgba(255,255,255,.12)" strokeWidth="3" strokeDasharray="6 10" />
          <motion.path d="M 60 440 L 300 440 C 400 440, 430 80, 560 80 S 760 440, 940 440" fill="none"
            stroke="url(#lab-g)" strokeWidth="5" strokeLinecap="round" style={{ pathLength: t }} />
          <motion.g style={{ x, y }}>
            <circle r="56" fill="none" stroke="url(#lab-g)" strokeWidth="3" opacity=".8" />
            <motion.g style={{ rotate: rot }}>
              <image href="/img/team/vova.jpg" x="-46" y="-52" width="92" height="104" clipPath="url(#lab-c)" preserveAspectRatio="xMidYMid slice" />
            </motion.g>
          </motion.g>
        </svg>
        <div className="lab-steps container">
          {STEPS.map(([l, at]) => <Step key={l} t={t} label={l} at={at} />)}
        </div>
        <Tag n="04" title="Salto na scrollu" text="Postavička udělá salto po čáře – rozběh, odraz, salto, dopad" />
      </div>
    </section>
  );
}

/* 05 – Horizontální jízda: scrolluješ dolů, sekce jedou do strany */
const PANELS = [
  { t: "Camp", s: "Letní tábor plný parkouru", img: "/img/camp/salto-beach.jpg" },
  { t: "Akce", s: "Workshopy a přespávačky", img: "/img/akce-hero.jpg" },
  { t: "Show", s: "Parkour show na vaši akci", img: "/img/show-main.jpg" },
  { t: "Setkání", s: "Potkej se se mnou naživo", img: "/img/show4.jpg" },
];
function Panel({ pn, i, p }) {
  const ix = useTransform(p, [0, 1], ["-8%", "8%"]);
  return (
    <article className="lab-h-panel">
      <motion.div className="lab-fill lab-h-img" style={{ x: ix }}>
        <Image src={pn.img} alt="" fill sizes="75vw" style={{ objectFit: "cover" }} />
      </motion.div>
      <div className="lab-h-shade" />
      <div className="lab-h-text">
        <span className="lab-h-num">0{i + 1}</span>
        <h3 className="display">{pn.t}</h3>
        <p>{pn.s}</p>
      </div>
    </article>
  );
}
function Horizontal() {
  const ref = useRef(null), track = useRef(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const m = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    m(); window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(p, (v) => -v * dist);
  return (
    <section ref={ref} className="lab-h" style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="lab-sticky lab-h-sticky">
        <motion.div ref={track} className="lab-h-track" style={{ x }}>
          <div className="lab-h-intro">
            <p className="eyebrow">Co dělám</p>
            <h2 className="display h2">Scrolluj<br /><span className="grad">do strany →</span></h2>
          </div>
          {PANELS.map((pn, i) => <Panel key={pn.t} pn={pn} i={i} p={p} />)}
        </motion.div>
        <motion.div className="lab-h-bar" style={{ scaleX: p }} />
        <Tag n="05" title="Horizontální jízda" text="Scrolluješ dolů, ale stránka jede do strany" />
      </div>
    </section>
  );
}

/* 06 – Karty se skládají na sebe */
const CARDS = [
  { t: "SKILLZ Camp", d: "Týden parkouru, zábavy a nových kamarádů.", img: "/img/camp/group.jpg" },
  { t: "Akce", d: "Workshopy a přespávačky, kde se naučíš nové triky.", img: "/img/akce-hero.jpg" },
  { t: "Show", d: "Parkourová show, která rozjede každou akci.", img: "/img/show5.jpg" },
  { t: "Osobní setkání", d: "Potkej se se mnou naživo.", img: "/img/show4.jpg" },
];
function StackCard({ c, i, n, p }) {
  const target = 1 - (n - 1 - i) * 0.05;
  const scale = useTransform(p, [i / n, 1], [1, target]);
  const filter = useTransform(p, [i / n, 1], ["brightness(1)", i === n - 1 ? "brightness(1)" : "brightness(0.5)"]);
  return (
    <div className="lab-stack-wrap">
      <motion.article className="lab-stack-card" style={{ scale, filter, top: i * 26 }}>
        <div className="lab-stack-img"><Image src={c.img} alt="" fill sizes="(max-width: 820px) 100vw, 55vw" style={{ objectFit: "cover" }} /></div>
        <div className="lab-stack-text">
          <span className="lab-h-num">0{i + 1}</span>
          <h3 className="display">{c.t}</h3>
          <p>{c.d}</p>
          <span className="btn btn-ghost">Více <span className="arrow">→</span></span>
        </div>
      </motion.article>
    </div>
  );
}
function Stack() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section className="lab-stack-sec">
      <Tag n="06" title="Skládané karty" text="Karty se při scrollu pokládají jedna na druhou" />
      <div ref={ref} className="container lab-stack">
        {CARDS.map((c, i) => <StackCard key={c.t} c={c} i={i} n={CARDS.length} p={p} />)}
      </div>
    </section>
  );
}

/* 07 – Fotky za myší (na mobilu samy vyskakují) */
const TRAIL = ["camp/flip-hill", "camp/fire-boys", "camp/tuck-jump", "camp/shoulders", "camp/salto-beach", "camp/handspring",
  "camp/blueberries", "camp/flip-tyre", "camp/airtrack-trainer", "camp/girl", "camp/trampoline", "camp/group"].map((f) => `/img/${f}.jpg`);
function ImageTrail() {
  const ref = useRef(null);
  const [items, setItems] = useState([]);
  const last = useRef({ x: -999, y: -999 }), idx = useRef(0), id = useRef(0);
  const inView = useInView(ref, { amount: 0.4 });
  const spawn = (x, y) => {
    const k = id.current++;
    const src = TRAIL[idx.current++ % TRAIL.length];
    setItems((a) => [...a.slice(-9), { k, x, y, src, rot: (Math.random() - 0.5) * 18 }]);
    setTimeout(() => setItems((a) => a.filter((it) => it.k !== k)), 1000);
  };
  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) > 90) { last.current = { x, y }; spawn(x, y); }
  };
  useEffect(() => {
    if (!inView) return;
    TRAIL.forEach((s) => { const im = new window.Image(); im.src = thumb(s); });
    if (!window.matchMedia("(hover: none)").matches) return;
    const timer = setInterval(() => {
      const r = ref.current.getBoundingClientRect();
      spawn(r.width * (0.15 + Math.random() * 0.7), r.height * (0.2 + Math.random() * 0.6));
    }, 450);
    return () => clearInterval(timer);
  }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={ref} className="lab-trail" onPointerMove={onMove}>
      <AnimatePresence>
        {items.map((it) => (
          <motion.div key={it.k} className="lab-trail-img" style={{ left: it.x, top: it.y, x: "-50%", y: "-50%" }}
            initial={{ scale: 0.3, opacity: 0, rotate: it.rot }} animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.45, ease }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(it.src)} alt="" />
          </motion.div>
        ))}
      </AnimatePresence>
      <h2 className="display lab-trail-title">
        <span className="lab-desk">Pohni<br /><span className="grad">myší</span></span>
        <span className="lab-touch">Zážitky<br /><span className="grad">z campu</span></span>
      </h2>
      <Tag n="07" title="Fotky za myší" text="Kudy jedeš myší, tam vyskakují fotky z campu" />
    </section>
  );
}

/* 08 – Pás textu reaguje na rychlost scrollu */
const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };
function VelocityRow({ text, base, outline }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false });
  const skew = useTransform(vel, [-2500, 2500], [14, -14]);
  const x = useTransform(baseX, (v) => `${wrap(-20, -45, v)}%`);
  const dir = useRef(1);
  useAnimationFrame((_, delta) => {
    let move = dir.current * base * (delta / 1000);
    if (factor.get() < 0) dir.current = -1; else if (factor.get() > 0) dir.current = 1;
    move += dir.current * move * factor.get();
    baseX.set(baseX.get() + move);
  });
  return (
    <div className="lab-vrow">
      <motion.div className={`lab-vtrack display${outline ? " lab-outline" : ""}`} style={{ x, skewX: skew }}>
        {[0, 1, 2, 3].map((k) => <span key={k}>{text}</span>)}
      </motion.div>
    </div>
  );
}
function Velocity() {
  return (
    <section className="lab-vel">
      <Tag n="08" title="Pás podle rychlosti" text="Čím rychleji scrolluješ, tím rychleji text letí a naklání se" />
      <VelocityRow text="Parkour ✦ Camp ✦ Akce ✦ Show ✦ " base={4} />
      <VelocityRow text="SKILLZ ✦ Lepší verze sebe ✦ " base={-4} outline />
    </section>
  );
}

/* 09 – 3D karty se světlem + magnetická tlačítka */
function TiltCard({ img, title, sub }) {
  const ref = useRef(null);
  const rx = useMotionValue(0), ry = useMotionValue(0), gx = useMotionValue(50), gy = useMotionValue(50);
  const srx = useSpring(rx, { stiffness: 150, damping: 15 }), sry = useSpring(ry, { stiffness: 150, damping: 15 });
  const bg = useTransform([gx, gy], ([a, b]) => `radial-gradient(420px circle at ${a}% ${b}%, rgba(194,123,255,.38), transparent 60%)`);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 18); rx.set(-(py - 0.5) * 18); gx.set(px * 100); gy.set(py * 100);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return (
    <motion.div ref={ref} className="lab-tilt" style={{ rotateX: srx, rotateY: sry }} onPointerMove={move} onPointerLeave={leave}>
      <Image src={img} alt="" fill sizes="(max-width: 820px) 100vw, 33vw" style={{ objectFit: "cover" }} />
      <div className="lab-tilt-shade" />
      <motion.div className="lab-tilt-glow" style={{ background: bg }} />
      <div className="lab-tilt-text"><h3 className="display">{title}</h3><p>{sub}</p></div>
    </motion.div>
  );
}
function Magnetic({ children, className }) {
  const ref = useRef(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 12 }), sy = useSpring(y, { stiffness: 220, damping: 12 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.4);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.4);
  };
  return (
    <motion.span ref={ref} className={className} style={{ x: sx, y: sy }} onPointerMove={move}
      onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.span>
  );
}
function Tilts() {
  return (
    <section className="lab-tilts-sec">
      <Tag n="09" title="3D karty a magnetická tlačítka" text="Karty se naklání a svítí pod myší, tlačítka se „přisají“ k myši" />
      <div className="container">
        <div className="lab-tilts">
          <TiltCard img="/img/camp/salto-beach.jpg" title="Camp" sub="Letní tábor" />
          <TiltCard img="/img/akce-hero.jpg" title="Akce" sub="Workshopy a přespávačky" />
          <TiltCard img="/img/show-main.jpg" title="Show" sub="Na vaši akci" />
        </div>
        <div className="lab-magnets">
          <Magnetic className="btn btn-primary">Chci na camp <span className="arrow">→</span></Magnetic>
          <Magnetic className="btn btn-ghost">Videa na YouTube</Magnetic>
        </div>
      </div>
    </section>
  );
}

export default function Lab() {
  return (
    <div className="lab">
      <IntroHero />
      <TextZoom />
      <ScrollWords />
      <FlipPath />
      <Horizontal />
      <Stack />
      <ImageTrail />
      <Velocity />
      <Tilts />
      <section className="lab-end container">
        <p className="eyebrow">Konec ukázek</p>
        <h2 className="display h2">Vyber si <span className="grad">čísla</span>,<br />která se ti líbí</h2>
      </section>
    </div>
  );
}
