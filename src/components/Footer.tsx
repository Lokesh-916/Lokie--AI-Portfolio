import Link from 'next/link';
import { CopyMail } from '@/components/CopyMail';
import { Fetch } from '@/components/Fetch';
import { GITHUB, LINKEDIN, RESUME } from '@/content/site';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap top">
        <div className="pitch"><h2>Have something for me to build?</h2><CopyMail /></div>
        <nav aria-label="Pages"><h3>On this site</h3><Link href="/work">Work</Link><Link href="/experience">Experience</Link><Link href="/education">Education</Link><Link href="/about">About</Link><Link href="/chat">Ask Lokie</Link></nav>
        <nav aria-label="Elsewhere"><h3>Elsewhere</h3><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={RESUME} target="_blank" rel="noopener">Resume</a><Link href="/contact">Contact</Link></nav>
      </div>
      <Fetch><span className="sign" aria-hidden="true">Lokesh</span></Fetch>
      <p className="wrap rights">© {new Date().getFullYear()} Lokesh Babu. Film rendered in Blender for this site, with scanned plants and skies from Poly Haven.</p>
    </footer>
  );
}
