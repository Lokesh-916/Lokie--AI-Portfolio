import type { Metadata } from 'next';
import Link from 'next/link';
import { Dial } from '@/components/Dial';
import { Footer } from '@/components/Footer';
import { Tech } from '@/components/Tech';
import { PROJECTS } from '@/content/projects';

export const metadata: Metadata = { title: 'Work', description: 'Agents, machine learning and full-stack projects by Lokesh Babu.' };

export default function Work() {
  return (
    <>
      <div className="sheet">
      <header className="wrap opening">
        <h1>Things I have built</h1>
        <p className="lead">Each one began with a problem I could describe in a sentence. Turn the dial.</p>
      </header>
      <Dial />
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
      </div>
      <Footer />
    </>
  );
}
