/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/content/site';

export const metadata: Metadata = { title: 'Contact', description: 'Email, LinkedIn, GitHub and resume for Lokesh Babu.' };

export default function Contact() {
  return (
    <>
      <div className="sheet">
      <div className="wrap page contact">
        <h1>Say hello</h1>
        <p className="lead">I am open to full-time AI Engineer roles, and always glad to hear about a problem worth solving.</p>
        <p style={{ maxWidth: 'none' }}><a className="big-mail link" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <div className="ways">
          <a className="btn soft" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          <a className="btn soft" href={GITHUB} target="_blank" rel="noopener">GitHub</a>
          <a className="btn soft" href={RESUME} target="_blank" rel="noopener">Resume (PDF)</a>
        </div>
        <p className="muted">In a hurry? <Link className="link" href="/chat">The chat</Link> answers most questions right away.</p>
        <div className="stroll"><img src="/art/dog-walk.webp" alt="Sketch of a German Shepherd out for a walk" width={760} height={466} /></div>
      </div>
      </div>
      <Footer />
    </>
  );
}
