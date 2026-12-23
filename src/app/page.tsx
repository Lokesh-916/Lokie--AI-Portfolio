import Form from 'next/form';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Index } from '@/components/home/Index';
import { FEATURED } from '@/content/projects';
import { CLIMB, EXPERIENCE } from '@/content/site';

const Line = ({ n, dots, side }: { n: number; dots: string; side: number }) => <section className={`part say ${side > 0 ? 'l' : 'r'}`} data-dots={dots} data-side={side}><div><h2>{CLIMB[n].title}</h2><p>{CLIMB[n].text}</p></div></section>;

export default function Home() {
  return (
    <>
      <section className="part first" data-dots="portrait" data-side={1} data-big={1.08}>
        <h1>Lokesh Babu</h1>
        <div><p>AI engineer. I take AI systems apart until I know why they work.</p><div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn soft">Ask me anything</Link></div></div>
      </section>
      <Line n={0} dots="steps" side={-1} />
      <Line n={1} dots="fog" side={1} />
      <Line n={2} dots="eye" side={-1} />
      {FEATURED.map((p, i) => { const f = p.facts?.[0], side = i % 2 ? -1 : 1; return (
        <section key={p.slug} className={`part piece ${side > 0 ? 'l' : 'r'}`} data-dots={p.slug} data-side={side}>
          <div><h2>{p.name}</h2><p>{p.line.replace(/([^?])$/, '$1.')}</p>{f && <p className="fact"><b>{f.value}</b><span>{f.label}</span></p>}<Link href={`/work/${p.slug}`} className="btn">Open <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </section>); })}
      <Index />
      <section className="part jobs l" data-dots="stone" data-side={1}><div><h2>Where I have worked</h2><ul>{EXPERIENCE.map((e) => <li key={e.company}><b>{e.company}</b><span>{e.role}, {e.from} to {e.to}</span></li>)}</ul><Link href="/experience" className="btn">Read more <ArrowRight size={18} aria-hidden="true" /></Link></div></section>
      <section className="part ask r" data-dots="dog" data-side={-1}><div><h2>Ask me something</h2><p>An AI version of me answers. It says so when it does not know.</p><Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="Why did MR. Video get faster?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form></div></section>
      <Footer />
    </>
  );
}
