import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Liquid } from '@/components/Liquid';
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
      <article className="wrap page">
        <div className="case-top">
          <div>
            <h1>{p.name}</h1>
            <p className="lead">{p.line}</p>
          </div>
          <div>
            <div className="acts">
              {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener">Open it <ArrowUpRight size={18} aria-hidden="true" /></a>}
              {p.code && <a className={`btn${p.live ? ' soft' : ''}`} href={p.code} target="_blank" rel="noopener">Code <ArrowUpRight size={18} aria-hidden="true" /></a>}
            </div>
            {p.liveNote && <p className="muted" style={{ marginTop: 12, fontSize: 16 }}>{p.liveNote}</p>}
          </div>
        </div>
        {p.image && (
          <div className={`shot${p.image.width < 1000 ? ' small' : ''}`}>
            <Liquid src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(max-width: 800px) 92vw, 1320px" priority />
          </div>
        )}
        <div className="case-body">
          <h2>The problem</h2>
          <div style={{ display: 'grid', gap: 40, alignContent: 'start' }}>
            <p className="lead" style={{ color: 'var(--ink)', maxWidth: '56ch' }}>{p.problem}</p>
            {p.facts && <dl className="figures">{p.facts.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}</dl>}
            <h3>How it works</h3>
            <ol>{p.how.map((h) => <li key={h}><p>{h}</p></li>)}</ol>
            <div>
              <h3>Built with</h3>
              <div className="tags" style={{ marginTop: 12 }}>{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
              {p.team && <p className="muted" style={{ marginTop: 20 }}>A team project.</p>}
            </div>
          </div>
        </div>
        {p.extra && <div className="shot small"><Image src={p.extra.src} alt={p.extra.alt} width={p.extra.width} height={p.extra.height} sizes="(max-width: 800px) 92vw, 800px" /></div>}
        <div className="next">
          <span className="muted">Next project</span>
          <h2><Link href={`/work/${next.slug}`} className="link">{next.name}</Link></h2>
        </div>
      </article>
      <Footer />
    </>
  );
}
