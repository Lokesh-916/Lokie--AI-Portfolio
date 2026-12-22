'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Tech } from '@/components/Tech';
import { Visual } from '@/components/Visual';
import { FEATURED } from '@/content/projects';
import { calm, clamp } from '@/lib/theme';

const N = FEATURED.length;
const TURN = 360 / N;
const HOLD_MS = 6500;
const wrap = (i: number) => ((i % N) + N) % N;

/** The featured projects on a cylinder. Drag it, use the arrows or dots, or let it turn by itself. */
export function Ring() {
  const root = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const target = useRef(0); // in cards, not wrapped, so it always takes the short way round
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);

  const go = useCallback((to: number) => { target.current = to; setNow(wrap(Math.round(to))); }, []);
  const jump = (i: number) => { const at = Math.round(target.current); let d = i - wrap(at); if (d > N / 2) d -= N; if (d < -N / 2) d += N; go(at + d); };

  useEffect(() => { setPlaying(!calm()); }, []);

  useEffect(() => {
    const el = root.current!, d = drum.current!, cards = Array.from(d.children) as HTMLElement[];
    const instant = calm();
    let frame = 0, pos = target.current, speed = 0, last = performance.now(), live = false;

    const draw = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      // A soft spring
      speed += ((target.current - pos) * 62 - speed * 14) * dt;
      pos = instant ? target.current : pos + speed * dt;
      const w = cards[0].offsetWidth, r = (w / 2 / Math.tan(Math.PI / N)) * 1.06;
      cards.forEach((c, i) => {
        let a = ((i - pos) * TURN) % 360;
        if (a > 180) a -= 360;
        if (a < -180) a += 360;
        const front = Math.cos((a * Math.PI) / 180);
        c.style.transform = `translateZ(${-r}px) rotateY(${a}deg) translateZ(${r}px)`;
        c.style.opacity = String(clamp((front + 0.05) * 2.2));
        c.style.visibility = front < -0.05 ? 'hidden' : 'visible';
      });
      if (live) frame = requestAnimationFrame(draw);
    };
    const watch = new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      setSeen(e.intersectionRatio > 0.5);
      cancelAnimationFrame(frame);
      if (live) { last = performance.now(); frame = requestAnimationFrame(draw); }
    }, { threshold: [0, 0.5] });
    watch.observe(el);

    let from = 0, base = 0, moved = 0, held = false;
    const down = (e: PointerEvent) => { if (e.button) return; held = true; from = e.clientX; base = target.current; moved = 0; };
    const move = (e: PointerEvent) => {
      if (!held) return;
      moved = e.clientX - from;
      if (Math.abs(moved) > 6) { setPlaying(false); target.current = base - moved / (cards[0].offsetWidth * 0.72); }
    };
    const up = () => {
      if (!held) return;
      held = false;
      if (Math.abs(moved) > 6) go(Math.abs(moved) > 50 ? base - Math.sign(moved) * Math.max(1, Math.round(Math.abs(base - target.current))) : base);
    };
    const click = (e: MouseEvent) => { if (Math.abs(moved) > 6) e.preventDefault(); };
    const noDrag = (e: Event) => e.preventDefault();
    d.addEventListener('pointerdown', down);
    d.addEventListener('dragstart', noDrag);
    d.addEventListener('click', click, true);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      d.removeEventListener('pointerdown', down);
      d.removeEventListener('dragstart', noDrag);
      d.removeEventListener('click', click, true);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
  }, [go]);

  // Only the drawing in front moves
  useEffect(() => {
    Array.from(drum.current!.children).forEach((c, i) => {
      const on = seen && i === now;
      c.classList.toggle('rest', !on);
      const svg = c.querySelector<SVGSVGElement>('svg.draw');
      if (on && !calm()) svg?.unpauseAnimations();
      else svg?.pauseAnimations();
    });
  }, [seen, now]);

  const running = playing && seen;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => go(Math.round(target.current) + 1), HOLD_MS);
    return () => clearTimeout(t);
  }, [running, now, go]);

  return (
    <div className="carousel" ref={root} role="group" aria-roledescription="carousel" aria-label="Selected projects">
      <div className="drum" ref={drum}>
        {FEATURED.map((p, i) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className={`slide tone${i} rest`} tabIndex={i === now ? 0 : -1} aria-hidden={i !== now} draggable={false}>
            <div className="say">
              <span className="kind">{p.kind}</span>
              <h3>{p.name}</h3>
              <p>{p.line}</p>
              <Tech items={p.stack} bare />
            </div>
            <Visual project={p} />
          </Link>
        ))}
      </div>
      <div className="pager">
        <button onClick={() => { setPlaying(false); go(Math.round(target.current) - 1); }} aria-label="Previous project"><ChevronLeft aria-hidden="true" /></button>
        <div className="dots-bar">
          {FEATURED.map((p, i) => (
            <button key={p.slug} aria-label={p.name} aria-current={i === now} onClick={() => { jump(i); }}>
              <i key={running ? now : 'off'} style={i === now && running ? { animation: `fill ${HOLD_MS}ms linear both` } : undefined} />
            </button>
          ))}
        </div>
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
        <button onClick={() => { setPlaying(false); go(Math.round(target.current) + 1); }} aria-label="Next project"><ChevronRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}
