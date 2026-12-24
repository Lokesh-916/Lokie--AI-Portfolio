import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUp, ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Still } from '@/components/Still';
import { Visual } from '@/components/Visual';
import { Beat } from '@/components/home/Beat';
import { Ride } from '@/components/home/Ride';
import { PROJECTS } from '@/content/projects';
import { EXPERIENCE } from '@/content/site';

const video = PROJECTS.find((p) => p.slug === 'mr-video')!;
const [forage, infosys, samsung] = EXPERIENCE;
const ROADS = [
  { href: '/work', name: 'Work', line: 'Turn the dial through everything I have built', at: 97 },
  { href: '/experience', name: 'Experience', line: 'The road from the first internship to this one', at: 143 },
  { href: '/about', name: 'About', line: 'Tools, dogs, mountains, money and Telugu cinema', at: 63 },
  { href: '/contact', name: 'Contact', line: 'Send a postcard from anywhere on this ride', at: 186 },
] as const;

export default function Home() {
  return (
    <>
      <Ride>
        <Beat from={-1} to={9} className="open">
          <h1 className="ghost" aria-label="Lokesh Babu"><span>Lokesh</span> <span>Babu</span></h1>
          <p>AI engineer. I build agents, and everything around them that makes them useful.</p>
          <div className="acts"><Link href="/work" className="btn">See my work</Link><Link href="/chat" className="btn glass">Ask Lokie</Link></div>
        </Beat>
        <Beat from={15} to={32} className="say left"><h2>I learn by building</h2><p>Then I break it, fix it, and explain it to someone else.</p></Beat>

        <Beat from={40} to={54} className="say left"><h2>A LEGO robot started this</h2><p>I won a robotics competition and wanted to know what else I could make think.</p></Beat>
        <Beat from={60} to={74} className="say left"><h2>I brake for dogs</h2><p>Every single time.</p></Beat>

        <Beat from={79} to={90} className="say left"><h2>One video. Two machines.</h2><p>MR. Video cuts a long film into clips, shares them out, and answers questions about the whole story.</p></Beat>
        <Beat from={94} to={108} className="show"><div className="pane"><Visual project={video} /><div><p className="figure">24%<small>less time than my baseline, on the same video</small></p><Link href="/work/mr-video" className="btn">See how it works <ArrowRight size={18} aria-hidden="true" /></Link></div></div></Beat>

        {([[samsung, 112, 124], [infosys, 127.5, 139], [forage, 142, 153]] as const).map(([e, a, b]) => (
          <Beat key={e.company} from={a} to={b} className="say left stone"><p className="when">{e.from} to {e.to}</p><h2>{e.company}</h2><p>{e.summary}</p>{e.current && <Link href="/experience" className="btn">The whole road <ArrowRight size={18} aria-hidden="true" /></Link>}</Beat>
        ))}

        <Beat from={166} to={179} className="say left long"><h2>Does a model forget, or only stay quiet?</h2><p>That is my final-year project, with two teammates.</p><Link href="/work/unlearning" className="btn">Read the question <ArrowRight size={18} aria-hidden="true" /></Link></Beat>
        <Beat from={184} to={198} className="say left"><h2>Next, a full‑time role</h2><p>AI engineering, on a problem worth obsessing over.</p><Link href="/contact" className="btn">Write to me <ArrowRight size={18} aria-hidden="true" /></Link></Beat>

        <Beat from={214} to={999} className="fire">
          <Image src="/lokie/wave.webp" alt="" width={260} height={420} />
          <div><h2>Sit down. Ask Lokie something.</h2><Form action="/chat" className="askbar"><input name="query" aria-label="Your question" placeholder="What did you build at Forage AI?" maxLength={300} autoComplete="off" required /><button aria-label="Ask"><ArrowUp size={22} aria-hidden="true" /></button></Form></div>
          <small className="credit">Film © {new Date().getFullYear()} Lokesh Babu</small>
        </Beat>
      </Ride>
      <section className="wrap onward">
        <div className="junction"><h2>Pick a road</h2><Image src="/art/riding.webp" alt="Ink sketch of Lokesh riding a cream Himalayan 450, looking at you" width={1100} height={861} sizes="(max-width: 820px) 60vw, 460px" /></div>
        <div className="ways">{ROADS.map((r) => <Link key={r.href} href={r.href} className="way"><Still at={r.at} dots /><div><h3>{r.name}</h3><p>{r.line}</p></div><ArrowUpRight size={30} aria-hidden="true" /></Link>)}</div>
      </section>
      <Footer />
    </>
  );
}
