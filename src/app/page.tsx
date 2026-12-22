/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Orb } from '@/components/Orb';
import { Orbits } from '@/components/Orbits';
import { Ring } from '@/components/home/Ring';
import { Show } from '@/components/home/Show';
import { PROJECTS } from '@/content/projects';
import { CLIMB, CURVE } from '@/content/site';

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

      <section className="climb" aria-label="How I work">
        <div className="pin">
          {CLIMB.map((c) => <div className="step" key={c.title}><h2>{c.title}</h2><p>{c.text}</p></div>)}
        </div>
      </section>

      <section className="shelf">
        <div className="wrap top">
          <h2>Take a closer look</h2>
          <Link href="/work" className="more">All {PROJECTS.length} projects <ChevronRight size={20} aria-hidden="true" /></Link>
        </div>
        <Ring />
      </section>

      <div className="curve" aria-hidden="true">
        <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMid slice">
          <path id="wave" d="M-200 250C100 40 330 60 560 210S1000 400 1230 230S1600 40 1900 170" fill="none" />
          <text><textPath href="#wave" startOffset="0">{CURVE.repeat(3)}</textPath></text>
        </svg>
      </div>

      <section className="wrap pro">
        <h2>What is inside</h2>
        <div className="bento">
          <div className="t-tools"><div className="tile"><div><h3>The whole stack, in motion</h3><p>From training a model to the screen it ends up on.</p></div><Orbits /></div></div>
          <div className="t-now"><Link href="/experience" className="tile hot"><span>Right now</span><h3>AI developer at Forage AI</h3><p>I make agents that pull private equity data out of the web, and make sure it can be trusted.</p><ArrowRight aria-hidden="true" /></Link></div>
          <div className="t-chat"><Link href="/chat" className="tile"><Orb /><h3>Talk to the AI version of me</h3><p>It knows my projects, and says so when it does not know something.</p></Link></div>
          <div className="t-score"><Link href="/education" className="tile"><b className="huge">599<small>/600</small></b><p>in Class 10. The habit stayed.</p></Link></div>
          <div className="t-uni"><Link href="/education" className="tile dark"><b className="huge">8.85</b><p>CGPA so far in AI and Data Science at IIITDM Kurnool</p></Link></div>
          <div className="t-me"><Link href="/about" className="tile"><div><h3>Mountains, dogs, long rides</h3><p>The rest of me.</p></div><img src="/art/dog-walk.webp" alt="" width={760} height={466} loading="lazy" /></Link></div>
        </div>
      </section>
      <Footer />
    </>
  );
}
