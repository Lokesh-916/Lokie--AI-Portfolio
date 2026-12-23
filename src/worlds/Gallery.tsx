'use client';

import { FEATURED, PROJECTS } from '@/content/projects';
import { EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, RESUME, SKILLS } from '@/content/site';
import { AskButton, ProjectButton } from '@/shared/Buttons';
import { Beat, Film } from '@/shared/Film';
import { Shell } from '@/shared/Shell';

// What each sculpture is, told the way a museum label would
const WORKS = [
  ['mr-video', 'Thirteen panes of glass', 'One long take, cut into clips. The red one is the scene that answers the question.'],
  ['case-diary', 'Paper, turning', 'Every past hearing in one stack. Nothing leaves it without a page number.'],
  ['unlearning', 'Marble, partly missing', 'Something was removed. Look inside and decide whether it is really gone.'],
  ['protoflow', 'Seven steel gates', 'Each stage lets through only what fits. One is being repaired, and the others stand.'],
  ['sevasetu', 'Seventeen stones', 'Setu means bridge. It holds because every stone does its part.'],
  ['croporia', 'Living plant', 'Asks for light, water and good advice, like the farms it was built for.'],
] as const;
const STOP = (i: number) => 0.215 + 0.145 * i;
const REST = PROJECTS.filter((p) => !FEATURED.includes(p));

export function Gallery() {
  return (
    <Shell id="gallery" links={[['#store', 'Collection'], ['#years', 'Exhibitions'], ['#artist', 'About'], ['#desk', 'Visit']]}>
      <Film id="gallery" screens={11}>
        <Beat from={0} to={0.085} className="title"><h1>Lokesh Babu</h1><p>AI engineer. Six works and a long hall.</p></Beat>
        {WORKS.map(([slug, form, text], i) => {
          const p = PROJECTS.find((x) => x.slug === slug)!;
          return (
            <Beat key={slug} from={STOP(i) - 0.062} to={STOP(i) + 0.05} className={`label ${i % 2 ? 'right' : 'left'}`}>
              <h2>{p.name}</h2><p className="form">{form}</p><p>{text}</p><p className="does">{p.line.replace(/([^?.!])$/, '$1.')}</p><ProjectButton slug={slug}>Read about this work</ProjectButton>
            </Beat>
          );
        })}
        <Beat from={0.975} to={1} className="exit"><h2>The rest is outside</h2></Beat>
      </Film>
      <div className="annex">
        <section id="store"><h2>From the collection</h2><ul className="store">{REST.map((p) => <li key={p.slug}><ProjectButton slug={p.slug}><b>{p.name}</b><span>{p.line}</span><i>{p.kind}</i></ProjectButton></li>)}</ul></section>
        <section id="years"><h2>Exhibitions</h2><div className="years">
          {EXPERIENCE.map((e) => <article key={e.company}><p className="when">{e.from} to {e.to}</p><h3>{e.company}</h3><p className="role">{e.role}, {e.place}</p><p>{e.summary}</p><ul>{e.points.map((x) => <li key={x}>{x}</li>)}</ul></article>)}
          <article><p className="when">2009 to 2027</p><h3>Training</h3><dl>{EDUCATION.map((s) => <div key={s.school}><dt>{s.school}</dt><dd>{s.course}, {s.from} to {s.to}{s.score && `. ${s.scoreLabel}: ${s.score}`}</dd></div>)}</dl></article>
        </div></section>
        <section id="artist" className="artist"><h2>About the maker</h2><div><p>I won a LEGO robotics competition, got curious about what was going on inside, and never really stopped. Today that curiosity goes into AI systems: agents, retrieval, and the backend and frontend that make them useful.</p><p>Away from the screen it is mountains over beaches, the gym, dogs, Telugu cinema and RCB. I also spend a lot of time on personal finance.</p></div>
          <dl>{SKILLS.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.items.join(', ')}</dd></div>)}</dl></section>
        <section id="desk" className="desk"><h2>Visitor desk</h2><p>Open to full-time AI engineer roles, and to problems worth solving.</p><a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a><p className="ways"><AskButton>Ask the guide</AskButton><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={RESUME} target="_blank" rel="noopener">Resume</a></p></section>
      </div>
    </Shell>
  );
}
