'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { PROJECTS } from '@/content/projects';

/** Every project as one line. Pointing at a line turns the dots into it. */
export function Index() {
  const root = useRef<HTMLElement>(null);
  const point = (slug: string) => { root.current!.dataset.dots = slug; dispatchEvent(new Event('dots:pick')); };
  return (
    <section ref={root} className="part index" data-dots="steps" data-side={1} data-big={0.76}>
      <h2>Everything, in one list</h2>
      <ol>{PROJECTS.map((p, i) => <li key={p.slug}><Link href={`/work/${p.slug}`} onPointerEnter={() => point(p.slug)} onFocus={() => point(p.slug)}><i>{i + 1}</i><b>{p.name}</b><span>{p.kind}</span></Link></li>)}</ol>
    </section>
  );
}
