'use client';

import type Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { calm } from '@/lib/theme';

/** Smooth wheel scrolling on computers, and every page you open starts at its top. Phones keep their own scrolling, which already feels right. */
export function Glide() {
  const path = usePathname();
  const lenis = useRef<Lenis | null>(null), last = useRef(path), back = useRef(false);

  useEffect(() => {
    if (calm() || path === '/chat' || !matchMedia('(hover: hover)').matches) return;
    let dead = false;
    import('lenis').then(({ default: Smooth }) => { if (!dead) lenis.current = new Smooth({ autoRaf: true, lerp: 0.11 }); });
    return () => { dead = true; lenis.current?.destroy(); lenis.current = null; };
  }, [path]);

  // A glide that is still running would carry on down the next page, so it ends before the new page is painted
  useLayoutEffect(() => {
    if (last.current === path) return;
    last.current = path; lenis.current?.destroy(); lenis.current = null;
    if (back.current) { back.current = false; return; }      // going back returns to where you were
    if (location.hash) return;
    scrollTo({ top: 0, behavior: 'instant' }); const f = requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' })); return () => cancelAnimationFrame(f);
  }, [path]);

  useEffect(() => {
    const pop = () => { back.current = location.pathname !== last.current; };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a'); if (!a || a.target || a.origin !== location.origin || a.hash || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      back.current = false; if (a.pathname === location.pathname) { lenis.current?.scrollTo(0, { immediate: true, force: true }); scrollTo({ top: 0, behavior: 'instant' }); }
    };
    addEventListener('popstate', pop); addEventListener('click', click, true);
    return () => { removeEventListener('popstate', pop); removeEventListener('click', click, true); };
  }, []);

  return null;
}
