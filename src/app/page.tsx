import Form from 'next/form';
import Link from 'next/link';
import { ArrowRight, ArrowUp, ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Summon } from '@/components/home/Summon';
import { FEATURED, PROJECTS } from '@/content/projects';
import { CLIMB, EDUCATION, EXPERIENCE } from '@/content/site';
import { SCENES } from '@/film/reel';

// Each part of the suit carries one skill, and links to a project that uses it
const PARTS = [
  { pin: 'crest', name: 'Retrieval', text: 'LangChain, FAISS', slug: 'croporia', side: 'l' },
  { pin: 'face', name: 'Computer vision', text: 'PyTorch, U-Net', slug: 'deep-dehazing', side: 'd' },
  { pin: 'ear', name: 'Audio', text: 'Librosa, TensorFlow', slug: 'speaker-recognition', side: 'r' },
  { pin: 'pad', name: 'Backend', text: 'FastAPI, Docker', slug: 'sevasetu', side: 'r' },
  { pin: 'core', name: 'Agents', text: 'Pipelines, typed schemas', slug: 'protoflow', side: 'l' },
];
const THINGS = [
  { pin: 'tag', text: 'Dogs. German Shepherds most of all', from: -0.4, to: 0.3 },
  { pin: 'ball', text: 'RCB, through all of it', from: 0, to: 0.42 },
  { pin: 'iron', text: 'Gym. The bend came later', from: 0.2, to: 0.62 },
  { pin: 'reel', text: 'Telugu cinema, always', from: 0.3, to: 0.66 },
];
const WEB = 0.34, EACH = (1 - WEB) / FEATURED.length;
const Scene = ({ id, tall, run, label, children }: { id: string; tall: number; run?: string; label: string; children: React.ReactNode }) => (
  <section id={id} className={`scene ${id}`} data-scene={id} data-run={run} aria-label={label} style={{ height: `${tall}svh` }}><div className="frame">{children}</div></section>
);

export default function Home() {
  const [school] = EDUCATION;
  return (
    <>
      <nav className="reel-nav" aria-label="Scenes">{SCENES.map((s) => <a key={s.id} href={`#${s.id}`}><span>{s.name}</span></a>)}</nav>

      <Scene id="hammer" tall={420} label="Introduction">
        <h1 className="sr-only">Lokesh Babu, AI Engineer</h1>
        <p className="plain" aria-hidden="true">Lokesh</p>
        <div className="beat hello" data-from="-1" data-to="0.13">
          <p className="big">AI engineer. I take AI systems apart until I know why they work.</p>
          <div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn soft">Ask me anything</Link></div>
        </div>
        <Summon />
        <div className="beat left" data-from="0.27" data-to="0.56"><h2>{CLIMB[0].title}</h2><p>{CLIMB[0].text} {CLIMB[1].text}</p></div>
        <div className="beat rune" data-from="0.8" data-to="1.3"><p className="big">The runes read: I take it apart until I know why it works</p></div>
      </Scene>

      <Scene id="suit" tall={560} run="0:0,.44:.52,.68:.60,1:1" label="What I work with">
        <div className="beat left" data-from="-0.12" data-to="0.24"><h2>So I take it apart</h2><p>Prompts, retrieval, tools, state. Every layer comes off until the one that failed is on the table.</p></div>
        <div className="beat left low" data-from="0.36" data-to="0.72"><h2>Every part has a job</h2><p>Pick a piece to see a project that depends on it.</p></div>
        <ul className="pins">{PARTS.map((p) => (
          <li key={p.pin} className={`pin ${p.side}`} data-pin={p.pin} data-from="0.36" data-to="0.72"><Link href={`/work/${p.slug}`}><b>{p.name}</b><span>{p.text}</span></Link></li>
        ))}</ul>
        <div className="beat left" data-from="0.86" data-to="1.3"><h2>Then it goes back together</h2><p>{CLIMB[2].text}</p><Link href="/about" className="btn">What I work with <ArrowRight size={18} aria-hidden="true" /></Link></div>
      </Scene>

      <Scene id="web" tall={900} run={`0:0,${WEB}:1,1:1`} label="Projects">
        <div className="beat left" data-from="-0.1" data-to="0.16"><h2>Pull one thread and the rest moves</h2><p>That is how these systems fail, and how I like to build them.</p></div>
        {FEATURED.map((p, i) => {
          const fact = p.facts?.[0];
          return (
            <article key={p.slug} className="beat left project" data-drop={i} data-from={i ? WEB + EACH * i : WEB - 0.03} data-to={i === FEATURED.length - 1 ? 1.3 : WEB + EACH * (i + 1)}>
              <span className="eyebrow">{p.kind}</span>
              <h2>{p.name}</h2>
              <p>{p.line.replace(/([^?])$/, '$1.')}</p>
              {fact && <p className="fact"><b>{fact.value}</b> {fact.label}</p>}
              <div className="acts"><Link href={`/work/${p.slug}`} className="btn">Look inside <ArrowRight size={18} aria-hidden="true" /></Link>{i === FEATURED.length - 1 && <Link href="/work" className="btn soft">All {PROJECTS.length}</Link>}</div>
            </article>
          );
        })}
        {FEATURED.map((p, i) => <Link key={p.slug} href={`/work/${p.slug}`} className="lens" data-src={p.image?.src} data-slug={p.slug} data-pin={`p${i}`} data-from={WEB - 0.02} data-to="1.3" tabIndex={-1} aria-hidden="true" />)}
      </Scene>

      <Scene id="shield" tall={500} run="0:.08,1:1" label="Experience and education">
        {EXPERIENCE.map((e, i) => (
          <article key={e.company} className="beat left" data-from={[0.2, 0.42, 0.59][i]} data-to={[0.42, 0.59, 0.76][i]}>
            <span className="eyebrow">{e.from} to {e.to}</span><h2>{e.company}</h2><p><strong>{e.role}.</strong> {e.summary}</p>
            {i === 0 && <Link href="/experience" className="btn">What I do there <ArrowRight size={18} aria-hidden="true" /></Link>}
          </article>
        ))}
        <article className="beat left" data-from="0.76" data-to="1.3"><span className="eyebrow">{school.from} to {school.to}</span><h2>{school.school}</h2><p>{school.course}.</p><p className="fact"><b>{school.score}</b> {school.scoreLabel}</p><Link href="/education" className="btn">Education <ArrowRight size={18} aria-hidden="true" /></Link></article>
      </Scene>

      <Scene id="vault" tall={440} label="The plan">
        <div className="beat left high" data-from="-0.12" data-to="0.3"><h2>The plan comes first</h2><p>I love Money Heist, the Professor most of all. Nobody plans like that.</p></div>
        <div className="beat left" data-from="0.66" data-to="1.3"><h2>Each note is worth one good idea</h2><p>Some of mine turned into projects.</p><Link href="/work" className="btn">See what they became <ArrowRight size={18} aria-hidden="true" /></Link></div>
      </Scene>

      <Scene id="bench" tall={460} label="Away from work, and the chat">
        <div className="beat top" data-from="-0.1" data-to="0.34"><h2>When the laptop is shut</h2></div>
        <ul className="pins">{THINGS.map((t) => <li key={t.pin} className="pin note" data-pin={t.pin} data-from={t.from} data-to={t.to}><span className="scrawl">{t.text}</span></li>)}</ul>
        <div className="beat ask" data-from="0.7" data-to="1.3">
          <h2>Powered up. Ask it something</h2>
          <Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="Why did MR. Video get faster?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form>
          <p>An AI version of me answers. It says so when it does not know.</p>
        </div>
      </Scene>

      <Scene id="road" tall={380} label="The road ahead">
        <div className="beat left high" data-from="-0.12" data-to="0.28"><h2>The trip I keep planning</h2><p>A Himalayan 450 in Kaza brown. Ladakh on one of these is the trip I most want to make.</p></div>
        <div className="beat left high" data-from="0.5" data-to="1.12"><h2>I build the whole way up</h2><p>{CLIMB[3].text}</p><Link href="/work" className="btn">All {PROJECTS.length} projects <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
      </Scene>
      <Footer />
    </>
  );
}
