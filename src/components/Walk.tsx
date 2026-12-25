'use client';

import { useEffect, useRef, useState } from 'react';
import { calm, mix } from '@/lib/theme';

interface Step { name: string; text: string }

/** The diagram stays in view while the steps go by. Each step lights its own part of the drawing, and the view moves in on it. */
export function Walk({ steps, children }: { steps: Step[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), [now, setNow] = useState(0);

  useEffect(() => {
    const watch = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setNow(Number((e.target as HTMLElement).dataset.n)); }), { rootMargin: innerWidth < 900 ? '-68% 0px -31% 0px' : '-50% 0px -49% 0px' });
    root.current!.querySelectorAll('li').forEach((li) => watch.observe(li));
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const svg = root.current!.querySelector<SVGSVGElement>('svg.draw')!, key = String(now), box = [1e9, 1e9, -1e9, -1e9];
    svg.querySelectorAll<SVGGElement>('[data-s]').forEach((g) => {
      const on = g.dataset.s!.split(' ').includes(key); g.classList.toggle('dim', now > 0 && !on);
      if (on) { const b = g.getBBox(); box[0] = Math.min(box[0], b.x); box[1] = Math.min(box[1], b.y); box[2] = Math.max(box[2], b.x + b.width); box[3] = Math.max(box[3], b.y + b.height); }
    });
    const goal = [0, 0, 640, 430];
    if (now && box[2] > box[0]) { const w = Math.min(640, Math.max(340, (box[2] - box[0]) * 1.16, ((box[3] - box[1]) * 1.16 * 640) / 430)), h = (w * 430) / 640; goal[0] = Math.min(640 - w, Math.max(0, (box[0] + box[2] - w) / 2)); goal[1] = Math.min(430 - h, Math.max(0, (box[1] + box[3] - h) / 2)); goal[2] = w; goal[3] = h; }
    let view = svg.getAttribute('viewBox')!.split(' ').map(Number), frame = 0, last = performance.now();
    const move = (t: number) => {
      const k = calm() ? 1 : 1 - Math.exp(-Math.min(0.05, (t - last) / 1000) * 5.5); last = t;
      view = view.map((v, i) => mix(v, goal[i], k)); const done = view.every((v, i) => Math.abs(v - goal[i]) < 0.3); if (done) view = goal;
      svg.setAttribute('viewBox', view.map((v) => v.toFixed(2)).join(' ')); if (!done) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [now]);

  return (
    <div className="walk" ref={root}>
      <div className="sheet"><div>{children}</div></div>
      <ol>{steps.map((s, i) => <li key={s.name} data-n={i + 1} className={i + 1 === now ? 'on' : ''}><b aria-hidden="true">{i + 1}</b><div><h3>{s.name}</h3><p>{s.text}</p></div></li>)}</ol>
    </div>
  );
}
