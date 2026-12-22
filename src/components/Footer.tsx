import Link from 'next/link';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/content/site';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div>
          <h2>Got a hard problem? I like those</h2>
          <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <nav aria-label="Footer">
          <Link href="/work">Work</Link>
          <a href={GITHUB} target="_blank" rel="noopener">GitHub</a>
          <Link href="/experience">Experience</Link>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          <Link href="/education">Education</Link>
          <a href={RESUME} target="_blank" rel="noopener">Resume</a>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="scene" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hill" src="/art/far.webp" alt="" loading="lazy" width={1902} height={328} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dog" src="/art/dog-sleep.webp" alt="" loading="lazy" width={760} height={356} />
      </div>
    </footer>
  );
}
