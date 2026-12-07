"use client";
import { motion } from "motion/react";

const ease = [0.2, 0.8, 0.2, 1];

export function Reveal({ children, delay = 0, y = 40, className, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease }}
      {...rest}
    >
      {children}
    </M>
  );
}

/* Big headline: each word slides up from a mask */
export function SplitTitle({ text, className, delay = 0, as = "h2" }) {
  const M = motion[as];
  const words = text.split(" ");
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingTop: "0.14em", marginTop: "-0.14em", paddingBottom: "0.06em" }}>
          <motion.span style={{ display: "inline-block" }}
            variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.9, ease } } }}>
            {w}{i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </M>
  );
}

export function Stagger({ children, className, gap = 0.08 }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: gap }}>
      {children}
    </motion.div>
  );
}

export const MotionDiv = motion.div;
export const MotionA = motion.a;
