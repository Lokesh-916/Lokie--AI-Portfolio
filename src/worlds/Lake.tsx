'use client';

import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '@/content/projects';
import { EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, RESUME, SKILLS } from '@/content/site';
import { currentTheme, onTheme, type Theme } from '@/lib/theme';
import { AskButton, ProjectButton } from '@/shared/Buttons';
import { Film } from '@/shared/Film';
import { Shell } from '@/shared/Shell';

// The day runs from sunrise to sunset, the night from sunset to sunrise
const SPAN: Record<Theme, [number, number]> = { light: [5 * 60 + 52, 18 * 60 + 34], dark: [18 * 60 + 34, 29 * 60 + 52] };

export function Lake() {
  const clock = useRef<HTMLSpanElement>(null), hand = useRef<HTMLSpanElement>(null), theme = useRef<Theme>('light');
  const [night, setNight] = useState(false);
  useEffect(() => { const set = (t: Theme) => { theme.current = t; setNight(t === 'dark'); }; set(currentTheme()); return onTheme(set); }, []);
  const tick = (t: number) => {
    const [a, b] = SPAN[theme.current], m = Math.round(a + (b - a) * t) % 1440, s = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    if (clock.current && clock.current.textContent !== s) clock.current.textContent = s; if (hand.current) hand.current.style.transform = `translateX(${t * 100}%)`;
  };
  return (
    <Shell id="lake" links={[['#work', 'Work'], ['#path', 'Path'], ['#self', 'About'], ['#write', 'Write']]}>
      <Film id="lake" screens={1} whole air="none" onAt={tick}>
        <div className="shore">
          <section className="dawn"><h1>Lokesh Babu</h1><p>AI engineer. I like systems the way I like lakes: clear enough to see the bottom.</p></section>
          <section className="say"><h2>Most AI looks calm from the shore</h2><p>It works in the demo. Then the fog comes in: messy data, answers with no source, agents that lose the thread. I go out, find what is wrong underneath, and fix that.</p></section>
          <section className="works" id="work"><h2>{PROJECTS.length} things I have made</h2><ul>{PROJECTS.map((p) => <li key={p.slug}><ProjectButton slug={p.slug}><b>{p.name}</b><span>{p.line}</span></ProjectButton></li>)}</ul></section>
          <section className="path" id="path"><h2>Where the time went</h2>{EXPERIENCE.map((e) => <article key={e.company}><p className="when">{e.from} to {e.to}</p><h3>{e.company}, {e.role}</h3><p>{e.summary}</p></article>)}{EDUCATION.map((s) => <article key={s.school} className="small"><p className="when">{s.from} to {s.to}</p><h3>{s.school}</h3><p>{s.course}{s.score && `, ${s.score}`}</p></article>)}</section>
          <section className="say right" id="self"><h2>Mountains over beaches, every time</h2><p>It started with a LEGO robot. I won the competition, wanted to know what was going on inside, and never really stopped.</p><p>When I am not at the screen I am at the gym, with a dog, at a Telugu film, watching RCB, or reading about how money grows.</p><p className="tools">I work with {SKILLS.slice(0, 3).map((s) => s.items.slice(0, 5).join(', ')).join(', ')} and more.</p></section>
          <section className="night" id="write"><h2>{night ? 'Morning already' : 'The light is going'}</h2><p>If something keeps failing and nobody knows why, that is my favourite kind of letter. I am open to full-time AI engineer roles.</p><a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a><p className="ways"><AskButton>Ask me something</AskButton><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={RESUME} target="_blank" rel="noopener">Resume</a></p></section>
        </div>
      </Film>
      <div className="time" aria-hidden="true"><span ref={clock}>05:52</span><i><span ref={hand} /></i></div>
    </Shell>
  );
}
