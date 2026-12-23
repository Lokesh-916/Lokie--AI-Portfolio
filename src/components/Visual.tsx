import Image from 'next/image';
import type { Project } from '@/content/projects';
import { ICONS } from '@/content/icons';
import { Liquid } from '@/components/Liquid';

const Dot = ({ path, wait, time = 3 }: { path: string; wait: number; time?: number }) => (
  <circle r="5" className="pulse"><animateMotion dur={`${time}s`} begin={`${-wait}s`} repeatCount="indefinite" path={path} /></circle>
);

// Clips on the left, two nodes, one merged story, one answer
function Cluster() {
  const clips = Array.from({ length: 12 }, (_, i) => 26 + i * 32);
  return (
    <svg className="draw" viewBox="0 0 640 430" role="img" aria-label="Video clips are shared between two nodes, merged into one story, then used to answer a question">
      {clips.map((y, i) => {
        const node = i < 6 ? 118 : 312, d = `M92 ${y + 11}C170 ${y + 11} 170 ${node} 240 ${node}`;
        return <g key={y}><rect x="20" y={y} width="72" height="22" rx="7" className={i % 5 === 2 ? 'fill' : 'soft'} /><path d={d} className="thread" /><Dot path={d} wait={(i * 0.77) % 3} /></g>;
      })}
      {[118, 312].map((y, i) => (
        <g key={y}>
          <circle cx="288" cy={y} r="48" className="ring" /><circle cx="288" cy={y} r="48" className="spin" pathLength={100} />
          <text x="288" y={y + 6}>Node {i + 1}</text>
          <path d={`M336 ${y}C400 ${y} 390 215 440 215`} className="thread" />
          {[0, 0.7, 1.4].map((w) => <Dot key={w} path={`M336 ${y}C400 ${y} 390 215 440 215`} wait={w + i * 0.35} time={2.1} />)}
        </g>
      ))}
      <circle cx="484" cy="215" r="44" className="fill" /><text x="484" y="221" className="on">Reduce</text>
      <path d="M528 215H574" className="thread" /><Dot path="M528 215H574" wait={0} time={1.2} />
      <circle cx="600" cy="215" r="25" className="ring" /><text x="600" y="222">?</text>
    </svg>
  );
}

// Seven stages, each handing a typed result to the next
function Stages() {
  const at = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (1.08 - i * 0.193); return [320 + Math.cos(a) * 262, 330 - Math.sin(a) * 262].map(Math.round); });
  const arc = `M${at[0][0]} ${at[0][1]}A262 262 0 1 1 ${at[6][0]} ${at[6][1]}`;
  return (
    <svg className="draw" viewBox="0 0 640 430" role="img" aria-label="Seven stages in an arc, passing work from one to the next">
      <path d={arc} className="thread" />
      {[0, 1.4, 2.8, 4.2].map((w) => <Dot key={w} path={arc} wait={w} time={5.6} />)}
      {at.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="33" className={i === 6 ? 'fill' : 'ring solid'} /><text x={x} y={y + 7} className={i === 6 ? 'on' : ''}>{i + 1}</text></g>)}
      <circle cx="320" cy="318" r="82" className="spin" pathLength={100} />
      <text x="320" y="314">Validator</text><text x="320" y="338" className="small">repairs only what broke</text>
    </svg>
  );
}

export function Visual({ project: p, priority, sizes = '(max-width: 800px) 90vw, 760px' }: { project: Project; priority?: boolean; sizes?: string }) {
  if (p.slug === 'mr-video') return <Cluster />;
  if (p.slug === 'protoflow') return <Stages />;
  // The diagram only makes sense with its input and output in view
  if (p.slug === 'deep-dehazing' && p.image) return <div className="whole"><Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes={sizes} /></div>;
  if (p.image) return <div className="screen"><Liquid src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes={sizes} priority={priority} /></div>;
  const icons = p.stack.filter((s) => ICONS[s]);
  return (
    <div className="halo" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="core"><path d={ICONS[icons[0]]} /></svg>
      <div className="turn">{icons.map((n, i) => <span key={n} style={{ '--a': `${(i / icons.length) * 360}deg` } as React.CSSProperties}><b><svg viewBox="0 0 24 24"><path d={ICONS[n]} /></svg></b></span>)}</div>
    </div>
  );
}
