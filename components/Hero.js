"use client";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const ease = [0.2, 0.8, 0.2, 1];

export default function Hero({ img, eyebrow, title, accent, lead, children, small, position = "center" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.2]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  return (
    <section ref={ref} className={`hero ${small ? "phero" : ""}`}>
      <motion.div className="hero-bg" style={{ y, scale }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, ease }}>
        <Image src={img} alt="" fill priority sizes="100vw" style={{ objectPosition: position }} />
      </motion.div>
      <motion.div className="container hero-content" style={{ opacity: fade }}>
        <motion.div className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}>{eyebrow}</motion.div>
        <h1 className="display h1" style={{ marginTop: 18 }}>
          {[title, accent].filter(Boolean).map((line, i) => (
            <span key={i} style={{ display: "block", overflow: "hidden", paddingTop: "0.14em", marginTop: "-0.14em" }}>
              <motion.span className={i === 1 ? "grad" : undefined} style={{ display: "inline-block" }}
                initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.35 + i * 0.12, ease }}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        {lead && (
          <motion.p className="lead" style={{ marginTop: 22 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }}>
            {lead}
          </motion.p>
        )}
        {children && (
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.85, ease }}>
            {children}
          </motion.div>
        )}
      </motion.div>
      {!small && <div className="scroll-hint">Scroll <span /></div>}
    </section>
  );
}
