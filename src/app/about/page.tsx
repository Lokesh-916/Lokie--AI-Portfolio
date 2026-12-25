/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Orbits } from '@/components/Orbits';
import { Still } from '@/components/Still';
import { Tech } from '@/components/Tech';
import { SKILLS } from '@/content/site';

export const metadata: Metadata = { title: 'About', description: 'Who Lokesh Babu is, how he works and what he does away from the screen.' };

// Six figures in six colours, shoulder to shoulder
const SIX = [[62, 74, '#e23b2e'], [122, 80, '#2f6fc4'], [184, 92, '#d9dde2'], [250, 98, '#4c9a47'], [312, 70, '#1d2126'], [368, 72, '#137a76']] as const;

export default function About() {
  return (
    <>
      <div className="wrap page">
        <div className="about-top">
          <div className="prose">
            <h1>It started with a LEGO robot</h1>
            <p>I won a LEGO robotics competition, got curious about what was going on inside, and never really stopped. Today that curiosity goes into AI systems: agents, retrieval, and the backend and frontend that make them useful.</p>
            <p>I learn by building something, breaking it, fixing it and then explaining it to someone else. If I do not know a thing, I say so and go and find out.</p>
            <p>If I had not chosen technology, I would probably have become a chartered accountant.</p>
            <div className="acts"><Link className="btn" href="/experience">Experience</Link><Link className="btn soft" href="/education">Education</Link></div>
          </div>
          <div className="disc"><img src="/art/trio-tall.webp" width={938} height={1264} alt="Ink sketch of Lokesh standing with a cream Himalayan 450 and a German Shepherd" /></div>
        </div>
        <section className="block">
          <h2>What I work with</h2>
          <div className="kit">
            <Orbits />
            <dl className="skills">{SKILLS.map((x) => <div key={x.name}><dt><h3>{x.name}</h3></dt><dd><Tech items={x.items} /></dd></div>)}</dl>
          </div>
        </section>
      </div>
      <section className="life">
        <div className="wrap"><h2>Away from the screen</h2></div>
        <div className="wrap mosaic">
          <article className="big"><Still at={140} dots /><div><h3>Mountains over beaches</h3><p>Every time. Ladakh on a Royal Enfield Himalayan is the trip I most want to make.</p></div></article>
          <article><Still at={67} dots /><div><h3>Every dog is a good dog</h3><p>I brake for all of them.</p></div></article>
          <article className="solid money"><h3>Money that works while I sleep</h3><p>I spend a lot of time on personal finance: how money grows, how income can keep arriving without you, and how early that can buy freedom.</p><svg viewBox="0 0 300 90" aria-hidden="true"><path d="M4 84C90 80 170 70 296 6" pathLength={1} /></svg></article>
          <article className="solid lift"><h3>The gym</h3><p>The other place I build something.</p><svg viewBox="0 0 220 80" aria-hidden="true"><g><rect x="8" y="14" width="18" height="52" rx="6" /><rect x="30" y="4" width="18" height="72" rx="6" /><rect x="48" y="35" width="124" height="10" /><rect x="172" y="4" width="18" height="72" rx="6" /><rect x="194" y="14" width="18" height="52" rx="6" /></g></svg></article>
          <article className="solid side six"><div><h3>The first six</h3><p>Six strangers learned to stand in one line. I was there until the endgame, and that is where I stopped. Loved it 3000.</p></div><svg viewBox="0 0 420 200" aria-hidden="true"><path d="M20 176H400" className="ground" />{SIX.map(([x, h, c], i) => <g key={x} style={{ '--i': i } as React.CSSProperties}><path d={`M${x - 17} 176V${176 - h}a17 17 0 0 1 34 0V176Z`} fill={c} /><circle cx={x} cy={176 - h - 34} r="14" fill={c} /></g>)}</svg></article>
          <article className="solid plan"><div><h3>Always have a plan</h3><p>My favourite professor never taught at a college. Every move is thought through before the first door opens, and there is a plan for when the plan fails.</p></div><svg viewBox="0 0 620 220" aria-hidden="true"><path d="M20 20H250V120H20ZM250 60H420V200H140V120M420 100H600V200H420M330 60V20H600V100" className="walls" /><path d="M44 96C110 96 110 48 172 48S216 92 250 92H300C340 92 330 160 372 160H470C510 160 500 60 566 60" className="route" pathLength={1} />{[[44, 96], [250, 92], [420, 160], [566, 60]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="15" /><text x={x} y={y + 6}>{i + 1}</text></g>)}</svg></article>
        </div>
      </section>
      <Footer />
    </>
  );
}
