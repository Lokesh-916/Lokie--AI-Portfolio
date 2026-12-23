'use client';

import Link from 'next/link';
import { useEffect, type ReactNode } from 'react';
import { WORLDS, type WorldId } from '@/content/worlds';
import { calm } from '@/lib/theme';
import { Ask } from './Ask';
import { AskButton } from './Buttons';
import { Sheet } from './Sheet';
import { ThemeToggle } from './ThemeToggle';

/** Smooth wheel scrolling on computers. Phones keep their own, which already feels right. */
function useGlide(on: boolean) {
  useEffect(() => {
    if (!on || calm() || !matchMedia('(hover: hover)').matches) return;
    let stop = () => {}, dead = false;
    import('lenis').then(({ default: Lenis }) => { if (dead) return; const l = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true }); stop = () => l.destroy(); });
    return () => { dead = true; stop(); };
  }, [on]);
}
export function Shell({ id, links, children, scroll = true }: { id: WorldId; links: [string, string][]; children: ReactNode; scroll?: boolean }) {
  useGlide(scroll);
  return (
    <div className={`world w-${id}`}>
      <header className="bar">
        <a href="#top" className="brand">Lokesh Babu</a>
        <nav aria-label="Main">{links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</nav>
        <AskButton className="askb">Ask me</AskButton>
        <ThemeToggle />
      </header>
      <main id="top">{children}</main>
      <nav className="hop" aria-label="Other versions"><Link href="/" aria-label="All five versions">All</Link>{WORLDS.map((w, i) => <Link key={w.id} href={`/${w.id}`} aria-label={w.name} title={w.name} aria-current={w.id === id ? 'page' : undefined}>{i + 1}</Link>)}</nav>
      <Sheet /><Ask />
    </div>
  );
}
