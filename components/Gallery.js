"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function Gallery({ images, alt = "Fotka" }) {
  const [i, setI] = useState(null);
  const n = images.length;
  useEffect(() => {
    if (i === null) return;
    const k = (e) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
      if (e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [i, n]);
  return (
    <>
      <div className="masonry">
        {images.map((src, idx) => (
          <motion.button key={src} onClick={() => setI(idx)} aria-label={`Zvětšit fotku ${idx + 1}`}
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: (idx % 3) * 0.08, ease: [0.2, 0.8, 0.2, 1] }}>
            <Image src={src} alt={`${alt} ${idx + 1}`} width={900} height={600} sizes="(max-width: 700px) 100vw, 33vw" style={{ height: "auto" }} />
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {i !== null && (
          <motion.div className="lightbox" onClick={() => setI(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.img key={images[i]} src={images[i]} alt="" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4 }} />
            <button className="lb-btn lb-prev" aria-label="Předchozí" onClick={(e) => { e.stopPropagation(); setI((i - 1 + n) % n); }}>←</button>
            <button className="lb-btn lb-next" aria-label="Další" onClick={(e) => { e.stopPropagation(); setI((i + 1) % n); }}>→</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
