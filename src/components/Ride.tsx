'use client';
/* eslint-disable @next/next/no-img-element -- the art is already sized, compressed and cut out */

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PROJECTS, RIDE_STOPS } from '@/content/projects';

const STOPS = RIDE_STOPS.length + 1;
const IDLE_SPEED = 34; // px per second, so the bike is always gently on the move
const CATCH_UP = 9; // how quickly the scene catches up with the scroll, per second
const WHEELS = [
  { left: '1.606%', top: '60.486%', width: '30.655%' },
  { left: '67.996%', top: '59.521%', width: '31.426%' },
];

function Range({ src, className, w, h }: { src: string; className: string; w: number; h: number }) {
  // The flipped middle copy makes the range join up with itself
  return (
    <div className={`layer ${className}`} aria-hidden="true">
      <img src={src} alt="" width={w} height={h} />
      <img src={src} alt="" width={w} height={h} className="flip" />
      <img src={src} alt="" width={w} height={h} />
    </div>
  );
}

export function Ride() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
    const track = $('.track'), far = $('.far'), near = $('.near'), dashes = $('.road i'), bike = $('.bike');
    const wheels = el.querySelectorAll<HTMLElement>('.wheel');
    const stops = el.querySelectorAll<HTMLElement>('.stop');
    const narrow = window.matchMedia('(max-width: 800px), (max-width: 1100px) and (orientation: portrait)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    let start = 0, length = 1, gap = 1, bikeW = 1, viewW = 1, farTile = 1, nearTile = 1, hero = 0, small = false;
    let pos = -1, idle = 0, last = 0, frame = 0, visible = true;

    const measure = () => {
      viewW = document.documentElement.clientWidth;
      small = narrow.matches;
      if (calm.matches) { el.style.removeProperty('--ride-h'); return; }
      gap = small ? viewW : Math.max(viewW * 0.68, 620);
      const first = small ? viewW * 1.06 : viewW * 1.04;
      stops.forEach((s, i) => { s.style.left = `${first + i * gap}px`; });
      const rest = small ? (viewW - stops[0].offsetWidth) / 2 : viewW * 0.44;
      length = first + (STOPS - 1) * gap - rest;
      el.style.setProperty('--ride-h', `calc(100svh + ${length}px)`);
      start = el.getBoundingClientRect().top + window.scrollY;
      bikeW = bike.offsetWidth;
      farTile = far.firstElementChild!.getBoundingClientRect().width * 2 - 2;
      nearTile = near.firstElementChild!.getBoundingClientRect().width * 2 - 2;
      hero = small ? (viewW - bikeW) / 2 : viewW - bikeW - Math.max(24, viewW * 0.05);
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      idle += dt * IDLE_SPEED;
      const target = Math.min(Math.max(window.scrollY - start, 0), length);
      pos = pos < 0 ? target : pos + (target - pos) * (1 - Math.exp(-dt * CATCH_UP));

      // The bike starts in the open and settles to one side to make room for the boards
      const t = Math.min(pos / (viewW * 0.8), 1);
      const s = t * t * (3 - 2 * t);
      const scale = 1 - s * (small ? 0.22 : 0.16);
      const x = hero + ((small ? viewW * 0.03 : viewW * 0.02) - hero) * s;
      const ground = pos + idle;

      track.style.transform = `translate3d(${-pos}px,0,0)`;
      far.style.transform = `translate3d(${-((pos * 0.08 + idle * 0.12) % farTile)}px,0,0)`;
      near.style.transform = `translate3d(${-((pos * 0.24 + idle * 0.35) % nearTile)}px,0,0)`;
      dashes.style.transform = `translate3d(${-((ground * 1.15) % 320)}px,0,0)`;
      bike.style.transform = `translate3d(${x}px,${Math.sin(ground / 42) * 1.1}px,0) scale(${scale})`;
      const turn = `rotate(${((ground / (bikeW * scale * 0.155)) * 180) / Math.PI}deg)`;
      wheels.forEach((w) => { w.style.transform = turn; });
      frame = requestAnimationFrame(draw);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (calm.matches || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const refresh = () => { measure(); run(); };

    // Tabbing to a board brings it into view, since the scene moves sideways
    const onFocus = (e: FocusEvent) => {
      const stop = (e.target as HTMLElement).closest<HTMLElement>('.stop');
      if (calm.matches) return;
      // The browser may have scrolled the clipped stage itself to reveal the link
      $('.stage').scrollLeft = 0;
      if (!(e.target as HTMLElement).matches(':focus-visible')) return;
      const i = stop ? Array.from(stops).indexOf(stop) : -1;
      window.scrollTo({ top: i < 0 ? start : start + length - (STOPS - 1 - i) * gap });
    };

    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    const resized = new ResizeObserver(refresh);
    measure();
    seen.observe(el);
    resized.observe(document.body);
    resized.observe(far.firstElementChild!);
    el.addEventListener('focusin', onFocus);
    document.addEventListener('visibilitychange', run);
    calm.addEventListener('change', refresh);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      el.removeEventListener('focusin', onFocus);
      document.removeEventListener('visibilitychange', run);
      calm.removeEventListener('change', refresh);
    };
  }, []);

  return (
    <section className="ride" ref={root} aria-label="Introduction and selected projects">
      <div className="stage">
        <Range src="/art/far.webp" className="far" w={1902} h={328} />
        <Range src="/art/near.webp" className="near" w={1900} h={461} />
        <div className="track">
          <div className="hello">
            <h1>Lokesh Babu <span>AI Engineer</span></h1>
            <p className="lead">I build agents, retrieval systems and the full stack around them. Now at Forage AI, and open to full-time roles.</p>
            <div className="acts">
              <Link href="/work" className="btn">See my work</Link>
              <Link href="/chat" className="btn ghost">Ask me anything</Link>
            </div>
          </div>
          {RIDE_STOPS.map((p) => (
            <div className="stop" key={p.slug}>
              <Link href={`/work/${p.slug}`} className="board">
                <div className="txt">
                  <h2>{p.name}</h2>
                  <p>{p.line}</p>
                  <span className="go">Read about it <ArrowRight size={18} aria-hidden="true" /></span>
                </div>
                {p.image ? (
                  <div className="pic"><img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" /></div>
                ) : (
                  <dl className="figures">
                    {p.facts!.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}
                  </dl>
                )}
              </Link>
            </div>
          ))}
          <div className="stop end">
            <div>
              <h2>{PROJECTS.length - RIDE_STOPS.length} more where those came from</h2>
              <Link href="/work" className="btn">All projects</Link>
            </div>
          </div>
        </div>
        <div className="road" aria-hidden="true"><i /></div>
        <div className="bike" role="img" aria-label="Ink sketch of Lokesh riding a Royal Enfield Himalayan 450">
          <div className="in">
            {WHEELS.map((pos) => <img key={pos.left} className="wheel" src="/art/wheel.webp" alt="" style={pos} width={370} height={370} />)}
            <img className="body" src="/art/rider.webp" alt="" width={1180} height={925} fetchPriority="high" />
          </div>
        </div>
      </div>
    </section>
  );
}
