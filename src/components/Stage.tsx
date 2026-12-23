'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { calm, onTheme } from '@/lib/theme';
import { openStage } from '@/paper/stage';

const PAGES: Record<string, string> = { '/work': 'mr-video', '/experience': 'road', '/education': 'steps', '/about': 'hero', '/chat': 'dog', '/contact': 'pages' };

/** The wall of cut paper behind every page. The section in view decides the scene. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<ReturnType<typeof openStage>>(null), path = usePathname();

  useEffect(() => { const s = openStage(canvas.current!, calm()); stage.current = s; const off = onTheme(() => s?.theme()); return () => { off(); s?.close(); stage.current = null; }; }, []);

  useEffect(() => {
    let now = '', first = !document.documentElement.classList.contains('staged'); document.documentElement.classList.add('staged'); const parts = [...document.querySelectorAll<HTMLElement>('.part')];
    const pick = () => {
      const tall = innerWidth < innerHeight, mid = innerHeight / 2; let scene = PAGES[path] ?? path.split('/')[2] ?? 'pages', side = 0, n = -1;
      if (parts.length) {
        let gap = 1e9; parts.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.max(r.top - mid, mid - r.bottom, 0); if (d < gap) { gap = d; n = i; } });
        const el = parts[n], r = el.getBoundingClientRect(); scene = el.dataset.scene!; side = Number(el.dataset.side ?? 1); stage.current?.slide(Math.max(-1, Math.min(1, (r.top + r.height / 2 - mid) / innerHeight)));
        parts.forEach((p, i) => p.classList.toggle('in', i === n));
      }
      const key = scene + n + tall; if (key === now) return; now = key; const chat = path === '/chat';
      stage.current?.show({ scene, x: tall ? 0.5 : chat ? 0.19 : 0.5 + side * 0.235, y: tall ? 0.29 : parts.length ? 0.52 : chat ? 0.56 : 0.42, size: tall ? 0.84 : parts.length ? 0.86 : chat ? 0.6 : 0.66 }, first); first = false;
    };
    pick(); addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick);
    return () => { removeEventListener('scroll', pick); removeEventListener('resize', pick); };
  }, [path]);

  return <canvas ref={canvas} className="paperwall" aria-hidden="true" />;
}
