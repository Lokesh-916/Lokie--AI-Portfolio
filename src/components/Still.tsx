/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef } from 'react';
import { frameAt } from '@/content/ride';

/** One frame of the film, at a point of the ride in metres, matching the theme. With dots it starts as a printed halftone and fills in when seen. */
export function Still({ at, dots, eager, className = '' }: { at: number; dots?: boolean; eager?: boolean; className?: string }) {
  const el = useRef<HTMLDivElement>(null), n = String(Math.round(frameAt(at))).padStart(3, '0');
  useEffect(() => {
    if (!dots) return;
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.current?.classList.add('in'); watch.disconnect(); } }, { threshold: 0.25 }); watch.observe(el.current!);
    return () => watch.disconnect();
  }, [dots]);
  return <div ref={el} className={`still-pic${dots ? ' dots' : ''} ${className}`} aria-hidden="true">{(['light', 'dark'] as const).map((t) => <img key={t} className={`only-${t}`} src={`/ride/${t}/wide/${n}.avif?v=3`} alt="" width={1600} height={900} loading={eager ? 'eager' : 'lazy'} decoding="async" />)}</div>;
}
