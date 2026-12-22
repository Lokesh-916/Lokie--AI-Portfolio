'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { calm } from '@/lib/theme';

/** Smooth wheel scrolling on computers. Phones keep their own, which already feels right. */
export function Glide() {
  const path = usePathname();

  useEffect(() => {
    if (calm() || path === '/chat' || !matchMedia('(hover: hover)').matches) return;
    let stop = () => {};
    let dead = false;
    import('lenis').then(({ default: Lenis }) => {
      if (dead) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
      stop = () => lenis.destroy();
    });
    return () => { dead = true; stop(); };
  }, [path]);

  return null;
}
