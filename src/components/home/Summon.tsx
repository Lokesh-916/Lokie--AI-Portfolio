'use client';

import { useEffect } from 'react';
import { film } from '@/film/player';

/** Press and hold the hammer to charge it. Holding on calls the lightning. */
export function Summon() {
  useEffect(() => { const up = () => { film.held = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up); return () => { up(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up); }; }, []);
  const down = () => { film.held = true; film.strike(); };
  return (
    <button className="summon" data-from="-1" data-to="0.1" aria-label="Charge the hammer" onPointerDown={down} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down(); }} onKeyUp={() => { film.held = false; }}>
      <span className="scrawl">press and hold</span>
    </button>
  );
}
