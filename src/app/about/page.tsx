/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Orbits } from '@/components/Orbits';
import { Still } from '@/components/Still';
import { Tech } from '@/components/Tech';
import { SKILLS } from '@/content/site';

export const metadata: Metadata = { title: 'About', description: 'Who Lokesh Babu is, how he works and what he does away from the screen.' };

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
          <article className="big"><Still shot="ladakh" at={12} dots /><div><h3>Mountains over beaches</h3><p>Every time. Ladakh on a Royal Enfield Himalayan is the trip I most want to make.</p></div></article>
          <article><Still shot="forest" at={6} dots /><div><h3>Every dog is a good dog</h3><p>German Shepherds most of all.</p></div></article>
          <article className="solid money"><h3>Money that works while I sleep</h3><p>I spend a lot of time on personal finance: how money grows, how income can keep arriving without you, and how early that can buy freedom.</p><svg viewBox="0 0 300 90" aria-hidden="true"><path d="M4 84C90 80 170 70 296 6" pathLength={1} /></svg></article>
          <article className="solid lift"><h3>The gym</h3><p>The other place I build something.</p><svg viewBox="0 0 220 80" aria-hidden="true"><g><rect x="8" y="14" width="18" height="52" rx="6" /><rect x="30" y="4" width="18" height="72" rx="6" /><rect x="48" y="35" width="124" height="10" /><rect x="172" y="4" width="18" height="72" rx="6" /><rect x="194" y="14" width="18" height="52" rx="6" /></g></svg></article>
          <article className="solid side"><h3>Telugu cinema and Royal Challengers Bengaluru</h3><p>I follow one closely and support the other through all of it.</p></article>
        </div>
      </section>
      <Footer />
    </>
  );
}
