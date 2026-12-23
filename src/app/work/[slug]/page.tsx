import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Dehaze } from '@/components/Dehaze';
import { Footer } from '@/components/Footer';
import { Strand } from '@/components/Strand';
import { Visual } from '@/components/Visual';
import { PROJECTS } from '@/content/projects';

interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.line } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <>
      <article className="product">
        <header className="wrap opening">
          <span className="eyebrow">{p.kind}{p.team ? ', built with a team' : ''}</span>
          <h1>{p.name}</h1>
          <p className="lead">{p.line}</p>
          <div className="acts">
            {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener">Open it <ArrowUpRight size={18} aria-hidden="true" /></a>}
            {p.code && <a className={`btn${p.live ? ' soft' : ''}`} href={p.code} target="_blank" rel="noopener">See the code <ArrowUpRight size={18} aria-hidden="true" /></a>}
          </div>
          {p.liveNote && <p className="muted note">{p.liveNote}</p>}
        </header>
        <div className={`wrap stagebox${p.image && p.image.width >= 1000 ? ' wide' : ''}`}>{p.slug === 'deep-dehazing' ? <Dehaze /> : <Visual project={p} priority sizes="(max-width: 800px) 92vw, 1320px" />}</div>
        <p className="wrap claim">{p.problem}</p>
        {p.facts && <dl className="wrap numbers">{p.facts.map((f) => <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}</dl>}
        <section className="wrap">
          <h2>How it works</h2>
          <ol className="flow">{p.how.map((h, n) => <li key={h}><b aria-hidden="true">{n + 1}</b><p>{h}</p></li>)}</ol>
        </section>
        {p.slug === 'deep-dehazing' && p.image && <div className="wrap stagebox paper"><Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(max-width: 800px) 92vw, 1100px" /></div>}
        {p.extra && <div className="wrap stagebox paper"><Image src={p.extra.src} alt={p.extra.alt} width={p.extra.width} height={p.extra.height} sizes="(max-width: 800px) 92vw, 800px" /></div>}
        <section className="built"><h2>Built with</h2><Strand bases={p.stack.map((name) => ({ name }))} small /></section>
        <Link href={`/work/${next.slug}`} className="upnext"><span>Next up</span><h2>{next.name}</h2><p>{next.line}</p></Link>
      </article>
      <Footer />
    </>
  );
}
