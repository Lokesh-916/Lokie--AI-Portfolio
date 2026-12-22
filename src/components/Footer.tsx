/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/content/site';

export function Footer() {
  return (
    <footer className="foot">
      <div className="view">
        <h2>Got a mountain to climb?</h2>
        <a className="btn" href={`mailto:${EMAIL}`}>Write to me <ArrowUpRight size={20} aria-hidden="true" /></a>
      </div>
      <div className="ground">
        <div className="wrap cols">
          <p className="pitch">I am open to full-time AI engineer roles. If something keeps failing and nobody knows why, that is my favourite kind of email.</p>
          <nav aria-label="Pages"><h3>Look around</h3><Link href="/work">Work</Link><Link href="/experience">Experience</Link><Link href="/education">Education</Link><Link href="/about">About</Link><Link href="/chat">Chat</Link></nav>
          <nav aria-label="Elsewhere"><h3>Find me</h3><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={RESUME} target="_blank" rel="noopener">Resume</a><a href={`mailto:${EMAIL}`}>Email</a></nav>
        </div>
        <div className="sign" aria-hidden="true"><img src="/art/dog-sleep.webp" alt="" loading="lazy" width={760} height={356} /><span>Lokesh</span></div>
      </div>
    </footer>
  );
}
