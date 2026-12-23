'use client';
/* eslint-disable @next/next/no-img-element */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { FEATURED, PROJECTS } from '@/content/projects';
import { EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, RESUME, SKILLS } from '@/content/site';
import { AskButton, ProjectButton } from '@/shared/Buttons';
import { Beat, Film } from '@/shared/Film';
import { Shell } from '@/shared/Shell';

const REST = PROJECTS.filter((p) => !FEATURED.includes(p));
const STOPS = [...EXPERIENCE.map((e) => ({ key: e.company, when: `${e.from} to ${e.to}`, title: e.company, sub: e.role, text: e.summary })), ...EDUCATION.map((e) => ({ key: e.school, when: `${e.from} to ${e.to}`, title: e.school, sub: e.course, text: e.score ? `${e.scoreLabel}: ${e.score}` : e.place }))];

/** The road draws itself as you travel down it */
function Road() {
  const box = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null), dot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = box.current!, line = path.current!; let raf = 0;
    const trace = () => {
      raf = 0; const r = el.getBoundingClientRect(), t = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height)); line.style.strokeDashoffset = String(1 - t);
      const p = line.getPointAtLength(line.getTotalLength() * t); dot.current!.style.transform = `translate(${(p.x / 100) * r.width}px, ${(p.y / 1000) * r.height}px)`;
    };
    const on = () => { raf ||= requestAnimationFrame(trace); }; on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  const n = STOPS.length, d = STOPS.reduce((s, _, i) => { const y0 = (i * 1000) / n, y1 = ((i + 1) * 1000) / n, x = i % 2 ? 34 : 66; return `${s} C ${x} ${y0 + 30}, ${x} ${y1 - 30}, 50 ${y1}`; }, 'M 50 0');
  return (
    <div className="road" ref={box}>
      <svg viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><path className="bed" d={d} /><path className="run" d={d} pathLength={1} ref={path} /></svg><span className="rider" ref={dot} aria-hidden="true" />
      <ol>{STOPS.map((s) => <li key={s.key}><span>{s.when}</span><h3>{s.title}</h3><p className="sub">{s.sub}</p><p>{s.text}</p></li>)}</ol>
    </div>
  );
}

export function Pass() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (d: number) => rail.current!.scrollBy({ left: d * Math.min(innerWidth * 0.8, 620), behavior: 'smooth' });
  return (
    <Shell id="pass" links={[['#work', 'Work'], ['#road', 'Experience'], ['#about', 'About'], ['#contact', 'Contact']]}>
      <Film id="pass" screens={7} focus={0.6}>
        <Beat from={0} to={0.13} className="hero"><h1>Lokesh<br />Babu</h1><p>AI engineer. I take AI systems apart until I know why they work.</p></Beat>
        <Beat from={0.16} to={0.33}><h2>A demo is the easy part</h2><p>It works once, on a clean example, with someone friendly at the keyboard. The long road starts after that.</p></Beat>
        <Beat from={0.36} to={0.53}><h2>I find out why it fails</h2><p>Messy data, answers with no source, agents that lose the thread halfway. I take the system apart, fix the cause and test it on the real job.</p></Beat>
        <Beat from={0.56} to={0.73}><h2>Then I build the whole bike</h2><p>Models, retrieval, tools, backend, and the screen people actually touch.</p></Beat>
        <Beat from={0.76} to={0.9}><h2>And ride it far</h2><p>Today that means agents at Forage AI that pull private equity data out of the open web, with checks that catch what the model made up.</p></Beat>
        <Beat from={0.93} to={1} className="end"><h2>Here is where I have been</h2></Beat>
      </Film>
      <section className="work" id="work">
        <div className="top"><h2>Work</h2><div><button type="button" onClick={() => move(-1)} aria-label="Previous projects"><ArrowLeft size={22} aria-hidden="true" /></button><button type="button" onClick={() => move(1)} aria-label="More projects"><ArrowRight size={22} aria-hidden="true" /></button></div></div>
        <ul className="rail" ref={rail}>{FEATURED.map((p) => (
          <li key={p.slug}><ProjectButton slug={p.slug}>
            <span className="txt"><b>{p.name}</b><span>{p.line}</span></span>
            {p.image ? <img src={p.image.src} alt="" width={p.image.width} height={p.image.height} loading="lazy" /> : <span className="num"><b>{p.facts?.[0].value}</b><span>{p.facts?.[0].label}</span></span>}
          </ProjectButton></li>))}
        </ul>
        <ul className="rest">{REST.map((p) => <li key={p.slug}><ProjectButton slug={p.slug}><b>{p.name}</b><span>{p.line}</span></ProjectButton></li>)}</ul>
      </section>
      <section className="way" id="road"><h2>The road so far</h2><Road /></section>
      <section className="me" id="about">
        <h2>It started with a LEGO robot</h2>
        <div><p>I won a LEGO robotics competition, got curious about what was going on inside, and never really stopped. I learn by building something, breaking it, fixing it and explaining it to someone else.</p>
        <p>Mountains over beaches, every time. Ladakh on a Himalayan is the trip I most want to make. I train at the gym, I am fond of dogs, I follow Telugu cinema closely and I support RCB through all of it.</p></div>
        <dl>{SKILLS.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.items.join(', ')}</dd></div>)}</dl>
      </section>
      <section className="last" id="contact">
        {(['dark', 'light'] as const).map((t) => <picture key={t} className={`poster ${t}`}><source media="(max-aspect-ratio: 4/5)" srcSet={`/worlds/pass/${t}/tall/035.avif`} /><img src={`/worlds/pass/${t}/wide/071.avif`} alt="" loading="lazy" /></picture>)}
        <div><h2>Got a mountain to climb?</h2><p>I am open to full-time AI engineer roles.</p><a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a><p className="ways"><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={RESUME} target="_blank" rel="noopener">Resume</a><AskButton>Ask my AI version</AskButton></p></div>
      </section>
    </Shell>
  );
}
