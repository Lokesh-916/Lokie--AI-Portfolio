import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/content/site';

export const metadata: Metadata = { title: 'Contact', description: 'Email, LinkedIn, GitHub and resume for Lokesh Babu.' };

export default function Contact() {
  return (
    <>
      <div className="wrap page contact">
        <h1>Say hello</h1>
        <p className="lead">I am open to full-time AI Engineer roles, and always glad to hear about a problem worth solving.</p>
        <p style={{ maxWidth: 'none' }}><a className="big link" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <div className="ways">
          <a className="link" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          <a className="link" href={GITHUB} target="_blank" rel="noopener">GitHub</a>
          <a className="link" href={RESUME} target="_blank" rel="noopener">Resume (PDF)</a>
        </div>
        <p className="muted">In a hurry? <Link className="link" href="/chat">The chat</Link> answers most questions right away.</p>
      </div>
      <Footer />
    </>
  );
}
