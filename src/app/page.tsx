import Link from 'next/link';
import { WORLDS } from '@/content/worlds';
import { ThemeToggle } from '@/shared/ThemeToggle';
import './index.css';

export default function Home() {
  return (
    <div className="pick">
      <header><h1>Lokesh Babu</h1><p>Five versions of one portfolio</p><ThemeToggle /></header>
      <ul>{WORLDS.map((w) => (
        <li key={w.id}><Link href={`/${w.id}`}>
          {(['dark', 'light'] as const).map((t) => <picture key={t} className={`poster ${t}`}><source media="(max-width: 760px)" srcSet={`/worlds/cards/${w.id}-${t}-m.webp`} /><img src={`/worlds/cards/${w.id}-${t}.webp`} alt="" loading="lazy" /></picture>)}
          <span className="cap"><b>{w.name}</b><span>{w.line}</span></span>
        </Link></li>))}
      </ul>
    </div>
  );
}
