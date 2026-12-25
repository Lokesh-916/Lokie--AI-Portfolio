'use client';

import { useState } from 'react';
import { ICONS } from '@/content/icons';
import { ORBITS } from '@/content/site';

/** Tools circling a sun. The turning is CSS, so it costs nothing on the main thread. Pointing at one stops the rings and names it. */
export function Orbits() {
  const [on, setOn] = useState('');
  return (
    <div className={`orbits${on ? ' held' : ''}`} onPointerLeave={() => setOn('')}>
      <div className="star"><span key={on}>{on || 'Tools I use'}</span></div>
      {ORBITS.map((ring, r) => (
        <div className={`orbit o${r}`} key={r}>
          {ring.map((n, i) => (
            <span key={n} style={{ '--a': `${(i / ring.length) * 360}deg` } as React.CSSProperties}>
              <button aria-label={n} onPointerEnter={() => setOn(n)} onFocus={() => setOn(n)} onBlur={() => setOn('')} onClick={() => setOn(n)}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[n]} /></svg><em>{n}</em></i></button>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
