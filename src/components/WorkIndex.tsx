'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { PROJECTS } from '@/content/projects';

export function WorkIndex() {
  const peek = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<(typeof PROJECTS)[number]['image']>();
  const [on, setOn] = useState(false);

  const follow = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !peek.current) return;
    const x = Math.min(e.clientX + 28, window.innerWidth - 364);
    const y = Math.min(Math.max(e.clientY - 105, 84), window.innerHeight - 230);
    peek.current.style.transform = `translate3d(${x}px,${y}px,0)`;
  };

  return (
    <div className="index" onPointerMove={follow} onPointerLeave={() => setOn(false)}>
      {PROJECTS.map((p) => (
        <Link key={p.slug} href={`/work/${p.slug}`} onPointerEnter={() => { if (p.image) setShown(p.image); setOn(!!p.image); }}>
          <h2>{p.name}</h2>
          <p>{p.line}</p>
          <span className="kind">{p.kind}</span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      ))}
      <div className={`peek${on ? ' on' : ''}`} ref={peek} aria-hidden="true">
        {shown && <Image src={shown.src} alt="" width={680} height={420} />}
      </div>
    </div>
  );
}
