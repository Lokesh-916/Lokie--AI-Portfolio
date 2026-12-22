'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FolderOpen, Home, Mail, MessageCircle, User } from 'lucide-react';
import { RESUME } from '@/content/site';

const LINKS = [
  ['/work', 'Work'],
  ['/experience', 'Experience'],
  ['/education', 'Education'],
  ['/about', 'About'],
  ['/chat', 'Chat'],
  ['/contact', 'Contact'],
];
const TABS = [
  ['/', 'Home', Home],
  ['/work', 'Work', FolderOpen],
  ['/about', 'About', User],
  ['/chat', 'Chat', MessageCircle],
  ['/contact', 'Contact', Mail],
] as const;

export function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const current = (href: string) => (href === '/' ? path === '/' : path.startsWith(href)) ? 'page' : undefined;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`nav${scrolled ? ' scrolled' : ''}`}>
        <Link href="/" className="brand">Lokesh Babu</Link>
        <nav className="desk" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="item" aria-current={current(href)}>{label}</Link>
          ))}
        </nav>
        <a href={RESUME} target="_blank" rel="noopener" className="item">Resume</a>
      </header>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={current(href)}>
            <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
