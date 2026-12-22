/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/content/site';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <h2>Bring me a hard one</h2>
        <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <nav aria-label="Footer">
          <Link href="/work">Work</Link>
          <Link href="/experience">Experience</Link>
          <Link href="/education">Education</Link>
          <Link href="/about">About</Link>
          <a href={GITHUB} target="_blank" rel="noopener">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          <a href={RESUME} target="_blank" rel="noopener">Resume</a>
        </nav>
      </div>
      <img className="dog" src="/art/dog-sleep.webp" alt="" loading="lazy" width={760} height={356} />
    </footer>
  );
}
