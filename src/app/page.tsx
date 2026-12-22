/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Ride } from '@/components/Ride';

export default function Home() {
  return (
    <>
      <Ride />
      <section className="wrap meet">
        <img src="/art/trio.webp" width={1400} height={917} loading="lazy" alt="Ink sketch of Lokesh leaning on his Himalayan 450 with a German Shepherd beside him" />
        <div className="col">
          <h2>Off the bike, I make AI behave</h2>
          <p className="lead">Final-year AI and Data Science student at IIITDM Kurnool. I like finding out why a system fails, then fixing that instead of the symptom.</p>
          <Link href="/about" className="link">More about me</Link>
          <Link href="/experience" className="link">Where I have worked</Link>
        </div>
      </section>
      <section className="askbar">
        <div className="wrap">
          <h2>Skip the reading and ask me directly</h2>
          <form action="/chat">
            <input name="query" aria-label="Your question" placeholder="What did you build at Forage AI?" required maxLength={500} autoComplete="off" />
            <button aria-label="Ask"><ArrowRight aria-hidden="true" /></button>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}
