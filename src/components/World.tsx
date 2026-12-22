'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { EXPERIENCE } from '@/content/site';
import { calm, clamp, currentTheme, mix, onTheme, smooth } from '@/lib/theme';
import { ride } from '@/world/ride';
import { STOP } from '@/world/route';

const year = (s: string) => s.slice(-4);
const JOBS = EXPERIENCE.map((e) => ({ name: e.company, role: e.role, years: year(e.from) === year(e.to) ? year(e.from) : `${year(e.from)}-${year(e.to).slice(2)}` }));

// Which part of the mountain each page opens on
const VIEWS: Record<string, number> = { '/work': 412, '/experience': STOP.stones, '/education': 575, '/about': 34, '/chat': STOP.camp, '/contact': STOP.camp };
const viewOf = (path: string) => {
  const slug = path.split('/')[2];
  return VIEWS[path] ?? (slug ? (STOP as Record<string, number>)[slug] ?? 725 : STOP.start);
};

/** One drawn world stays behind every page. Home rides through it, other pages open somewhere along the road. */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const path = usePathname();

  useEffect(() => {
    let close = () => {}, dead = false;
    ride.night = Number(currentTheme() === 'dark'); ride.still = calm();
    const off = onTheme((t) => { ride.night = Number(t === 'dark'); ride.snap = true; dispatchEvent(new Event('world:draw')); });
    const root = document.documentElement;
    const start = () => import('@/world/engine')
      .then(({ openWorld }) => dead ? undefined : openWorld(canvas.current!, JOBS, () => root.classList.add('world-on')))
      .then((c) => { if (!c) return; if (dead) c(); else close = c; })
      .catch(() => root.classList.add('no-world'));
    if (document.createElement('canvas').getContext('webgl2')) start(); else root.classList.add('no-world');
    return () => { dead = true; off(); close(); };
  }, []);

  useEffect(() => {
    const home = path === '/';
    ride.slow = !home && path !== '/chat';
    let marks: { y: number; s: number; side: number; lift: number }[] = [];
    const steer = () => {
      const tall = innerWidth < innerHeight, mid = scrollY + innerHeight / 2;
      if (!home) {
        ride.target = viewOf(path) + (path === '/chat' || path === '/contact' ? 0 : clamp(scrollY / 900) * 9);
        ride.shiftX = path === '/chat' && !tall ? 0.25 : 0; ride.shiftY = path === '/chat' ? 0 : tall ? 0.28 : 0.22;
      } else if (marks.length) {
        let i = 0; while (i < marks.length - 2 && marks[i + 1].y < mid) i++;
        const a = marks[i], b = marks[i + 1], t = clamp((mid - a.y) / (b.y - a.y)), k = mix(t, smooth(0.12, 0.88, t), 0.75);
        ride.target = mix(a.s, b.s, k);
        ride.shiftX = tall ? 0 : mix(a.side, b.side, k) * 0.15; ride.shiftY = tall ? mix(a.lift, b.lift, k) : 0;
      }
      if (ride.still) dispatchEvent(new Event('world:draw'));
    };
    const measure = () => {
      marks = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((el) => { const r = el.getBoundingClientRect(); return { y: r.top + scrollY + r.height / 2, s: Number(el.dataset.stop), side: Number(el.dataset.side ?? 0), lift: el.classList.contains('line') ? 0.04 : el.classList.contains('camp') ? -0.12 : 0.22 }; });
      steer();
    };
    measure();
    const watch = new ResizeObserver(measure); watch.observe(document.body);
    // Chapters draw themselves in when they arrive
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { rootMargin: '-22% 0px -22% 0px' });
    document.querySelectorAll('.chapter').forEach((el) => seen.observe(el));
    addEventListener('scroll', steer, { passive: true });
    return () => { watch.disconnect(); seen.disconnect(); removeEventListener('scroll', steer); };
  }, [path]);

  return <><div className="still" aria-hidden="true" /><canvas ref={canvas} className="world" aria-hidden="true" /></>;
}
