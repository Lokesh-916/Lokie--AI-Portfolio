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

/** A dial of project names. Scrolling turns it, and clicking a name brings it round. */
export function Dial() {
  const root = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const p = PROJECTS[now];

  useEffect(() => {
    const el = root.current!, w = wheel.current!, names = Array.from(w.querySelectorAll<HTMLElement>('button'));
    const ticks = w.querySelector<HTMLElement>('.ticks')!;
    const instant = calm(), reach = innerWidth < 800 ? 3.5 : 5;
    let frame = 0, pos = -1, last = 0, drawn = -1;
    const draw = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) {
        const raw = clamp(-r.top / (r.height - innerHeight)) * (N - 1);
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
    return () => cancelAnimationFrame(frame);
  }, []);

  const pick = (i: number) => {
    const el = root.current!;
    window.scrollTo({ top: el.offsetTop + (i / (N - 1)) * (el.offsetHeight - innerHeight), behavior: calm() ? 'auto' : 'smooth' });
  };

  return (
    <div className="dial" ref={root} style={{ height: `calc(100svh + ${(N - 1) * 34}svh)` }}>
      <div className="pin">
        <div className="face" ref={wheel}>
          <div className="ticks" aria-hidden="true" />
          {PROJECTS.map((x, i) => <button key={x.slug} aria-current={i === now} onClick={() => pick(i)}><span>{x.name}</span></button>)}
        </div>
        <Link className="stage" href={`/work/${p.slug}`} key={p.slug} aria-live="polite">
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
