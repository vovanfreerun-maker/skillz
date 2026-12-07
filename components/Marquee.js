export default function Marquee({ items }) {
  const all = [...items, ...items];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {all.map((t, i) => (
          <div className="marquee-item" key={i}>{t}<span className="marquee-star">✦</span></div>
        ))}
      </div>
    </div>
  );
}
