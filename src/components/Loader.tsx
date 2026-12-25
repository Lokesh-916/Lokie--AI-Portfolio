const NAME = ['Lokesh', 'Babu'];
const Name = () => <p className="l-name">{NAME.map((w, k) => <span key={w}>{Array.from(w).map((c, i) => <i key={i} style={{ '--i': i + k * NAME[0].length } as React.CSSProperties}>{c}</i>)}</span>)}</p>;

// The name rises, then a window opens across it onto the first shot of the film and grows until it is the page.
// The timing lives in CSS. An inline script in the layout ends it, so it works before React loads.
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <Name />
      <div className="l-window">
        {(['light', 'dark'] as const).map((t) => <picture key={t} className={`only-${t}`}><source media="(orientation: portrait)" srcSet={`/ride/${t}/tall/000.avif?v=5`} /><img src={`/ride/${t}/wide/000.avif?v=5`} alt="" loading="lazy" fetchPriority="high" /></picture>)}
        <Name />
      </div>
    </div>
  );
}
