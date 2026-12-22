import { ICONS } from '@/content/icons';
import { ORBITS } from '@/content/site';

/** Tools circling a sun. The turning is CSS, so it costs nothing on the main thread. */
export function Orbits() {
  return (
    <div className="orbits" role="img" aria-label={`Tools I use: ${ORBITS.flat().join(', ')}`}>
      <div className="star" />
      {ORBITS.map((ring, r) => (
        <div className={`orbit o${r}`} key={r}>
          {ring.map((n, i) => (
            <span key={n} style={{ '--a': `${(i / ring.length) * 360}deg` } as React.CSSProperties}>
              <b title={n}><svg viewBox="0 0 24 24"><path d={ICONS[n]} /></svg></b>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
