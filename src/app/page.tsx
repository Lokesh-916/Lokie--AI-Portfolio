/* eslint-disable @next/next/no-img-element */
import Form from 'next/form';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Cut } from '@/components/home/Cut';
import { FEATURED, PROJECTS } from '@/content/projects';
import { CLIMB, EXPERIENCE } from '@/content/site';
import { SCENES } from '@/paper/scenes';

const ink = (scene: string) => ('mc'.includes(SCENES[scene]?.wall ?? 'm') ? 'on-light' : 'on-dark');
const Line = ({ n, scene, side }: { n: number; scene: string; side: number }) => <section className={`part ${ink(scene)} ${side > 0 ? 'l' : 'r'}`} data-scene={scene} data-side={side}><div><Cut text={CLIMB[n].title} /><p>{CLIMB[n].text}</p></div></section>;

export default function Home() {
  return (
    <>
      <section className="part first on-light" data-scene="hero" data-side={1}>
        <img src="/art/trio-tall.webp" alt="Lokesh leaning on a brown Himalayan 450 with a German Shepherd beside it" width={938} height={1264} fetchPriority="high" />
        <div><Cut as="h1" text="Lokesh Babu" /><p>AI engineer. I take AI systems apart until I know why they work.</p><div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn soft">Ask me anything</Link></div></div>
      </section>
      <Line n={0} scene="steps" side={-1} />
      <Line n={1} scene="fog" side={1} />
      <Line n={2} scene="eye" side={-1} />
      {FEATURED.map((p, i) => { const f = p.facts?.[0], side = i % 2 ? -1 : 1; return (
        <section key={p.slug} className={`part piece ${ink(p.slug)} ${side > 0 ? 'l' : 'r'}`} data-scene={p.slug} data-side={side}>
          <div><Cut text={p.name} /><p>{p.line.replace(/([^?])$/, '$1.')}</p>{f && <p className="fact"><b>{f.value}</b><span>{f.label}</span></p>}<Link href={`/work/${p.slug}`} className="btn">Open <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </section>); })}
      <section className="part cast on-dark" data-scene="cast" data-side={0}><div><Cut text="Full credits" /><ol>{PROJECTS.map((p) => <li key={p.slug}><Link href={`/work/${p.slug}`}><span>{p.kind}</span><b>{p.name}</b></Link></li>)}</ol></div></section>
      <section className="part jobs l on-light" data-scene="road" data-side={1}><div><Cut text="Where I have worked" /><ul>{EXPERIENCE.map((e) => <li key={e.company}><b>{e.company}</b><span>{e.role}, {e.from} to {e.to}</span></li>)}</ul><Link href="/experience" className="btn">Read more <ArrowRight size={18} aria-hidden="true" /></Link></div></section>
      <section className="part ask r on-dark" data-scene="dog" data-side={-1}><div><Cut text="Ask me something" /><p>An AI version of me answers. It says so when it does not know.</p><Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="Why did MR. Video get faster?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form></div></section>
      <Footer />
    </>
  );
}
