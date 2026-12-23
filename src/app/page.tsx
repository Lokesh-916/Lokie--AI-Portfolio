/* eslint-disable @next/next/no-img-element */
import Form from 'next/form';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Sprayed, Wall } from '@/components/Wall';
import { FEATURED, PROJECTS } from '@/content/projects';
import { CLIMB, EXPERIENCE } from '@/content/site';

// Drawing, its colour, the cloud behind it and the paper of the poster
const LOOK: Record<string, [string, string, string, string]> = { 'mr-video': ['film', 'y', 'b', 'white'], 'case-diary': ['files', 'w', 'o', 'yellow'], unlearning: ['spiral', 'o', 'y', 'blue'], protoflow: ['gate', 'g', 'w', 'orange'], sevasetu: ['bridge', 'w', 'b', 'white'], croporia: ['leaf', 'g', 'y', 'black'] };
const FEEL = [['peaks', 'b'], ['mist', 'w'], ['eye', 'o']];

export default function Home() {
  return (
    <>
      <Wall className="top">
        <h1 className="sr">Lokesh Babu</h1>
        <div className="back" data-cloud="b" /><div className="word" data-letters="LOKESH" data-fade="yo" />
        <img src="/art/trio-tall.webp" alt="Lokesh leaning on a brown Himalayan 450 with a German Shepherd beside it" width={938} height={1264} fetchPriority="high" />
        <div className="poster white note"><p>AI engineer. I take AI systems apart until I know why they work.</p><div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn soft">Ask me anything</Link></div></div>
      </Wall>
      {CLIMB.slice(0, 3).map((l, i) => <Wall key={l.title} className={`say ${i % 2 ? 'flip' : ''}`}><div className="words"><Sprayed text={l.title} /><p>{l.text}</p></div><div className="pic" data-doodle={FEEL[i][0]} data-c={FEEL[i][1]} /></Wall>)}
      {FEATURED.map((p, i) => { const [art, c, back, paper] = LOOK[p.slug] ?? ['bolt', 'y', 'b', 'white'], f = p.facts?.[0]; return (
        <Wall key={p.slug} className={`piece ${i % 2 ? 'flip' : ''}`}>
          <article className={`poster ${paper}`}><h2>{p.name}</h2><p>{p.line.replace(/([^?])$/, '$1.')}</p>{f && <p className="fact"><b>{f.value}</b><span>{f.label}</span></p>}<Link href={`/work/${p.slug}`} className="btn">Open <ArrowRight size={18} aria-hidden="true" /></Link></article>
          <div className="art"><div className="back" data-cloud={back} /><div className="pic" data-doodle={art} data-c={c} /></div>
        </Wall>); })}
      <Wall className="stickers"><Sprayed text="Every one of them" /><ul>{PROJECTS.map((p, i) => <li key={p.slug} style={{ '--a': `${(Math.sin(i * 2.7) * 4).toFixed(1)}deg` } as React.CSSProperties}><Link href={`/work/${p.slug}`} className={['blue', 'orange', 'green', 'black'][(i * 3) % 4]}><small>{p.kind}</small><b>{p.name}</b></Link></li>)}</ul></Wall>
      <Wall className="jobs"><Sprayed text="Where I have worked" /><ol>{EXPERIENCE.map((e, i) => <li key={e.company} className={`poster ${['yellow', 'white', 'blue'][i % 3]}`}><b>{e.company}</b><span>{e.role}</span><span>{e.from} to {e.to}</span></li>)}</ol><Link href="/experience" className="btn">Read more <ArrowRight size={18} aria-hidden="true" /></Link></Wall>
      <Wall className="ask"><div className="back" data-cloud="y" /><img src="/art/dog-sit.webp" alt="" width={500} height={665} loading="lazy" /><div className="words"><Sprayed text="Ask me something" /><div className="poster white"><p>An AI version of me answers. It says so when it does not know.</p><Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="Why did MR. Video get faster?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form></div></div></Wall>
      <Footer />
    </>
  );
}
