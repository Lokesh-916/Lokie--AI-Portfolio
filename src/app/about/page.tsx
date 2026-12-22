/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Orbits } from '@/components/Orbits';
import { Tech } from '@/components/Tech';
import { SKILLS } from '@/content/site';

export const metadata: Metadata = { title: 'About', description: 'Who Lokesh Babu is, how he works and what he does away from the screen.' };

export default function About() {
  return (
    <>
      <div className="sheet">
      <div className="wrap page">
        <div className="about-top">
          <div className="prose">
            <h1>It started with a LEGO robot</h1>
            <p>I won a LEGO robotics competition, got curious about what was going on inside, and never really stopped. Today that curiosity goes into AI systems: agents, retrieval, and the backend and frontend that make them useful.</p>
            <p>I learn by building something, breaking it, fixing it and then explaining it to someone else. If I do not know a thing, I say so and go and find out.</p>
            <p>If I had not chosen technology, I would probably have become a chartered accountant.</p>
            <p><Link className="link" href="/experience">Experience</Link>{' '}<Link className="link" href="/education" style={{ marginLeft: 20 }}>Education</Link></p>
          </div>
          <div className="disc"><img src="/art/trio-tall.webp" width={938} height={1264} alt="Ink sketch of Lokesh standing with his Himalayan 450 and a German Shepherd" /></div>
        </div>
        <section className="block">
          <h2>What I work with</h2>
          <div className="kit">
            <Orbits />
            <dl className="skills">{SKILLS.map((x) => <div key={x.name}><dt><h3>{x.name}</h3></dt><dd><Tech items={x.items} /></dd></div>)}</dl>
          </div>
        </section>
        <section className="block off">
          <img src="/art/dog-walk.webp" width={760} height={465} loading="lazy" alt="Ink sketch of a German Shepherd walking" />
          <div className="prose">
            <h2>Away from the screen</h2>
            <p>Mountains over beaches, every time. Ladakh on a Royal Enfield Himalayan is the trip I most want to make.</p>
            <p>I train at the gym, I am fond of dogs, I follow Telugu cinema closely and I support RCB through all of it.</p>
            <p>I also spend a lot of time on personal finance: how money grows, how income can keep arriving without you, and how early that can buy freedom.</p>
          </div>
        </section>
      </div>
      </div>
      <Footer />
    </>
  );
}
