import Image from 'next/image';
import type { Project } from '@/content/projects';
import { Diagram } from '@/components/Diagram';
import { Liquid } from '@/components/Liquid';

/** The picture at the top of a project page: the real thing if there is a screenshot of it, otherwise how it works, drawn */
export function Shot({ project: p }: { project: Project }) {
  if (!p.image) return <Diagram slug={p.slug} />;
  return <div className="screen"><Liquid src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(max-width: 800px) 92vw, 1320px" priority /></div>;
}

/** How a project works in one drawing. All of them are drawn the same way. */
export function Visual({ project: p, sizes = '(max-width: 800px) 90vw, 760px' }: { project: Project; sizes?: string }) {
  // This one keeps its illustration, which only makes sense with the input and output in view
  if (p.slug === 'deep-dehazing' && p.image) return <div className="whole"><Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes={sizes} /></div>;
  return <Diagram slug={p.slug} />;
}
