/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';

const POSES = ['sit', 'think', 'laptop', 'wave', 'surprised', 'jump', 'sleep'] as const;
export type Mood = 'sit' | 'think' | 'laptop' | 'wave' | 'surprised';
const SAYS: Record<(typeof POSES)[number], string> = { sit: 'Listening', think: 'Reading over your shoulder', laptop: 'Digging through my notes', wave: 'There you go', surprised: 'That did not work', jump: 'Yes, that is the spot', sleep: 'Asleep. Pat to wake' };

/** The dog who runs the chat. He follows what is happening, naps when it is quiet and enjoys being patted. */
export function Lokie({ mood, talking }: { mood: Mood; talking: boolean }) {
  const [extra, setExtra] = useState<'jump' | 'sleep' | null>(null), nap = useRef(0), pose = extra === 'jump' || (extra && mood === 'sit') ? extra! : mood;
  useEffect(() => { setExtra(null); clearTimeout(nap.current); if (mood === 'sit') nap.current = window.setTimeout(() => setExtra('sleep'), 45000); return () => clearTimeout(nap.current); }, [mood, talking]);
  const pat = () => { setExtra('jump'); clearTimeout(nap.current); nap.current = window.setTimeout(() => { setExtra(null); nap.current = window.setTimeout(() => setExtra('sleep'), 45000); }, 1300); };
  return (
    <aside className={`lokie${talking ? ' talking' : ''}`} data-pose={pose}>
      <p className="who">Lokie</p>
      <button onClick={pat} aria-label="Pat Lokie">{POSES.map((p) => <img key={p} src={`/lokie/${p}.webp`} alt="" className={p === pose ? 'on' : ''} draggable={false} />)}</button>
      <p className="doing" role="status">{SAYS[pose]}</p>
    </aside>
  );
}
