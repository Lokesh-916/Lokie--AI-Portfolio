/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Liquid } from '@/components/Liquid';
import { Show } from '@/components/home/Show';
import { FEATURED, PROJECTS } from '@/content/projects';
import { ANATOMY, CURVE } from '@/content/site';

const PROMISE = 'I like finding out why a system fails, then fixing that instead of the symptom. Agents that lose the thread. Answers with no source. Data that quietly goes missing.';

export default function Home() {
  return (
    <>
      <Show />

      <section className="hero">
        <h1 aria-label="Lokesh Babu">{'Lokesh'.split('').map((l, i) => <i key={i} aria-hidden="true">{l}</i>)}</h1>
        <img className="person" src="/art/trio.webp" width={1400} height={917} fetchPriority="high" alt="Sketch of Lokesh leaning on his Himalayan 450 with a German Shepherd beside him" />
        <div className="notes">
          <p>AI engineer. I take AI systems apart until I know why they work.</p>
          <div className="acts">
            <Link href="/work" className="btn">See my work</Link>
            <Link href="/chat" className="btn soft">Ask me anything</Link>
          </div>
        </div>
      </section>

      <section className="anatomy" aria-label="What goes into the systems I build">
        <div className="pin">
          <div className="step first">
            <h2>Everything I build comes apart like this</h2>
            <p>Keep scrolling and I will show you what each piece does.</p>
          </div>
          {ANATOMY.map((a) => (
            <div className="step" key={a.name}>
              <h2>{a.name}</h2>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="deck" aria-label="Selected projects">
        <h2 className="over">Some of it, assembled</h2>
        {FEATURED.map((p, i) => (
          <div className="card" key={p.slug}>
            <Link href={`/work/${p.slug}`} className={`tone${i % 5}`}>
              <div className="say">
                <h3>{p.name}</h3>
                <p>{p.line}</p>
                <span className="go"><ArrowUpRight aria-hidden="true" /></span>
              </div>
              {p.image ? (
                <div className="shot3d"><Liquid src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(max-width: 800px) 92vw, 760px" /></div>
              ) : (
                <dl className="big">{p.facts!.slice(-2).map((f) => <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}</dl>
              )}
            </Link>
          </div>
        ))}
        <div className="all"><Link href="/work" className="btn">All {PROJECTS.length} projects <ArrowRight size={18} aria-hidden="true" /></Link></div>
      </section>

      <div className="curve" aria-hidden="true">
        <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMid slice">
          <path id="wave" d="M-200 250C100 40 330 60 560 210S1000 400 1230 230S1600 40 1900 170" fill="none" />
          <text><textPath href="#wave" startOffset="0">{CURVE.repeat(3)}</textPath></text>
        </svg>
      </div>

      <section className="meet wrap">
        <p className="reveal">{PROMISE.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
        <div className="links">
          <Link href="/about" className="btn soft">About me</Link>
          <Link href="/experience" className="btn soft">Where I have worked</Link>
        </div>
        <form action="/chat" className="ask">
          <input name="query" aria-label="Your question" placeholder="Ask me something" required maxLength={500} autoComplete="off" />
          <button aria-label="Ask"><ArrowRight aria-hidden="true" /></button>
        </form>
      </section>
      <Footer />
    </>
  );
}
