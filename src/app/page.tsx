import Form from 'next/form';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Doodle } from '@/components/Doodle';
import { Footer } from '@/components/Footer';
import { Climb } from '@/components/home/Climb';
import type { DoodleName } from '@/content/doodles';
import { PROJECTS } from '@/content/projects';
import { CLIMB, EXPERIENCE } from '@/content/site';
import { STOP } from '@/world/route';

const by = (slug: string) => PROJECTS.find((p) => p.slug === slug)!;
// Each stop on the road is a project, and the terrain there behaves like the project does
const RIDE: { slug: keyof typeof STOP; doodle: DoodleName; side: 1 | -1; aside: string }[] = [
  { slug: 'mr-video', doodle: 'film', side: 1, aside: 'every clip goes to a node' },
  { slug: 'case-diary', doodle: 'files', side: 1, aside: 'it has read all of these' },
  { slug: 'protoflow', doodle: 'gate', side: -1, aside: 'seven gates, one repair' },
  { slug: 'sevasetu', doodle: 'bridge', side: 1, aside: 'setu means bridge' },
  { slug: 'croporia', doodle: 'leaf', side: -1, aside: 'mind the crops' },
];
const MORE = PROJECTS.filter((p) => !(p.slug in STOP));

function Stop({ slug, doodle, side, aside }: (typeof RIDE)[number]) {
  const p = by(slug), fact = p.facts?.[0];
  return (
    <section className={`chapter ${side > 0 ? 'left' : 'right'}`} data-stop={STOP[slug]} data-side={-side}>
      <div className="card">
        <Doodle name={doodle} />
        <h2>{p.name}</h2>
        <p>{p.line}.</p>
        {fact && <p className="fact"><b>{fact.value}</b> {fact.label}</p>}
        <Link href={`/work/${p.slug}`} className="btn">Look inside <ArrowRight size={18} aria-hidden="true" /></Link>
        <span className="scrawl" aria-hidden="true">{aside}</span>
      </div>
    </section>
  );
}
const Line = ({ n, stop }: { n: number; stop: number }) => (
  <section className="chapter line" data-stop={stop}><div><h2>{CLIMB[n].title}</h2><p>{CLIMB[n].text}</p></div></section>
);

export default function Home() {
  return (
    <>
      <Climb />
      <section className="chapter front" data-stop={STOP.start}>
        <h1 className="sr-only">Lokesh Babu, AI Engineer</h1>
        <div className="intro">
          <p>AI engineer. I take AI systems apart until I know why they work.</p>
          <div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn soft">Ask me anything</Link></div>
        </div>
        <span className="scrawl cue" aria-hidden="true">scroll to ride<svg viewBox="0 0 60 90"><path pathLength={100} d="M12 6Q50 18 34 44T38 82M22 68L38 83L50 65" /></svg></span>
      </section>
      <Line n={0} stop={78} />
      {RIDE.map((r) => <Stop key={r.slug} {...r} />)}
      <Line n={1} stop={922} />
      <Stop slug="deep-dehazing" doodle="mist" side={1} aside="better" />
      <Line n={2} stop={1046} />
      <section className="chapter left" data-stop={STOP.stones} data-side={-1}>
        <div className="card">
          <Doodle name="road" />
          <h2>Three milestones</h2>
          <ul className="jobs">{EXPERIENCE.map((e) => <li key={e.company}><b>{e.company}</b><span>{e.role}, {e.from} to {e.to}</span></li>)}</ul>
          <Link href="/experience" className="btn">What I did there <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="chapter right" data-stop={1180} data-side={1}>
        <div className="card">
          <h2>{MORE.length} side roads</h2>
          <ul className="roads">{MORE.map((p) => <li key={p.slug}><Link href={`/work/${p.slug}`}>{p.name}</Link></li>)}</ul>
          <Link href="/work" className="btn">All {PROJECTS.length} projects <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="chapter camp" data-stop={STOP.camp}>
        <div>
          <h2>Sit down, ask me something</h2>
          <Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="Why did MR. Video get faster?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form>
          <p>An AI version of me answers. It says so when it does not know.</p>
        </div>
      </section>
      <Footer />
    </>
  );
}
