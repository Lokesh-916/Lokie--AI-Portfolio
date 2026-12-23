'use client';

import { usePathname } from 'next/navigation';
import { Wall } from '@/components/Wall';
import type { DoodleName } from '@/content/doodles';

const WORDS: Record<string, [string, string, string]> = { '/work': ['WORK', 'yo', 'b'], '/experience': ['ROAD', 'wb', 'o'], '/education': ['CLASS', 'yg', 'k'], '/about': ['HELLO', 'wo', 'b'], '/contact': ['WRITE', 'yb', 'o'] };
const DRAW: Record<string, DoodleName> = { 'mr-video': 'film', 'case-diary': 'files', unlearning: 'spiral', protoflow: 'gate', sevasetu: 'bridge', croporia: 'leaf', 'deep-dehazing': 'mist' };
const SPARE: DoodleName[] = ['bolt', 'net', 'crown', 'eye', 'peaks'], TONES = [['y', 'b'], ['o', 'k'], ['w', 'o'], ['g', 'y'], ['b', 'w']];

/** The painted stretch of wall above every page except home and chat */
export function Banner() {
  const path = usePathname(); if (path === '/' || path === '/chat') return null; const word = WORDS[path], slug = path.split('/')[2] ?? '', n = [...slug].reduce((a, ch) => a + ch.charCodeAt(0), 0), [c, back] = TONES[n % TONES.length];
  return <Wall key={path} className="banner" aria-hidden="true">{word ? <><div className="back" data-cloud={word[2]} /><div className="word" data-letters={word[0]} data-fade={word[1]} /></> : <><div className="back" data-cloud={back} /><div className="pic" data-doodle={DRAW[slug] ?? SPARE[n % SPARE.length]} data-c={c} /></>}</Wall>;
}
