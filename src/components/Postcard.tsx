'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Still } from '@/components/Still';
import { EMAIL } from '@/content/site';
import { calm } from '@/lib/theme';

const FROM = [{ shot: 'ladakh', at: 24, name: 'Ladakh' }, { shot: 'ghats', at: 40, name: 'the Ghats' }, { shot: 'falls', at: 28, name: 'the falls' }, { shot: 'snow', at: 26, name: 'the snow' }, { shot: 'camp', at: 30, name: 'camp' }] as const;

/** Write a card, post it, and it opens in the visitor's own mail app. Nothing is stored here. */
export function Postcard() {
  const [place, setPlace] = useState(0), [text, setText] = useState(''), [name, setName] = useState(''), [state, setState] = useState<'write' | 'posting' | 'posted'>('write'), timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const post = (e: React.FormEvent) => {
    e.preventDefault(); if (state === 'posting') return; setState('posting');
    const link = `mailto:${EMAIL}?subject=${encodeURIComponent(`A postcard from ${FROM[place].name}`)}&body=${encodeURIComponent(`${text.trim()}${name.trim() ? `\n\n${name.trim()}` : ''}`)}`;
    timers.current = [window.setTimeout(() => { window.location.href = link; }, calm() ? 0 : 1250), window.setTimeout(() => setState('posted'), 2300)];
  };
  return (
    <div className="post">
      <form className={`postcard ${state}`} onSubmit={post}>
        <div className="face-pic"><Still key={place} shot={FROM[place].shot} at={FROM[place].at} dots /><p>Greetings from <b>{FROM[place].name}</b></p></div>
        <div className="face-text">
          <div className="stamp" aria-hidden="true"><Image src="/lokie/sit.webp" alt="" width={86} height={120} /><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" /><circle cx="60" cy="60" r="33" /><path d="M96 34h60M100 50h60M100 66h60M96 82h60" /></svg></div>
          <label><span>Your message</span><textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={1200} required placeholder="Hi Lokesh, we are building" /></label>
          <label className="by"><span>From</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" placeholder="Your name" /></label>
          <button className="btn">Post it <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </form>
      <div className="places" role="radiogroup" aria-label="Where the card is from">{FROM.map((f, i) => <button key={f.shot} role="radio" aria-checked={i === place} aria-label={f.name} onClick={() => { setPlace(i); if (state === 'posted') setState('write'); }}><Still shot={f.shot} at={f.at} /></button>)}</div>
      <p className="muted" role="status">{state === 'posted' ? 'Your mail app should have it now. Press send there and it is on its way.' : 'It opens in your own mail app, so you see everything before it goes.'}</p>
    </div>
  );
}
