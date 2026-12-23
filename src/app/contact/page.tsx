/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CopyMail } from '@/components/CopyMail';
import { Footer } from '@/components/Footer';
import { IndiaTime } from '@/components/IndiaTime';
import { PageHead } from '@/components/PageHead';
import { Postcard } from '@/components/Postcard';
import { GITHUB, LINKEDIN, RESUME } from '@/content/site';

export const metadata: Metadata = { title: 'Contact', description: 'Write to Lokesh Babu: postcard, email, LinkedIn, GitHub and resume.' };

export default function Contact() {
  return (
    <>
      <PageHead shot="camp" at={26} title="Say hello"><p className="lead">I am open to full-time AI Engineer roles, and always glad to hear about a problem worth solving.</p><CopyMail /></PageHead>
      <section className="wrap page">
        <h2>Send me a postcard</h2>
        <Postcard />
      </section>
      <section className="wrap reach">
        <h2>Or find me here</h2>
        <div className="doors">
          <a className="tile in" href={LINKEDIN} target="_blank" rel="noopener"><h3>LinkedIn</h3><p>The formal version.</p><ArrowUpRight size={34} aria-hidden="true" /></a>
          <a className="tile git" href={GITHUB} target="_blank" rel="noopener"><h3>GitHub</h3><p>The code behind everything here.</p><ArrowUpRight size={34} aria-hidden="true" /></a>
          <IndiaTime />
          <Link className="tile hot ask" href="/chat"><h3>Ask Lokie first</h3><p>He answers most questions right away, day or night.</p><img src="/lokie/laptop.webp" alt="" width={371} height={420} loading="lazy" /></Link>
          <a className="tile cv" href={RESUME} target="_blank" rel="noopener"><h3>Resume</h3><p>One PDF.</p><ArrowUpRight size={34} aria-hidden="true" /></a>
        </div>
      </section>
      <Footer />
    </>
  );
}
