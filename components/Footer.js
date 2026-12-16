import Link from "next/link";
import { EMAIL, SOCIALS, SHOP } from "./data";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-big">Každý den buď<br /><span className="grad">lepší verzí sebe sama.</span></div>
            <a className="btn btn-primary" style={{ marginTop: 28 }} href={`mailto:${EMAIL}`}>{EMAIL} <span className="arrow">→</span></a>
          </div>
          <div>
            <h4>Web</h4>
            <ul>
              <li><Link href="/tabor">Letní tábor SKILLZ CAMP</Link></li>
              <li><Link href="/treninky">Tréninky a přespávačky</Link></li>
              <li><Link href="/vystoupeni">Vystoupení</Link></li>
              <li><a href={SHOP} target="_blank" rel="noopener">Merch – SKILLZ shop ↗</a></li>
              <li><Link href="/podminky">Zpracování osobních údajů</Link></li>
            </ul>
          </div>
          <div>
            <h4>Sleduj mě</h4>
            <ul>
              {SOCIALS.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener">{s.name} – {s.handle}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Vova · SKILLZ</span>
          <span>YouTube · Tábory · Tréninky · Vystoupení</span>
        </div>
      </div>
    </footer>
  );
}
