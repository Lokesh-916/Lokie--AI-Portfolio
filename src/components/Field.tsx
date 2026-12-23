'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { calm, onTheme } from '@/lib/theme';
import { openField, type Scene } from '@/dots/field';

type Spot = Scene['spot'];
// The lime shape behind the dots, as a share of the shorter side: width, height, roundness, tilt
const FORMS: [number, number, number, number][] = [[0.78, 0.78, 1, 0], [0.7, 0.7, 0.06, 0.16], [0.52, 0.94, 0.5, 0.42], [0.96, 0.5, 0.5, -0.2], [0.72, 0.72, 0.24, 0.78], [0.9, 0.62, 0.05, -0.1]];
const PAGES: Record<string, string> = { '/work': 'steps', '/experience': 'stone', '/education': 'marks', '/about': 'portrait', '/chat': 'dog', '/contact': 'walk' };

/** One sheet of dots behind every page. Elements with data-dots tell it what to become. */
export function Field() {
  const canvas = useRef<HTMLCanvasElement>(null), field = useRef<ReturnType<typeof openField>>(null), path = usePathname();

  useEffect(() => {
    const f = openField(canvas.current!, calm()); field.current = f;
    if (!f) document.documentElement.classList.add('no-dots');
    const off = onTheme(() => f?.theme());
    return () => { off(); f?.close(); field.current = null; };
  }, []);

  useEffect(() => {
    let now = '';
    const pick = (force = false) => {
      const tall = innerWidth < innerHeight, home = path === '/'; let shape = PAGES[path] ?? path.split('/')[2] ?? 'trio', side = 0, n = 0, big = 1;
      if (home) {
        const all = [...document.querySelectorAll<HTMLElement>('[data-dots]')]; let best = all[0], gap = 1e9;
        for (const el of all) { const r = el.getBoundingClientRect(), d = Math.max(r.top - innerHeight / 2, innerHeight / 2 - r.bottom, 0); if (d < gap) { gap = d; best = el; } }
        if (!best) return; shape = best.dataset.dots!; side = Number(best.dataset.side ?? 1); n = all.indexOf(best); big = Number(best.dataset.big ?? 1);
      } else n = path.length;
      const chat = path === '/chat', key = shape + side + tall; if (key === now && !force) return; now = key;
      const x = tall ? 0.5 : chat ? 0.2 : side ? 0.5 + side * 0.235 : 0.5, y = tall ? (home ? 0.285 : 0.27) : home ? 0.53 : chat ? 0.58 : 0.4, size = (tall ? 0.8 : home ? 0.86 : chat ? 0.62 : 0.6) * big, f = FORMS[n % FORMS.length];
      const spot: Spot = [x + (tall ? 0 : side * 0.02), y, f[0] * size, f[1] * size, f[2] * size, f[3]]; field.current?.show({ shape, x, y, size, spot });
    };
    pick(true); field.current?.warm([...new Set([...document.querySelectorAll<HTMLElement>('[data-dots]')].map((e) => e.dataset.dots!))]); const on = () => pick(), size = () => pick(true);
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { rootMargin: '-20% 0px -20% 0px' }); document.querySelectorAll('.part').forEach((e) => seen.observe(e));
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', size); addEventListener('dots:pick', on);
    return () => { seen.disconnect(); removeEventListener('scroll', on); removeEventListener('resize', size); removeEventListener('dots:pick', on); };
  }, [path]);

  return <canvas ref={canvas} className="field" aria-hidden="true" />;
}
