"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SHOP, SOCIALS } from "../../components/data";

// od–do: kdy je text vidět (0 = začátek, 1 = konec letu), at: kam skočí tečka vpravo
const SCENES = [
  { id: "vova", label: "Vova", from: -1, to: 0.045, at: 0 },
  { id: "merch", label: "Merch", from: 0.092, to: 0.166, at: 0.13 },
  { id: "camp", label: "Camp", from: 0.297, to: 0.35, at: 0.32 },
  { id: "akce", label: "Akce", from: 0.468, to: 0.552, at: 0.505 },
  { id: "youtube", label: "YouTube", from: 0.602, to: 0.672, at: 0.64 },
  { id: "show", label: "Show", from: 0.79, to: 0.868, at: 0.83 },
  { id: "finale", label: "Každý den", from: 0.95, to: 2, at: 1 },
];
// camp má víc záběrů, proto dostane delší kus scrollu: [scroll, místo letu]
const PACE = [[0, 0], [0.17, 0.215], [0.43, 0.45], [1, 1]];
const warp = (x, a, b) => { for (let i = 1; i < PACE.length; i++) if (x <= PACE[i][a]) { const p = PACE[i - 1], q = PACE[i]; return p[b] + ((x - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); } return 1; };
const Ext = ({ href, children, className = "btn btn-ghost" }) => <a className={className} href={href} target="_blank" rel="noopener">{children} ↗</a>;

export default function Flight() {
  const wrap = useRef(null), canvas = useRef(null), panels = useRef({});
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [active, setActive] = useState("vova");

  useEffect(() => {
    let dead = false, id, flight, cleanup = () => {};
    const mobile = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = () => { const r = wrap.current.getBoundingClientRect(); return warp(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), 0, 1); };
    (async () => {
      try {
        const { createFlight } = await import("./scene");
        if (dead) return;
        flight = await createFlight(canvas.current, { mobile });
        if (dead) return flight.dispose();
        flight.warm();
        let p = target(), last = performance.now(), cur = "";
        const t0 = last;
        const frame = (now) => {
          const dt = Math.min(0.3, (now - last) / 1000); last = now;
          const r = wrap.current.getBoundingClientRect();
          if (r.bottom > 0) {
            const g = target(); p += (g - p) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(g - p) < 1e-5) p = g;
            flight.render(p, still ? 0 : (now - t0) / 1000, dt);
            let on = "";
            for (const s of SCENES) {
              const el = panels.current[s.id]; if (!el) continue;
              const a = Math.min(1, Math.max(0, Math.min((p - s.from) / 0.014, (s.to - p) / 0.014)));
              el.style.opacity = a; el.style.visibility = a > 0.01 ? "visible" : "hidden"; el.style.transform = `translateY(${(1 - a) * (p > (s.from + s.to) / 2 ? -26 : 26)}px)`;
              if (p >= s.from - 0.03) on = s.id;
            }
            if (on !== cur) { cur = on; setActive(on); }
          }
          id = requestAnimationFrame(frame);
        };
        const onSize = () => flight.resize();
        const onMove = (e) => !mobile && flight.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        addEventListener("resize", onSize); addEventListener("pointermove", onMove, { passive: true });
        cleanup = () => { removeEventListener("resize", onSize); removeEventListener("pointermove", onMove); };
        id = requestAnimationFrame(frame); setReady(true);
      } catch (e) { console.error(e); if (!dead) setFailed(true); }
    })();
    return () => { dead = true; cancelAnimationFrame(id); cleanup(); flight?.dispose(); };
  }, []);

  const go = (at) => { const el = wrap.current; scrollTo({ top: el.offsetTop + warp(at, 1, 0) * (el.offsetHeight - innerHeight) }); };
  const panel = (id) => ({ ref: (el) => { panels.current[id] = el; }, className: `let-panel let-${id}` });

  return (
    <div className="let" ref={wrap}>
      <div className="let-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="let-shade" />

        <section {...panel("vova")}>
          <h1>YouTuber Vova</h1>
          <p>Parkourista · YouTuber · Zakladatel SKILLZ</p>
          <span className="let-hint">Scrolluj <i /></span>
        </section>
        <section {...panel("merch")}>
          <h2>SKILLZ Merch</h2>
          <p>Značka postavená na myšlence neustálého zlepšování.</p>
          <div className="let-btns"><Ext href={SHOP} className="btn btn-primary">Koupit merch</Ext></div>
        </section>
        <section {...panel("camp")}>
          <h2>SKILLZ Camp</h2>
          <p>Týden parkouru, bazénu, AirTracku a nových přátel. Pro začátečníky i pokročilé.</p>
          <div className="let-btns"><Link className="btn btn-primary" href="/camp">Turnusy a ceny</Link></div>
        </section>
        <section {...panel("akce")}>
          <h2>Akce</h2>
          <p>Přijď si s Vovou zaskákat, zažít skvělou atmosféru a posunout své triky na další level.</p>
          <div className="let-btns"><Link className="btn btn-primary" href="/akce">Nejbližší akce</Link></div>
        </section>
        <section {...panel("youtube")}>
          <h2>Sleduj mě</h2>
          <div className="let-btns">{SOCIALS.map((s, i) => <Ext key={s.name} href={s.href} className={`btn ${i ? "btn-ghost" : "btn-primary"}`}>{s.name}</Ext>)}</div>
        </section>
        <section {...panel("show")}>
          <h2>Show</h2>
          <p>Akrobatické skoky na světové úrovni pro festivaly, školy i firemní akce.</p>
          <div className="let-btns"><Link className="btn btn-primary" href="/show">Poptat show</Link></div>
        </section>
        <section {...panel("finale")}>
          <h2>Každý den buď lepší verzí sebe sama</h2>
          <div className="let-btns">
            <Link className="btn btn-primary" href="/camp">Camp</Link><Link className="btn btn-ghost" href="/akce">Akce</Link><Link className="btn btn-ghost" href="/show">Show</Link><Ext href={SOCIALS[0].href}>YouTube</Ext>
          </div>
        </section>

        <nav className="let-dots" aria-label="Části letu">
          {SCENES.map((s) => <button key={s.id} className={active === s.id ? "on" : ""} onClick={() => go(s.at)}><span>{s.label}</span><i /></button>)}
        </nav>
        <div className={`let-load ${ready ? "done" : ""}`}>{failed ? "3D se v tomto prohlížeči nepodařilo spustit. Použij prosím menu nahoře." : "VOVA"}</div>
      </div>
    </div>
  );
}
