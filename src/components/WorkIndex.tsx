'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Liquid } from '@/components/Liquid';
import { PROJECTS } from '@/content/projects';
import { calm, mix } from '@/lib/theme';

// The preview never goes past this share of the row, so the arrow is always clear
const PREVIEW_LIMIT = 0.7;
const PREVIEW_W = 380;

export function WorkIndex() {
  const list = useRef<HTMLDivElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<(typeof PROJECTS)[number]['image']>();
  const [on, setOn] = useState(false);
  const aim = useRef({ x: 0, y: 0, tx: 0, ty: 0, fresh: true });

  useEffect(() => {
    if (!on) { aim.current.fresh = true; return; }
    const a = aim.current;
    const instant = calm();
    let frame = 0;
    const draw = () => {
      if (a.fresh) { a.x = a.tx; a.y = a.ty; a.fresh = false; }
      const vx = a.tx - a.x, vy = a.ty - a.y;
      a.x = instant ? a.tx : mix(a.x, a.tx, 0.14);
      a.y = instant ? a.ty : mix(a.y, a.ty, 0.14);
      // Leans and stretches with the speed of the pointer
      if (peek.current) peek.current.style.transform = `translate3d(${a.x}px,${a.y}px,0) rotate(${instant ? 0 : vx * 0.045}deg) skewY(${instant ? 0 : vy * 0.03}deg)`;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [on]);

  const follow = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const row = (e.target as HTMLElement).closest<HTMLElement>('a[data-slug]');
    const box = list.current!.getBoundingClientRect();
    const limit = box.left + box.width * PREVIEW_LIMIT;
    const image = PROJECTS.find((p) => p.slug === row?.dataset.slug)?.image;
    if (!image || e.clientX > limit) return setOn(false);
    aim.current.tx = Math.min(e.clientX + 36, limit + 40 - PREVIEW_W * 0.35);
    aim.current.ty = Math.min(Math.max(e.clientY - 130, 90), innerHeight - 280);
    setShown(image);
    setOn(true);
  };

  return (
    <div className="index" ref={list} onPointerMove={follow} onPointerLeave={() => setOn(false)}>
      {PROJECTS.map((p) => (
        <Link key={p.slug} href={`/work/${p.slug}`} data-slug={p.slug}>
          <h2>{p.name}</h2>
          <p>{p.line}</p>
          <span className="kind">{p.kind}</span>
          <span className="go"><ArrowUpRight size={22} aria-hidden="true" /></span>
        </Link>
      ))}
      <div className={`peek${on ? ' on' : ''}`} ref={peek} aria-hidden="true">
        {shown && <Liquid key={shown.src} src={shown.src} alt="" width={shown.width} height={shown.height} sizes="380px" />}
      </div>
    </div>
  );
}
