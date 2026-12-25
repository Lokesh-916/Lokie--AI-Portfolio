import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Climb } from '@/components/Climb';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { PROJECTS } from '@/content/projects';
import { EDUCATION, PUT_TO_USE } from '@/content/site';

export const metadata: Metadata = { title: 'Education', description: 'B.Tech in Artificial Intelligence and Data Science at IIITDM Kurnool.' };

export default function Education() {
  const rest = EDUCATION[0].subjects.filter((s) => !PUT_TO_USE.some((x) => x.subject === s));
  return (
    <>
      <PageHead at={71} title="Where I studied"><p className="lead">Five classrooms, from Vijayawada to Kurnool. Scroll to walk up.</p></PageHead>
      <Climb />
      <section className="wrap puts">
        <h2>Learnt in class, put to work</h2>
        <p className="lead">College subjects, and the project where each one shows up.</p>
        <div className="uses">{PUT_TO_USE.map((x) => { const p = PROJECTS.find((q) => q.slug === x.slug)!; return <Link key={x.slug} href={`/work/${x.slug}`}><h3>{x.subject}</h3><p>{x.how}</p><span>{p.name}<ArrowUpRight size={20} aria-hidden="true" /></span></Link>; })}</div>
        <p className="also">Also studied: {rest.map((s) => s.toLowerCase()).join(' and ')}.</p>
      </section>
      <Footer />
    </>
  );
}
