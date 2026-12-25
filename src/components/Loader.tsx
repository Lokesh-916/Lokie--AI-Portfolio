// 0 to 8 around three quarters of a circle, with four small steps between the numbers
const at = (r: number, k: number) => { const a = ((-225 + (k / 40) * 270) * Math.PI) / 180; return [(200 + r * Math.cos(a)).toFixed(1), (200 + r * Math.sin(a)).toFixed(1)]; };
const TICKS = Array.from({ length: 41 }, (_, k) => { const [x1, y1] = at(162, k), [x2, y2] = at(k % 5 ? 153 : 144, k); return { k, x1, y1, x2, y2 }; });
const ARC = `M${at(180, 0)}A180 180 0 1 1 ${at(180, 40)}`;

// A motorcycle's dial does its start-up sweep, then opens like a lens onto the first shot of the film.
// The timing lives in CSS. An inline script in the layout ends it, so it works before React loads.
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <svg className="l-dial" viewBox="0 0 400 400">
        <defs>
          <linearGradient id="l-rim" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stopColor="#fbfcfc" /><stop offset="0.28" stopColor="#8d979b" /><stop offset="0.5" stopColor="#e6eaeb" /><stop offset="0.74" stopColor="#5b6569" /><stop offset="1" stopColor="#c3cacc" /></linearGradient>
          <radialGradient id="l-face" cy="0.36" r="0.72"><stop offset="0" stopColor="#26322f" /><stop offset="0.62" stopColor="#111917" /><stop offset="1" stopColor="#060a09" /></radialGradient>
          <linearGradient id="l-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.2" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="l-cap" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#6b7678" /><stop offset="1" stopColor="#12191a" /></radialGradient>
        </defs>
        <circle cx="200" cy="200" r="216" fill="url(#l-rim)" /><circle cx="200" cy="200" r="204" fill="#040706" /><circle cx="200" cy="200" r="201" fill="url(#l-face)" />
        <path className="track" d={ARC} /><path className="sweep" d={ARC} pathLength={1} />
        {TICKS.map(({ k, ...p }) => <line key={k} className={`tick${k % 5 ? '' : ' big'}${k > 32 ? ' red' : ''}`} {...p} />)}
        {Array.from({ length: 9 }, (_, n) => { const [x, y] = at(121, n * 5); return <text key={n} x={x} y={y}>{n}</text>; })}
        <g className="needle"><path d="M194 236L198.6 98Q200 92 201.4 98L206 236Q200 241 194 236Z" /></g><circle cx="200" cy="200" r="22" fill="url(#l-cap)" /><circle cx="200" cy="200" r="22" className="cap" />
        <path d="M22 178A180 180 0 0 1 378 178C320 118 80 118 22 178Z" fill="url(#l-glass)" />
      </svg>
      <div className="l-window">
        {(['light', 'dark'] as const).map((t) => <picture key={t} className={`only-${t}`}><source media="(orientation: portrait)" srcSet={`/ride/${t}/tall/000.avif?v=5`} /><img src={`/ride/${t}/wide/000.avif?v=5`} alt="" loading="lazy" fetchPriority="high" /></picture>)}
      </div>
    </div>
  );
}
