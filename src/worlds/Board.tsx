'use client';

import { useRef, useState } from 'react';
import { FEATURED, PROJECTS } from '@/content/projects';
import { EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, RESUME, SKILLS } from '@/content/site';
import { AskButton, ProjectButton } from '@/shared/Buttons';
import { Beat, Film } from '@/shared/Film';
import { Shell } from '@/shared/Shell';

const STOPS = [['mr-video', 'Two nodes, one bus'], ['case-diary', 'Five banks of memory'], ['unlearning', 'A bare die, lid removed'], ['protoflow', 'Seven stages in line'], ['sevasetu', 'A bridge between two chips'], ['croporia', 'A field of capacitors']] as const;
const REST = PROJECTS.filter((p) => !FEATURED.includes(p));
const PARTS = SKILLS.flatMap((s) => s.items.map((name) => ({ name, bank: s.name })));

/** Skills as the legs of one package. Pointing at a bank lights its pins. */
function Pinout() {
  const [bank, setBank] = useState(SKILLS[0].name), half = Math.ceil(PARTS.length / 2);
  const side = (list: typeof PARTS, from: number) => <ul>{list.map((p, i) => <li key={p.name} data-on={p.bank === bank || undefined} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setBank(p.bank); }}><span>{p.name}</span><i>{from + i}</i></li>)}</ul>;
  return (
    <div className="pinout">{side(PARTS.slice(0, half), 1)}
      <div className="body"><b>LB</b><div role="group" aria-label="Skill groups">{SKILLS.map((s) => <button type="button" key={s.name} aria-pressed={s.name === bank} onClick={() => setBank(s.name)}>{s.name}</button>)}</div></div>
      {side(PARTS.slice(half), half + 1)}</div>
  );
}

export function Board() {
  const bar = useRef<HTMLSpanElement>(null);
  return (
    <Shell id="board" links={[['#parts', 'Parts'], ['#pins', 'Skills'], ['#history', 'History'], ['#io', 'Contact']]}>
      <Film id="board" screens={10} onAt={(t) => { if (bar.current) bar.current.style.transform = `scaleX(${t})`; }}>
        <Beat from={0} to={0.1} className="intro"><h1>Built to find out why</h1><p>I am Lokesh, an AI engineer. I open up AI systems, find the part that fails and make it hold.</p></Beat>
        {STOPS.map(([slug, form], i) => {
          const p = PROJECTS.find((x) => x.slug === slug)!, at = 0.21 + 0.14 * i;
          return <Beat key={slug} from={at - 0.06} to={at + 0.055} className="spec"><p className="form">{form}</p><h2>{p.name}</h2><p>{p.line.replace(/([^?.!])$/, '$1.')}</p>{p.facts && <dl>{p.facts.slice(0, 2).map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}</dl>}<ProjectButton slug={slug}>Open the datasheet</ProjectButton></Beat>;
        })}
        <span className="trace" ref={bar} aria-hidden="true" />
      </Film>
      <div className="data">
        <section id="parts"><h2>{REST.length} more parts on the board</h2><table><thead><tr><th>Part</th><th>Function</th><th>Type</th></tr></thead><tbody>{REST.map((p) => <tr key={p.slug}><td><ProjectButton slug={p.slug}>{p.name}</ProjectButton></td><td>{p.line}</td><td>{p.kind}</td></tr>)}</tbody></table></section>
        <section id="pins"><h2>Pin layout</h2><Pinout /></section>
        <section id="history"><h2>Operating history</h2><ol className="history">{EXPERIENCE.map((e) => <li key={e.company} data-live={e.current || undefined}><span>{e.from} to {e.to}</span><div><h3>{e.company}</h3><p className="role">{e.role}</p><p>{e.summary}</p></div></li>)}{EDUCATION.slice(0, 3).map((s) => <li key={s.school}><span>{s.from} to {s.to}</span><div><h3>{s.school}</h3><p className="role">{s.course}</p>{s.score && <p>{s.scoreLabel}: {s.score}</p>}</div></li>)}</ol></section>
        <section id="io" className="io"><h2>Connect</h2><p>Open to full-time AI engineer roles. Works best with hard problems, mountains nearby and a dog in the room.</p><a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a><p className="ways"><AskButton>Ask the board</AskButton><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={RESUME} target="_blank" rel="noopener">Resume</a></p></section>
      </div>
    </Shell>
  );
}
