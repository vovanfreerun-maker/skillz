"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { item } from "./variants";

/*
  Karta služby. Pokud má `video`, na počítači se přehraje po najetí myší,
  na mobilu (bez hoveru) automaticky, když je karta vidět.
  video: { mp4: "/video/x.mp4", webm?: "/video/x.webm", mov?: "/video/x.mov" }
  webm (VP9 s alfa kanálem) a mov (HEVC s alfou pro Safari) = postava bez pozadí.
*/
export default function ServiceCard({ c }) {
  const ref = useRef(null);
  const vid = useRef(null);
  const [playing, setPlaying] = useState(false);
  const ext = c.href.startsWith("http") || c.href.startsWith("mailto:");

  const play = () => { const v = vid.current; if (!v) return; v.currentTime = 0; v.play().then(() => setPlaying(true)).catch(() => {}); };
  const stop = () => { const v = vid.current; if (!v) return; v.pause(); setPlaying(false); };

  useEffect(() => {
    if (!c.video || window.matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [c.video]);

  const Comp = ext ? "a" : Link;
  return (
    <motion.div ref={ref} variants={item} className={`card ${c.wide ? "wide" : ""} ${playing ? "playing" : ""}`}
      onMouseEnter={c.video ? play : undefined} onMouseLeave={c.video ? stop : undefined}>
      <Comp href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
        style={{ position: "absolute", inset: 0, zIndex: 1 }} aria-label={c.title} />
      <Image src={c.img} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" className="card-img" />
      {c.video && (
        <video ref={vid} className="card-video" muted loop playsInline preload="metadata" poster={c.img}>
          {c.video.mov && <source src={c.video.mov} type='video/mp4; codecs="hvc1"' />}
          {c.video.webm && <source src={c.video.webm} type="video/webm" />}
          {c.video.mp4 && <source src={c.video.mp4} type="video/mp4" />}
        </video>
      )}
      <span className="card-go">{c.video ? "▶" : "↗"}</span>
      <div className="card-body">
        <div className="card-tag">{c.tag}</div>
        <div className="card-title">{c.title}</div>
        <div className="card-text">{c.text}</div>
        {c.cta && <div className="card-cta">{c.cta} →</div>}
      </div>
    </motion.div>
  );
}
