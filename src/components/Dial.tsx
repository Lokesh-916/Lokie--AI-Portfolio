'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Tech } from '@/components/Tech';
import { Visual } from '@/components/Visual';
import { PROJECTS } from '@/content/projects';
import { calm, clamp, mix } from '@/lib/theme';

const N = PROJECTS.length;
const STEP = 11.5; // degrees between names
const PHONE = '(max-width: 800px), (orientation: portrait)', SWIPE = 78; // pixels of swipe for each name

/** A dial of project names. Scrolling turns it, or a swipe on phones, and clicking a name brings it round. */
export function Dial() {
  const root = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const goal = useRef<number | null>(null); // set on phones, where a finger turns the dial
  const p = PROJECTS[now];

  useEffect(() => {
    const el = root.current!, w = wheel.current!, names = Array.from(w.querySelectorAll<HTMLElement>('button'));
    const ticks = w.querySelector<HTMLElement>('.ticks')!;
    const instant = calm(), reach = innerWidth < 800 ? 3.5 : 5;
    let frame = 0, pos = -1, last = 0, drawn = -1, held = false, from = 0, x0 = 0, y0 = 0, moved = false, speed = 0, lastX = 0, lastT = 0;
    const slim = matchMedia(PHONE), swap = () => { goal.current = slim.matches ? Math.max(0, Math.round(pos)) : null; };
    swap(); slim.addEventListener('change', swap);
    // Sideways turns the dial, up and down still scrolls the page
    const down = (e: PointerEvent) => { if (goal.current === null) return; held = true; moved = false; from = goal.current; x0 = lastX = e.clientX; y0 = e.clientY; lastT = e.timeStamp; speed = 0; };
    const move = (e: PointerEvent) => {
      if (!held) return; const dx = e.clientX - x0; if (!moved && Math.abs(dx) < 8) return; if (!moved && Math.abs(e.clientY - y0) > Math.abs(dx)) { held = false; return; }
      moved = true; speed = (e.clientX - lastX) / Math.max(1, e.timeStamp - lastT); lastX = e.clientX; lastT = e.timeStamp; goal.current = clamp(from - dx / SWIPE, -0.3, N - 0.7);
    };
    const up = () => { if (!held) return; held = false; if (moved) goal.current = clamp(Math.round(goal.current! - clamp(speed, -1.6, 1.6) * 1.1), 0, N - 1); };
    // The click that ends a swipe must not open a project
    const still = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', still, true);
    const draw = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) {
        const raw = goal.current ?? clamp(-r.top / (r.height - innerHeight)) * (N - 1);
        // Sticks a little to every name
        const near = Math.round(raw), aim = near + Math.sign(raw - near) * (Math.abs(raw - near) * 2) ** 2.2 / 2;
        pos = pos < 0 || instant ? aim : mix(pos, aim, 1 - Math.exp(-dt * 10));
        if (Math.abs(pos - drawn) > 0.0005) {
          drawn = pos;
          names.forEach((n, i) => {
            const a = (i - pos) * STEP, far = Math.abs(i - pos);
            n.style.transform = `rotate(${a}deg)`;
            n.style.opacity = String(clamp(1 - far * 0.2, 0, 1));
            n.style.visibility = far > reach ? 'hidden' : 'visible';
          });
          ticks.style.transform = `rotate(${-pos * STEP}deg)`;
        }
        setNow(clamp(Math.round(pos), 0, N - 1));
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); slim.removeEventListener('change', swap); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', still, true); };
  }, []);

  const pick = (i: number) => {
    if (goal.current !== null) { goal.current = i; return; }
    const el = root.current!;
    window.scrollTo({ top: el.offsetTop + (i / (N - 1)) * (el.offsetHeight - innerHeight), behavior: calm() ? 'auto' : 'smooth' });
  };

  return (
    <div className="dial" ref={root} style={{ '--turns': N - 1 } as React.CSSProperties}>
      <div className="pin">
        <div className="face" ref={wheel}>
          <div className="ticks" aria-hidden="true" />
          {PROJECTS.map((x, i) => <button key={x.slug} aria-current={i === now} onClick={() => pick(i)}><span>{x.name}</span></button>)}
        </div>
        <Link className="stage" draggable={false} href={`/work/${p.slug}`} key={p.slug} aria-live="polite">
          <div className="pic"><Visual project={p} /></div>
          <div className="cap">
            <div><p className="line">{p.line}</p><Tech items={p.stack} bare /></div>
            <span className="go"><ArrowUpRight aria-hidden="true" /></span>
          </div>
        </Link>
        <p className="count" aria-hidden="true">{now + 1}<i> / {N}</i></p>
      </div>
    </div>
  );
}
