"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";
import { NAV } from "./data";

export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);

  return (
    <>
      <motion.div className="progress" style={{ scaleX }} />
      <header className={`nav ${scrolled || open ? "scrolled" : ""}`}>
        <div className="container nav-inner">
          <Link href="/" className="logo" aria-label="Vova – domů"><span className="logo-dot" />VOVA</Link>
          <nav className="nav-links">
            {NAV.map((n) => {
              const active = !n.external && (n.href === "/" ? path === "/" : path.startsWith(n.href));
              const Comp = n.external ? "a" : Link;
              return (
                <Comp key={n.href} href={n.href} className={`nav-link ${active ? "active" : ""}`}
                  {...(n.external ? { target: "_blank", rel: "noopener" } : {})}>
                  {active && <motion.span layoutId="pill" className="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {n.label}{n.external ? " ↗" : ""}
                </Comp>
              );
            })}
          </nav>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 7h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {NAV.map((n, i) => (
              <motion.div key={n.href} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 * i + 0.1 }}>
                {n.external ? <a href={n.href} target="_blank" rel="noopener">{n.label} ↗</a> : <Link href={n.href}>{n.label}</Link>}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
