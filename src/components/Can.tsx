'use client';

import { Eraser, SprayCan } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { can } from '@/spray/can';
import { PAINT, type Paint } from '@/spray/paint';

const CAPS: [Paint, string][] = [['b', 'Blue'], ['o', 'Orange'], ['y', 'Yellow'], ['g', 'Green'], ['w', 'White'], ['k', 'Black']];

/** Pick a colour, then hold and drag on the wall. On a phone the can has to be picked up first, so scrolling still works. */
export function Can() {
  const [c, setC] = useState<Paint>(can.c), [on, setOn] = useState(false), [used, setUsed] = useState(false), [away, setAway] = useState(false), home = usePathname() === '/';
  useEffect(() => { const f = () => setUsed(true); addEventListener('can:used', f); return () => removeEventListener('can:used', f); }, []);
  useEffect(() => { can.on = on && home; document.documentElement.classList.toggle('painting', on && home); }, [on, home]);
  // Steps aside where it would cover the question box or the footer
  useEffect(() => { if (!home) return; const seen = new Set<Element>(), o = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); setAway(seen.size > 0); }); document.querySelectorAll(`.foot .ground, .ask .poster${innerWidth < 861 ? ', .top .acts' : ''}`).forEach((e) => o.observe(e)); return () => o.disconnect(); }, [home]);
  if (!home) return null;
  return (
    <div className={`can ${on ? 'on' : ''} ${away && !on ? 'away' : ''}`} inert={away && !on} style={{ '--c': PAINT[c] } as React.CSSProperties}>
      <button className="hold" aria-pressed={on} aria-label={on ? 'Put the spray can down' : 'Pick up the spray can'} onClick={() => setOn(!on)}><SprayCan size={22} aria-hidden="true" /></button>
      {!used && <p>Hold and drag to paint</p>}
      <div className="caps">{CAPS.map(([k, name]) => <button key={k} aria-label={name} aria-pressed={c === k} style={{ background: PAINT[k] }} onClick={() => { can.c = k; setC(k); }} />)}<button className="clean" aria-label="Clean the wall" onClick={() => dispatchEvent(new Event('wall:clean'))}><Eraser size={17} aria-hidden="true" /></button></div>
    </div>
  );
}
