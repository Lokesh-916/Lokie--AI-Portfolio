import type { Metadata } from 'next';
import Link from 'next/link';
import { Dial } from '@/components/Dial';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { Strand } from '@/components/Strand';
import { Tech } from '@/components/Tech';
import { ICONS } from '@/content/icons';
import { PROJECTS } from '@/content/projects';

export const metadata: Metadata = { title: 'Work', description: 'Agents, machine learning and full-stack projects by Lokesh Babu.' };

// Each tool once, with the projects that use it, the most used first
const BASES = [...new Set(PROJECTS.flatMap((p) => p.stack))].filter((n) => ICONS[n]).map((name) => ({ name, used: PROJECTS.filter((p) => p.stack.includes(name)).map(({ slug, name: n }) => ({ slug, name: n })) })).sort((a, b) => b.used.length - a.used.length);

export default function Work() {
  return (
    <>
      <PageHead at={88} title="Things I have built"><p className="lead">Each one began with a problem I could describe in a sentence. <span className="wide-only">Scroll to turn the dial.</span><span className="slim-only">Swipe to turn the dial.</span></p></PageHead>
      <Dial />
      <section className="threads">
        <div className="wrap"><h2>What holds them together</h2><p className="lead">Every tool I have used, and where. Drag the strand, then pick one.</p></div>
        <Strand bases={BASES} />
      </section>
      <section className="wrap every">
        <h2>All of them at once</h2>
        <div className="grid">
          {PROJECTS.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="tile">
              <span className="muted">{p.kind}{p.team ? ', team' : ''}</span>
              <h3>{p.name}</h3>
              <p>{p.line}</p>
              <Tech items={p.stack} bare />
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
