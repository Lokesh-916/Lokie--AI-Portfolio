'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderOpen, Home, Mail, MessageCircle, User } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { RESUME } from '@/content/site';

const LINKS = [
  ['/work', 'Work'],
  ['/experience', 'Experience'],
  ['/education', 'Education'],
  ['/about', 'About'],
  ['/chat', 'Ask Lokie'],
  ['/contact', 'Contact'],
];
const TABS = [
  ['/', 'Home', Home],
  ['/work', 'Work', FolderOpen],
  ['/about', 'About', User],
  ['/chat', 'Lokie', MessageCircle],
  ['/contact', 'Contact', Mail],
] as const;

export function Nav() {
  const path = usePathname();
  const current = (href: string) => (href === '/' ? path === '/' : path.startsWith(href)) ? 'page' : undefined;

  return (
    <>
      <header className="nav">
        <Link href="/" className="brand" aria-label="Lokesh Babu, home">LB</Link>
        <nav className="desk" aria-label="Main">
          {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
        </nav>
        <a href={RESUME} target="_blank" rel="noopener" className="resume">Resume</a>
        <ThemeToggle />
      </header>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={current(href)}>
            <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
